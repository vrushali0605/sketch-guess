import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { Player, Room, DrawData } from './types';
import { prepareNextTurn, startTurn, addRandomHint } from './gameLogic';

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3001;

// In-memory rooms storage
const rooms: Map<string, Room> = new Map();

// Timer loop
setInterval(() => {
  rooms.forEach((room, roomId) => {
    if (room.status === 'playing') {
      room.timer -= 1;

      // Add hints at 45s and 20s
      if (room.timer === 45 || room.timer === 20) {
        addRandomHint(room);
        io.to(roomId).emit('room-update', room);
      }

      if (room.timer <= 0) {
        prepareNextTurn(room);
        io.to(roomId).emit('clear-canvas');
        io.to(roomId).emit('room-update', room);
      } else {
        io.to(roomId).emit('timer-update', room.timer);
      }
    } else if (room.status === 'starting') {
      room.timer -= 1;
      if (room.timer <= 0) {
        startTurn(room);
        io.to(roomId).emit('room-update', room);
      } else {
        io.to(roomId).emit('timer-update', room.timer);
      }
    }
  });
}, 1000);

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, nickname }: { roomId: string; nickname: string }) => {
    socket.join(roomId);

    let room = rooms.get(roomId);
    if (!room) {
      room = {
        id: roomId,
        players: [],
        currentWord: '',
        drawerId: null,
        timer: 0,
        isActive: false,
        round: 1,
        maxRounds: 3,
        status: 'waiting',
        nextDrawerNickname: null
      };
      rooms.set(roomId, room);
    }

    const newPlayer: Player = {
      id: socket.id,
      nickname,
      score: 0,
      isDrawing: false,
      hasGuessed: false,
    };

    room.players.push(newPlayer);

    // Auto-start game if 2 players are present and game is not active
    if (room.players.length >= 2 && room.status === 'waiting') {
      prepareNextTurn(room);
    }

    io.to(roomId).emit('room-update', room);
    console.log(`Player ${nickname} joined room ${roomId}`);
  });

  socket.on('draw', ({ roomId, data }: { roomId: string; data: DrawData }) => {
    socket.to(roomId).emit('draw-event', data);
  });

  socket.on('clear-canvas', (roomId: string) => {
    io.to(roomId).emit('clear-canvas');
  });

  socket.on('chat-message', ({ roomId, message, nickname }: { roomId: string; message: string; nickname: string }) => {
    const room = rooms.get(roomId);
    if (room && room.status === 'playing' && message.toLowerCase().trim() === room.currentWord.toLowerCase()) {
      const player = room.players.find(p => p.id === socket.id);
      if (player && !player.hasGuessed && !player.isDrawing) {
        player.hasGuessed = true;
        player.score += Math.max(10, Math.floor(room.timer * 2));
        
        io.to(roomId).emit('correct-guess', { nickname, score: player.score });
        
        // Check if everyone has guessed
        const guessers = room.players.filter(p => !p.isDrawing);
        const allGuessed = guessers.every(p => p.hasGuessed);
        
        if (allGuessed) {
          const drawer = room.players.find(p => p.id === room.drawerId);
          if (drawer) drawer.score += 50;
          
          prepareNextTurn(room);
          io.to(roomId).emit('clear-canvas');
        }
        
        io.to(roomId).emit('room-update', room);
      }
    } else {
      io.to(roomId).emit('chat-event', { nickname, message });
    }
  });

  socket.on('restart-game', (roomId: string) => {
    const room = rooms.get(roomId);
    if (room && room.status === 'ended') {
      room.round = 1;
      room.players.forEach(p => {
        p.score = 0;
        p.isDrawing = false;
        p.hasGuessed = false;
      });
      room.drawerId = null;
      prepareNextTurn(room);
      io.to(roomId).emit('room-update', room);
    }
  });

  socket.on('disconnect', () => {
    rooms.forEach((room, roomId) => {
      const playerIndex = room.players.findIndex((p) => p.id === socket.id);
      if (playerIndex !== -1) {
        room.players.splice(playerIndex, 1);
        
        if (room.players.length < 2) {
          room.status = 'waiting';
          room.isActive = false;
          room.drawerId = null;
          room.currentWord = '';
        } else if (room.drawerId === socket.id) {
          prepareNextTurn(room);
          io.to(roomId).emit('clear-canvas');
        }
        
        if (room.players.length === 0) {
          rooms.delete(roomId);
        } else {
          io.to(roomId).emit('room-update', room);
        }
      }
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
