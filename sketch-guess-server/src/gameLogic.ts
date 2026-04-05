import { Room, Player } from './types';

const WORDS = [
  'apple', 'banana', 'cat', 'dog', 'elephant', 'fish', 'giraffe', 'house', 'ice cream', 'jacket',
  'kangaroo', 'lion', 'mountain', 'notebook', 'orange', 'penguin', 'queen', 'rabbit', 'sun', 'tree',
  'umbrella', 'violin', 'whale', 'xylophone', 'yacht', 'zebra', 'airplane', 'bicycle', 'computer',
  'dolphin', 'flower', 'guitar', 'hamburger', 'island', 'jungle', 'keyboard', 'laptop', 'moon',
  'night', 'ocean', 'pizza', 'quilt', 'rocket', 'star', 'tiger', 'unicorn', 'volcano', 'watermelon',
  'yo-yo', 'zucchini'
];

export const getRandomWord = () => {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
};

export const prepareNextTurn = (room: Room) => {
  if (room.players.length < 2) {
    room.status = 'waiting';
    room.isActive = false;
    room.drawerId = null;
    return;
  }

  const currentDrawerIndex = room.players.findIndex(p => p.id === room.drawerId);
  let nextDrawerIndex = (currentDrawerIndex + 1) % room.players.length;

  if (nextDrawerIndex === 0 && currentDrawerIndex !== -1) {
    room.round += 1;
    if (room.round > room.maxRounds) {
      room.status = 'ended';
      room.isActive = false;
      return;
    }
  }

  room.status = 'starting';
  room.timer = 5;
  room.nextDrawerNickname = room.players[nextDrawerIndex].nickname;
  room.drawerId = room.players[nextDrawerIndex].id;
  room.revealedIndices = []; // Reset hints for next turn
};

export const startTurn = (room: Room) => {
  room.status = 'playing';
  room.isActive = true;
  room.timer = 90;
  room.currentWord = getRandomWord();
  room.revealedIndices = [];
  
  room.players.forEach(p => {
    p.isDrawing = p.id === room.drawerId;
    p.hasGuessed = false;
  });
};

export const addRandomHint = (room: Room) => {
  const word = room.currentWord.replace(/\s/g, ''); // Don't hint spaces
  if (room.revealedIndices.length >= word.length - 1) return;

  const availableIndices: number[] = [];
  for (let i = 0; i < room.currentWord.length; i++) {
    if (room.currentWord[i] !== ' ' && !room.revealedIndices.includes(i)) {
      availableIndices.push(i);
    }
  }

  if (availableIndices.length > 0) {
    const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
    room.revealedIndices.push(randomIndex);
  }
};
