import { createServer } from 'http';
import { Server } from 'socket.io';

const httpServer = createServer();
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// --- Game Configuration ---
const GRID_SIZE = 20;
/*
0: No walls
1: Top
2: Right
3: Top + Right
4: Bottom
5: Top + Bottom
6: Right + Bottom 
7: Top + Right + Bottom 
8: Left 
9: Top + Left 
10: Right + Left
11: Top + Right + Left
12: Bottom + Left
13: Top + Bottom + Left
14: Right + Bottom + Left        15: Top + Right + Bottom + Left
*/

const veryMediumMaze = {
    layout: [
       //1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20
/*1*/   [0, 6, 8, 4, 4, 2, 8, 2,12, 4, 0, 4, 2, 10, 8, 2,12, 0, 0,0],
/*2*/   [4, 3,10, 9, 3,10, 10,12,5, 3,10, 9, 6,12, 2, 8, 5, 6, 14,8],
/*3*/   [3,12,6,10,10,10,10,9,3,10,10,10,9,5,6,10,9,7,9,4],
/*4*/   [0,3,9,6,12,2,10,10,14,12,2,12,4,7,9,2,12,5,4,5],
/*5*/   [2,12,2,9,3,12,6,12,1,3,10,11,9,3,10,14,9,3,13,1],
/*6*/   [6,9,4,6,10,9,5,3,10,12,4,6,10,14,12,5,6,12,1,4],
/*7*/   [1,6,9,7,12,6,13,6,12,7,9,3,10,9,1,5,5,3,10,9],
/*8*/   [0,5,2,9,5,5,1,5,5,3,10,10,12,6,12,3,11,10,10,8],
/*9*/   [4,3,12,6,9,3,10,9,3,10,10,12,3,9,3,10,10,10,10,8],
/*10*/  [3,10,9,3,10,14,10,14,10,12,6,9,2,10,12,4,6,12,6,8],
/*11*/  [2,10,10,12,6,9,6,9,6,11,9,6,10,12,3,9,5,5,5,4],
/*12*/  [0,6,12,5,5,4,5,4,5,2,12,7,10,11,10,8,3,9,3,9],
/*13*/  [4,3,13,3,9,5,3,9,3,10,9,5,6,12,2,10,10,10,10,8],
/*14*/  [3,12,3,10,10,13,6,10,10,10,10,13,3,13,4,6,12,2,12,0],
/*15*/  [0,5,6,10,12,3,9,6,12,6,10,9,6,9,3,13,5,6,9,0],
/*16*/  [0,3,9,4,7,10,10,9,3,9,6,12,3,10,10,9,5,5,6,8],
/*17*/  [2,12,4,7,9,4,6,10,12,6,13,1,2,10,10,10,11,9,5,4],
/*18*/  [2,9,7,9,6,9,3,10,13,5,5,6,10,10,12,6,12,6,13,1],
/*19*/  [4,2,9,6,13,6,10,12,1,5,5,3,10,12,5,5,5,1,3,8],
/*20*/  [1,2,8,1,1,1,0,3,8,3,9,2,8,1,1,1,1,2,8,0]
    ],
    starts: { IO: { y: 0, x: 9 }, '01': { y: 19, x: 10 } },
    goals: { IO: { y: 19, x: 10 }, '01': { y: 0, x: 9 } },
};

