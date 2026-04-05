'use client';

import { Player } from '../types';

interface PlayerListProps {
  players: Player[];
}

export default function PlayerList({ players }: PlayerListProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="player-list-container">
      <h3>Players</h3>
      <div className="players">
        {sortedPlayers.map((player) => (
          <div key={player.id} className={`player-item ${player.isDrawing ? 'drawing' : ''} ${player.hasGuessed ? 'guessed' : ''}`}>
            {player.hasGuessed ? (
              <span className="badge">✅</span>
            ) : player.isDrawing ? (
              <span className="badge">✏️</span>
            ) : (
              <span className="badge" style={{ opacity: 0.2 }}>👤</span>
            )}
            
            <div className="player-info">
              <span className="player-nickname">{player.nickname}</span>
              <span className="player-score">{player.score}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
