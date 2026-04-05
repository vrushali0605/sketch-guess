export interface Player {
  id: string;
  nickname: string;
  score: number;
  isDrawing: boolean;
  hasGuessed: boolean;
}

export type GameStatus = 'waiting' | 'starting' | 'playing' | 'ended';

export interface Room {
  id: string;
  players: Player[];
  currentWord: string;
  drawerId: string | null;
  timer: number;
  isActive: boolean;
  round: number;
  maxRounds: number;
  status: GameStatus;
  nextDrawerNickname: string | null;
  revealedIndices: number[];
}

export interface DrawData {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  color: string;
  size: number;
  isEraser: boolean;
}

export interface ChatMessage {
  nickname: string;
  message: string;
  isSystem?: boolean;
  isCorrect?: boolean;
}
