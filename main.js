// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const messageElement = document.getElementById('message');

// Game constants
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 12;
const BALL_RADIUS = 6;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_WIDTH = 54;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 6;
const BRICK_OFFSET_TOP = 60;
const BRICK_OFFSET_LEFT = 15;

// Game state
let score = 0;
let gameRunning = false;
let gameOver = false;
let won = false;

// Paddle
const paddle = {
    x: canvas.width / 2 - PADDLE_WIDTH / 2,
    y: canvas.height - 30,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dx: 0,
    speed: 6
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    radius: BALL_RADIUS,
    dx: 3,
    dy: -3,
    speed: 3
};

// Bricks
const bricks = [];
for (let row = 0; row < BRICK_ROWS; row++) {
    bricks[row] = [];
    for (let col = 0; col < BRICK_COLS; col++) {
        bricks[row][col] = {
            x: BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING),
            y: BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING),
            width: BRICK_WIDTH,
            height: BRICK_HEIGHT,
            visible: true,
            color: getRowColor(row)
        };
    }
}

// Get color based on row
function getRowColor(row) {
    const colors = ['#FF6B6B', '#FFA500', '#FFD93D', '#6BCF7F', '#4ECDC4'];
    return colors[row % colors.length];
}

// Draw paddle
function drawPaddle() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

// Draw ball
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.closePath();
}

// Draw bricks
function drawBricks() {
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            const brick = bricks[row][col];
            if (brick.visible) {
                ctx.fillStyle = brick.color;
                ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
                ctx.strokeStyle = '#000';
                ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
            }
        }
    }
}

// Move paddle
function movePaddle() {
    paddle.x += paddle.dx;

    // Wall collision
    if (paddle.x < 0) {
        paddle.x = 0;
    }
    if (paddle.x + paddle.width > canvas.width) {
        paddle.x = canvas.width - paddle.width;
    }
}

// Move ball
function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collision (left and right)
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }

    // Wall collision (top)
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    }

    // Paddle collision
    if (
        ball.y + ball.radius > paddle.y &&
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.width
    ) {
        // Change angle based on where ball hits paddle
        const hitPosition = (ball.x - paddle.x) / paddle.width;
        const angle = (hitPosition - 0.5) * (Math.PI / 3); // -60 to +60 degrees
        const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        ball.dx = speed * Math.sin(angle);
        ball.dy = -Math.abs(speed * Math.cos(angle));
    }

    // Bottom wall - game over
    if (ball.y + ball.radius > canvas.height) {
        gameOver = true;
        gameRunning = false;
        messageElement.textContent = 'ゲームオーバー！スペースキーで再スタート';
    }
}

// Brick collision detection
function checkBrickCollision() {
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            const brick = bricks[row][col];
            if (brick.visible) {
                if (
                    ball.x + ball.radius > brick.x &&
                    ball.x - ball.radius < brick.x + brick.width &&
                    ball.y + ball.radius > brick.y &&
                    ball.y - ball.radius < brick.y + brick.height
                ) {
                    ball.dy = -ball.dy;
                    brick.visible = false;
                    score += 10;
                    scoreElement.textContent = 'スコア: ' + score;

                    // Check if all bricks are destroyed
                    if (checkWin()) {
                        won = true;
                        gameRunning = false;
                        messageElement.textContent = 'おめでとう！全てクリア！スペースキーで再スタート';
                    }
                }
            }
        }
    }
}

// Check if player won
function checkWin() {
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            if (bricks[row][col].visible) {
                return false;
            }
        }
    }
    return true;
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawPaddle();
    drawBall();
}

// Update game state
function update() {
    if (!gameRunning) return;

    movePaddle();
    moveBall();
    checkBrickCollision();
    draw();

    requestAnimationFrame(update);
}

// Reset game
function resetGame() {
    score = 0;
    scoreElement.textContent = 'スコア: 0';
    gameOver = false;
    won = false;

    // Reset paddle
    paddle.x = canvas.width / 2 - PADDLE_WIDTH / 2;
    paddle.dx = 0;

    // Reset ball
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 50;
    ball.dx = 3;
    ball.dy = -3;

    // Reset bricks
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            bricks[row][col].visible = true;
        }
    }

    messageElement.textContent = 'スペースキーでスタート';
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        paddle.dx = -paddle.speed;
    } else if (e.key === 'ArrowRight') {
        paddle.dx = paddle.speed;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (!gameRunning && !gameOver && !won) {
            // Start game
            gameRunning = true;
            messageElement.textContent = '';
            update();
        } else if (gameOver || won) {
            // Restart game
            resetGame();
            gameRunning = true;
            messageElement.textContent = '';
            update();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        paddle.dx = 0;
    }
});

// Mouse controls
let mouseX = 0;
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;

    if (gameRunning) {
        paddle.x = mouseX - paddle.width / 2;

        // Keep paddle in bounds
        if (paddle.x < 0) {
            paddle.x = 0;
        }
        if (paddle.x + paddle.width > canvas.width) {
            paddle.x = canvas.width - paddle.width;
        }
    }
});

// Start with space key
canvas.addEventListener('click', () => {
    if (!gameRunning && !gameOver && !won) {
        gameRunning = true;
        messageElement.textContent = '';
        update();
    } else if (gameOver || won) {
        resetGame();
        gameRunning = true;
        messageElement.textContent = '';
        update();
    }
});

// Initial draw
draw();
messageElement.textContent = 'スペースキーまたはクリックでスタート';
