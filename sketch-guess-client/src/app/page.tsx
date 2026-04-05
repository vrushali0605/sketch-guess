'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import '../styles/landing.css';

export default function LandingPage() {
  const [nickname, setNickname] = useState('');
  const [roomId, setRoomId] = useState('');
  const router = useRouter();

  const handleCreateRoom = () => {
    if (!nickname.trim()) return alert('Please enter a nickname');
    const newRoomId = Math.random().toString(36).substring(2, 9);
    router.push(`/room/${newRoomId}?nickname=${encodeURIComponent(nickname)}`);
  };

  const handleJoinRoom = () => {
    if (!nickname.trim()) return alert('Please enter a nickname');
    if (!roomId.trim()) return alert('Please enter a Room ID');
    router.push(`/room/${roomId}?nickname=${encodeURIComponent(nickname)}`);
  };

  return (
    <div className="landing-container">
      <div className="landing-card card">
        <h1>SketchGuess</h1>
        
        <div className="input-group">
          <label htmlFor="nickname">Nickname</label>
          <input
            id="nickname"
            type="text"
            placeholder="Enter your name"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <button className="btn-primary" onClick={handleCreateRoom}>
          Create New Room
        </button>

        <div className="divider">or join existing</div>

        <div className="input-group">
          <label htmlFor="roomId">Room ID</label>
          <input
            id="roomId"
            type="text"
            placeholder="Enter Room Code"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
        </div>

        <button className="btn-primary" onClick={handleJoinRoom}>
          Join Room
        </button>
      </div>
    </div>
  );
}
