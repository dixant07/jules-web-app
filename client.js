const socket = io();

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas dimensions
canvas.width = 800;
canvas.height = 600;

let self = {
    playerNum: null,
    socketId: null
};

let game = {
    ball: { x: canvas.width / 2, y: canvas.height / 2, radius: 10 },
    paddles: {},
    score: { player1: 0, player2: 0 }
};

let message = "Connecting...";

// Mouse movement data
let mouse = {
    x: 0,
    y: 0,
    speedX: 0,
    speedY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: Date.now()
};

socket.on('connect', () => {
    self.socketId = socket.id;
    console.log('Connected to server with ID:', self.socketId);
});

socket.on('message', (data) => {
    message = data.text;
});

socket.on('gameStart', (data) => {
    self.playerNum = data.playerNum;
    message = ""; // Clear "waiting" message
    console.log(`Game started. You are Player ${self.playerNum}`);
});

socket.on('gameState', (newGameState) => {
    game = newGameState;
});

socket.on('gameOver', (data) => {
    if (data.winnerId === self.socketId) {
        message = "You Win!";
    } else {
        message = "You Lose!";
    }
});

// Handle mouse movement
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const newX = event.clientX - rect.left;
    const newY = event.clientY - rect.top;
    const currentTime = Date.now();
    const deltaTime = (currentTime - mouse.lastTime) / 1000; // in seconds

    if (deltaTime > 0.01) { // Avoid division by zero and jerky movements
        mouse.speedX = (newX - mouse.lastX) / deltaTime;
        mouse.speedY = (newY - mouse.lastY) / deltaTime;
        mouse.lastTime = currentTime;
    }

    mouse.x = newX;
    mouse.y = newY;
    mouse.lastX = newX;
    mouse.lastY = newY;

    // Send paddle position to the server
    socket.emit('paddleMove', { x: mouse.x, y: mouse.y });
});

// Function to send hit information
function hitBall() {
    // Only send hit if game is actually running
    if (self.playerNum) {
        socket.emit('hit', { speedX: mouse.speedX, speedY: mouse.speedY });
    }
}

canvas.addEventListener('mousedown', hitBall);

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw ball
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(game.ball.x, game.ball.y, game.ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw paddles
    for (const id in game.paddles) {
        const paddle = game.paddles[id];
        ctx.fillStyle = (id === self.socketId) ? '#00f' : '#f00'; // Blue for self, red for opponent
        ctx.fillRect(paddle.x - paddle.width / 2, paddle.y - paddle.height / 2, paddle.width, paddle.height);
    }

    // Draw scores
    ctx.fillStyle = '#fff';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    const p1Score = game.score.player1 !== undefined ? game.score.player1 : 0;
    const p2Score = game.score.player2 !== undefined ? game.score.player2 : 0;
    ctx.fillText(p1Score, canvas.width / 2 - 60, 50);
    ctx.fillText(p2Score, canvas.width / 2 + 60, 50);

    // Draw messages
    if (message) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '50px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, canvas.width / 2, canvas.height / 2);
    }

    requestAnimationFrame(draw);
}

draw();