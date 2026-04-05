'use client';

import { useEffect, useState, use } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSocket } from '../../../hooks/useSocket';
import { Room, Player, ChatMessage } from '../../../types';
import Canvas from '../../../components/Canvas';
import Chat from '../../../components/Chat';
import PlayerList from '../../../components/PlayerList';
import confetti from 'canvas-confetti';
import '../../../styles/room.css';

export default function GameRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id: roomId } = use(params);
  const searchParams = useSearchParams();
  const nickname = searchParams.get('nickname') || 'Anonymous';
  const socket = useSocket();

  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join-room', { roomId, nickname });

    socket.on('room-update', (updatedRoom: Room) => {
      setRoom(updatedRoom);
      if (updatedRoom.status === 'ended') {
        confetti({
          particleCount: 300,
          spread: 100,
          origin: { y: 0.6 }
        });
      }
    });

    socket.on('chat-event', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('timer-update', (timer: number) => {
      setRoom((prev) => prev ? { ...prev, timer } : null);
    });

    socket.on('correct-guess', ({ nickname, score }: { nickname: string; score: number }) => {
      setMessages((prev) => [...prev, { nickname: 'System', message: `${nickname} guessed the word!`, isSystem: true, isCorrect: true }]);
    });

    socket.on('clear-canvas', () => {
      // Handled inside Canvas component, but room update might trigger re-render
    });

    return () => {
      socket.off('room-update');
      socket.off('chat-event');
      socket.off('timer-update');
      socket.off('correct-guess');
      socket.off('clear-canvas');
    };
  }, [socket, roomId, nickname]);

  const handleRestart = () => {
    socket?.emit('restart-game', roomId);
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!room) return <div className="loading">Loading room...</div>;

  const currentPlayer = room.players.find(p => p.id === socket?.id);
  const isDrawer = currentPlayer?.isDrawing;

  const renderWord = () => {
    if (!room.currentWord) return null;
    return room.currentWord.split('').map((char, index) => {
      if (char === ' ') return '\u00A0\u00A0';
      if (isDrawer || room.revealedIndices.includes(index)) {
        return char + ' ';
      }
      return '_ ';
    });
  };

  return (
    <div className="game-layout">
      {room.status === 'ended' && (
        <div className="overlay full-screen">
          <div className="dashboard card">
            <h1>🏆 Game Over!</h1>
            <div className="rank-list">
              {[...room.players]
                .sort((a, b) => b.score - a.score)
                .map((p, idx) => (
                  <div key={p.id} className={`rank-item ${idx === 0 ? 'first' : ''}`}>
                    <span>{idx === 0 ? '🥇' : idx + 1 + '.'} {p.nickname}</span>
                    <span>{p.score} pts</span>
                  </div>
                ))}
            </div>
            <button className="btn-primary btn-restart" onClick={handleRestart}>
              Play Again
            </button>
          </div>
        </div>
      )}

      <header className="game-header card">
        <div className="room-info">
          <div className="room-id-container">
            <span className="room-id-badge">{roomId}</span>
            <button 
              className={`btn-copy ${copied ? 'copied' : ''}`} 
              onClick={copyRoomId}
            >
              {copied ? '✅ Copied' : '📋 Copy'}
            </button>
          </div>
          <p>Round {room.round} / {room.maxRounds}</p>
        </div>
        
        <div className="word-display">
          {room.status === 'playing' ? (
            <h2 className={isDrawer ? 'current-word' : 'word-blanks'}>
              {renderWord()}
            </h2>
          ) : (
            <h2 className="text-muted" style={{ letterSpacing: '0.1rem' }}>WAITING...</h2>
          )}
        </div>

        <div className="timer-container">
          {(room.status === 'playing' || room.status === 'starting') && (
            <div className="timer">{room.timer}s</div>
          )}
        </div>
      </header>

      <main className="game-main">
        <aside className="left-panel card">
          <PlayerList players={room.players} />
        </aside>

        <section className="center-panel card">
          {room.status === 'starting' && (
            <div className="overlay">
              <p>Next Turn</p>
              <h1>{room.nextDrawerNickname} is drawing</h1>
              <p>Get ready to guess!</p>
            </div>
          )}
          <Canvas socket={socket} roomId={roomId} isDrawer={(room.status === 'playing' && isDrawer) || false} />
        </section>

        <aside className="right-panel card">
          <Chat 
            socket={socket} 
            roomId={roomId} 
            messages={messages} 
            nickname={nickname}
            isDrawer={isDrawer || false}
          />
        </aside>
      </main>
    </div>
  );
}