const veryEasyMaze = {
    layout: [
       //1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20
/*1*/   [0,4,2,8,4,4,2,8,4,2,8,2,8,4,4,2,12,4,2,8],
/*2*/   [4,3,12,6,9,3,12,6,9,2,10,10,12,5,3,10,9,5,0,4],
/*3*/   [1,6,9,5,6,12,7,9,6,12,6,12,5,5,2,12,6,9,6,9],
/*4*/   [4,5,2,9,5,5,3,12,5,5,5,5,7,9,4,5,3,10,13,0],
/*5*/   [1,3,14,12,3,11,10,9,5,5,5,5,5,6,9,5,6,10,9,0],
/*6*/   [2,8,5,5,6,10,12,6,9,3,9,7,9,3,10,13,5,4,6,12],
/*7*/   [6,10,9,1,3,10,9,5,2,12,4,3,10,12,6,9,3,9,5,1],
/*8*/   [1,6,10,10,14,8,6,9,6,9,5,6,12,5,3,10,14,10,9,4],
/*9*/   [2,13,6,12,5,6,9,6,9,6,11,9,5,1,6,12,3,10,10,9],
/*10*/  [2,9,5,5,1,5,6,11,12,3,10,10,11,12,5,3,12,6,12,0],
/*11*/  [2,12,5,3,14,9,3,10,9,4,6,12,6,11,9,6,9,1,5,4],
/*12*/  [0,5,3,12,5,6,12,2,12,5,1,5,3,10,12,3,10,12,3,9],
/*13*/  [0,3,12,5,3,13,5,4,7,9,6,13,6,10,11,12,2,9,2,8],
/*14*/  [2,10,9,7,12,5,5,5,3,12,1,5,3,12,4,1,6,10,10,8],
/*15*/  [2,8,6,9,5,3,9,1,6,13,2,9,6,9,3,10,13,2,12,4],
/*16*/  [2,14,9,6,11,12,6,10,13,5,6,12,1,6,10,12,3,14,9,1],
/*17*/  [2,9,2,9,4,5,3,12,5,3,9,5,4,7,8,3,8,3,14,8],
/*18*/  [2,10,14,12,7,9,6,9,5,6,12,1,7,9,6,8,6,12,5,4],
/*19*/  [2,12,5,5,3,12,5,6,9,3,13,6,9,2,9,6,13,5,5,1],
/*20*/  [0,1,1,3,8,1,1,1,2,8,3,9,2,10,8,1,1,1,1,0]
    ],
    starts: { IO: { y: 0, x: 9 }, '01': { y: 19, x: 10 } },
    goals: { IO: { y: 19, x: 10 }, '01': { y: 0, x: 9 } },
};

const veryHardMaze = {
    layout: [
       //0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 
/*0*/   [0, 4, 6, 8, 4, 0, 4, 4, 2, 8, 4, 4, 4, 0, 4, 6, 12, 4, 2, 8],
/*1*/   [4, 1, 1, 4, 7, 4, 5, 3, 8, 6, 9, 5, 1, 14, 9, 1, 5, 5, 2, 8],
/*2*/   [3, 10,14,9, 5, 3, 9, 6, 14,9, 6,11, 12,5, 6, 12, 5, 3, 12,4],
/*3*/   [2,10, 9, 4, 7, 12,2, 13,1, 6, 9, 4, 3, 9, 5, 3, 11, 12,5, 1],
/*4*/   [0, 6,10, 11,9, 3, 14,9, 6, 9, 6, 11,12,6, 13,2, 12, 1, 1, 4],
/*5*/   [6, 9, 4, 6,10, 8, 5, 6, 9,10,13, 0, 5, 5, 3,12, 3,10, 12, 5],
/*6*/   [1, 6,11, 9, 6,12, 5, 3,10,12, 5, 6, 9, 3, 12,3, 10,12, 5, 1],
/*7*/   [4, 3,12, 2,13, 1, 5, 4, 6, 9, 5, 3,10, 12,5, 6, 12, 3, 9, 4],
/*8*/   [3,12, 3,12, 3,12, 7, 9, 5, 6,11, 10,12,1, 5, 5, 3, 10, 12,1],
/*9*/   [0, 5, 6, 9, 6, 9, 1, 6, 9, 3,10, 12,3, 14,9, 3,10, 12, 3,10],
/*10*/  [0, 7, 9, 6, 9, 6,10, 9, 2,14, 12,5, 4, 5, 6,10, 12, 3, 10,8],
/*11*/  [2, 9, 2,11, 10,9, 6,10, 12,5, 1, 3, 9, 3,13, 0, 3, 10, 12,4],
/*12*/  [2,10,14,8,2,14,9,6,9,3,14,12,6,12,3,14,10,12,3,9],
/*13*/  [0,6,9,6,10,9,6,9,6,12,3,9,5,3,12,3,8,5,6,8],
/*14*/  [6,13,2,11,10,12,3,10,9,3,8,6,11,12,3,10,14,13,1,0],
/*15*/  [1,5,6,10,14,9,6,12,6,10,14,9,2,13,2,12,5,3,14,8],
/*16*/  [2,9,3,10,9,6,13,3,9,6,9,6,12,3,12,3,11,12,1,4],
/*17*/  [2,10,12,2,12,5,3,12,2,9,4,7,9,4,7,10,10,9,6,9],
/*18*/  [2,12,3,12,5,3,12,3,12,6,11,9,6,9,5,6,8,6,9,0],
/*19*/  [0,1,0,1,3,0,1,2,9,1,0,2,9,0,1,1,0,1,2,8],
    ],
    starts: { IO: { y: 0, x: 11 }, '01': { y: 19, x: 10 } },
    goals: { IO: { y: 19, x: 10 }, '01': { y: 0, x: 11 } },
};

