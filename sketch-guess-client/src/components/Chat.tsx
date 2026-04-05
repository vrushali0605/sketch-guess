'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { Socket } from 'socket.io-client';
import { ChatMessage } from '../types';

interface ChatProps {
  socket: Socket | null;
  roomId: string;
  messages: ChatMessage[];
  nickname: string;
  isDrawer: boolean;
}

export default function Chat({ socket, roomId, messages, nickname, isDrawer }: ChatProps) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isDrawer) return;

    socket?.emit('chat-message', { roomId, message: inputValue, nickname });
    setInputValue('');
  };

  return (
    <div className="chat-container">
      <div className="messages-list">
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`message ${msg.isSystem ? 'system' : ''} ${msg.isCorrect ? 'correct' : ''}`}
          >
            {!msg.isSystem && <span className="nickname">{msg.nickname}: </span>}
            <span className="text">{msg.message}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="chat-form">
        <input
          type="text"
          placeholder={isDrawer ? "You are drawing..." : "Type your guess..."}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isDrawer}
        />
        <button type="submit" disabled={isDrawer}>Send</button>
      </form>
    </div>
  );
}
