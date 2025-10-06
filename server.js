const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from the root directory
app.use(express.static(__dirname));

// Serve the main game page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

const games = {};
let waitingPlayer = null;

class Game {
    constructor(player1Socket, player2Socket) {
        this.player1 = player1Socket;
        this.player2 = player2Socket;
        this.roomId = `game-${this.player1.id}-${this.player2.id}`;

        this.ball = {
            x: 400,
            y: 300,
            vx: 5,
            vy: 5,
            radius: 10
        };

        this.paddles = {
            [this.player1.id]: { x: 50, y: 300, width: 20, height: 100, playerNum: 1 },
            [this.player2.id]: { x: 750, y: 300, width: 20, height: 100, playerNum: 2 }
        };

        this.score = { player1: 0, player2: 0 };
        this.isOver = false;
        this.gameInterval = null;
    }

    start() {
        this.player1.join(this.roomId);
        this.player2.join(this.roomId);

        this.player1.emit('gameStart', { playerNum: 1, opponentId: this.player2.id });
        this.player2.emit('gameStart', { playerNum: 2, opponentId: this.player1.id });

        // Listen for player actions
        this.player1.on('paddleMove', (data) => this.updatePaddle(this.player1.id, data));
        this.player2.on('paddleMove', (data) => this.updatePaddle(this.player2.id, data));
        this.player1.on('hit', (data) => this.handleHit(this.player1.id, data));
        this.player2.on('hit', (data) => this.handleHit(this.player2.id, data));

        // Handle disconnects
        this.player1.on('disconnect', () => this.endGame(this.player2.id));
        this.player2.on('disconnect', () => this.endGame(this.player1.id));

        this.gameInterval = setInterval(() => this.update(), 1000 / 60); // 60 FPS
        console.log(`Game started in room ${this.roomId}`);
    }

    updatePaddle(playerId, data) {
        const paddle = this.paddles[playerId];
        if (!paddle) return;

        // Constrain paddle to its half of the board
        if (paddle.playerNum === 1) {
            paddle.x = Math.max(paddle.width / 2, Math.min(data.x, 400 - paddle.width / 2));
        } else {
            paddle.x = Math.max(400 + paddle.width / 2, Math.min(data.x, 800 - paddle.width / 2));
        }
        paddle.y = Math.max(paddle.height / 2, Math.min(data.y, 600 - paddle.height / 2));
    }

    handleHit(playerId, hitData) {
        const paddle = this.paddles[playerId];
        const dx = this.ball.x - paddle.x;
        const dy = this.ball.y - paddle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Only register a hit if the ball is close to the paddle
        if (distance < this.ball.radius + paddle.width) {
            const speedMagnitude = Math.sqrt(hitData.speedX**2 + hitData.speedY**2);

            // Use mouse direction and speed to influence the ball
            if (speedMagnitude > 10) { // Only change angle if mouse was moving
                this.ball.vx = (hitData.speedX / 100);
                this.ball.vy = (hitData.speedY / 100);
            }

            // Ensure ball moves towards the opponent
            if (paddle.playerNum === 1 && this.ball.vx <= 0) {
                this.ball.vx *= -1;
            } else if (paddle.playerNum === 2 && this.ball.vx >= 0) {
                this.ball.vx *= -1;
            }

            // Clamp ball speed
            const currentSpeed = Math.sqrt(this.ball.vx**2 + this.ball.vy**2);
            const maxSpeed = 15;
            if (currentSpeed > maxSpeed) {
                const factor = maxSpeed / currentSpeed;
                this.ball.vx *= factor;
                this.ball.vy *= factor;
            }
             if (currentSpeed < 5) {
                const factor = 5 / currentSpeed;
                this.ball.vx *= factor;
                this.ball.vy *= factor;
            }
        }
    }

    update() {
        if (this.isOver) return;

        // Move ball
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;

        // Wall collision (top/bottom)
        if (this.ball.y - this.ball.radius < 0 || this.ball.y + this.ball.radius > 600) {
            this.ball.vy *= -1;
        }

        // Paddle collision (as a fallback)
        for (const playerId in this.paddles) {
            const paddle = this.paddles[playerId];
            if (this.ball.x + this.ball.radius > paddle.x - paddle.width / 2 &&
                this.ball.x - this.ball.radius < paddle.x + paddle.width / 2 &&
                this.ball.y + this.ball.radius > paddle.y - paddle.height / 2 &&
                this.ball.y - this.ball.radius < paddle.y + paddle.height / 2) {

                // If it's player 1's paddle, ball must be moving left
                if (paddle.playerNum === 1 && this.ball.vx < 0) {
                    this.ball.vx *= -1;
                }
                // If it's player 2's paddle, ball must be moving right
                else if (paddle.playerNum === 2 && this.ball.vx > 0) {
                    this.ball.vx *= -1;
                }
            }
        }

        // Score points
        if (this.ball.x - this.ball.radius < 0) {
            this.score.player2++;
            this.resetBall(2); // Player 2 serves
        } else if (this.ball.x + this.ball.radius > 800) {
            this.score.player1++;
            this.resetBall(1); // Player 1 serves
        }

        // Check for winner
        if (this.score.player1 >= 7) {
            this.endGame(this.player1.id);
        } else if (this.score.player2 >= 7) {
            this.endGame(this.player2.id);
        }

        // Broadcast state
        io.to(this.roomId).emit('gameState', {
            ball: this.ball,
            paddles: this.paddles,
            score: this.score
        });
    }

    resetBall(servePlayer) {
        this.ball.x = 400;
        this.ball.y = 300;
        const angle = (Math.random() * Math.PI / 2) - (Math.PI / 4); // -45 to 45 degrees
        this.ball.vx = 5 * Math.cos(angle) * (servePlayer === 1 ? 1 : -1);
        this.ball.vy = 5 * Math.sin(angle);
    }

    endGame(winnerId) {
        if (this.isOver) return;
        this.isOver = true;
        clearInterval(this.gameInterval);

        io.to(this.roomId).emit('gameOver', { winnerId });
        console.log(`Game over in room ${this.roomId}. Winner: ${winnerId}`);

        // Cleanup
        this.player1.removeAllListeners('paddleMove');
        this.player1.removeAllListeners('hit');
        this.player1.removeAllListeners('disconnect');
        this.player2.removeAllListeners('paddleMove');
        this.player2.removeAllListeners('hit');
        this.player2.removeAllListeners('disconnect');

        delete games[this.roomId];
    }
}


io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    if (waitingPlayer) {
        const game = new Game(waitingPlayer, socket);
        games[game.roomId] = game;
        game.start();
        waitingPlayer = null;
    } else {
        waitingPlayer = socket;
        waitingPlayer.emit('message', { text: 'Waiting for an opponent...' });
        console.log(`${socket.id} is waiting for an opponent.`);
    }

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        if (waitingPlayer === socket) {
            waitingPlayer = null;
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});