// --- Store for predefined maps ---
const predefinedMazes = {
    easy: veryEasyMaze, // For now, all difficulties use the same hard map
    hard: veryMediumMaze,
    very_hard: veryHardMaze,
};


let gameState;

const createInitialGameState = (difficulty = 'very_hard') => {
    const mapData = predefinedMazes[difficulty];
    return {
        map: mapData.layout,
        players: {},
        starts: mapData.starts,
        goals: mapData.goals,
        winner: null,
        difficulty: difficulty,
        message: 'Waiting for players...',
    };
};

gameState = createInitialGameState();

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);
    let playerId = null;

    if (!gameState.players.IO) {
        playerId = 'IO';
        gameState.players.IO = { id: 'IO', ...gameState.starts.IO };
    } else if (!gameState.players['01']) {
        playerId = '01';
        gameState.players['01'] = { id: '01', ...gameState.starts['01'] };
    } else {
        socket.emit('gameState', gameState); // Spectator
        return;
    }

    socket.emit('assignId', playerId);

    if (Object.keys(gameState.players).length === 2) {
        gameState.message = 'Game in progress! First to the goal wins.';
    }

    io.emit('gameState', gameState);

    socket.on('move', ({ dx, dy }) => {
        const player = gameState.players[playerId];
        if (!player || gameState.winner) return;

        const { x, y } = player;
        const newX = x + dx;
        const newY = y + dy;

        // Ensure the new position is within the grid bounds
        if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) {
            return;
        }

        const currentCell = gameState.map[y][x];
        const destinationCell = gameState.map[newY][newX];

        // --- Reciprocal Movement Logic ---
        let canMove = false;
        // Check for an opening from the current cell AND an opening from the destination cell
        if (dy === -1 && (currentCell & 1) === 0 && (destinationCell & 4) === 0) canMove = true; // Move Up
        if (dx === 1 && (currentCell & 2) === 0 && (destinationCell & 8) === 0) canMove = true;  // Move Right
        if (dy === 1 && (currentCell & 4) === 0 && (destinationCell & 1) === 0) canMove = true;  // Move Down
        if (dx === -1 && (currentCell & 8) === 0 && (destinationCell & 2) === 0) canMove = true;  // Move Left

        if (canMove) {
            player.x = newX;
            player.y = newY;
            const goal = gameState.goals[player.id];
            if (player.x === goal.x && player.y === goal.y) {
                gameState.winner = player.id;
                gameState.message = `Player ${player.id} wins!`;
            }
        }
        io.emit('gameState', gameState);
    });

    const resetGame = (difficulty) => {
        const connectedPlayers = Object.keys(gameState.players);
        gameState = createInitialGameState(difficulty);

        if (connectedPlayers.includes('IO')) {
            gameState.players.IO = { id: 'IO', ...gameState.starts.IO };
        }
        if (connectedPlayers.includes('01')) {
            gameState.players['01'] = { id: '01', ...gameState.starts['01'] };
        }

        if (Object.keys(gameState.players).length === 2) {
            gameState.message = 'Game in progress! First to the goal wins.';
        } else {
            gameState.message = 'Waiting for players...';
        }
        io.emit('gameState', gameState);
    }

    socket.on('reset', () => {
        resetGame(gameState.difficulty);
    });

    socket.on('changeDifficulty', (newDifficulty) => {
        if (predefinedMazes[newDifficulty]) {
            resetGame(newDifficulty);
        }
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        if (playerId && gameState.players[playerId]) {
            delete gameState.players[playerId];
            gameState.winner = null;
            gameState.message = 'A player disconnected. Waiting for a new opponent.';
            io.emit('gameState', gameState);
        }
    });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});

