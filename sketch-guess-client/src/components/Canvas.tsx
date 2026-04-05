'use client';

import { useRef, useEffect, useState, MouseEvent } from 'react';
import { Socket } from 'socket.io-client';
import { DrawData } from '../types';

interface CanvasProps {
  socket: Socket | null;
  roomId: string;
  isDrawer: boolean;
}

const COLORS = [
  '#000000', '#FF0000', '#00FF00', '#0000FF', 
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', 
  '#8B4513', '#808080'
];

export default function Canvas({ socket, roomId, isDrawer }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brushPreviewRef = useRef<HTMLDivElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(8);
  const [prevPos, setPrevPos] = useState({ x: 0, y: 0 });
  const [isEraser, setIsEraser] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleDrawEvent = (data: DrawData) => {
      drawOnCanvas(ctx, data.x, data.y, data.prevX, data.prevY, data.color, data.size, data.isEraser);
    };

    const handleClearCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    socket?.on('draw-event', handleDrawEvent);
    socket?.on('clear-canvas', handleClearCanvas);

    return () => {
      socket?.off('draw-event', handleDrawEvent);
      socket?.off('clear-canvas', handleClearCanvas);
    };
  }, [socket]);

  const getCoordinates = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    // Use offsetX/Y from native event for element-relative coordinates
    const { offsetX, offsetY } = e.nativeEvent;
    
    // Scale according to internal resolution vs CSS resolution
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: offsetX * scaleX,
      y: offsetY * scaleY
    };
  };

  const updateBrushPreview = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!brushPreviewRef.current || !canvasRef.current) return;
    const { offsetX, offsetY } = e.nativeEvent;
    const rect = canvasRef.current.getBoundingClientRect();
    
    brushPreviewRef.current.style.display = 'block';
    brushPreviewRef.current.style.left = `${offsetX}px`;
    brushPreviewRef.current.style.top = `${offsetY}px`;
    
    // Display size in CSS pixels
    const displaySize = size * (rect.width / 1000);
    brushPreviewRef.current.style.width = `${displaySize}px`;
    brushPreviewRef.current.style.height = `${displaySize}px`;
    brushPreviewRef.current.style.backgroundColor = isEraser ? 'rgba(255,255,255,0.8)' : color;
    brushPreviewRef.current.style.border = isEraser ? '1px solid #333' : 'none';
  };

  const drawOnCanvas = (ctx: CanvasRenderingContext2D, x: number, y: number, prevX: number, prevY: number, drawColor: string, drawSize: number, eraser: boolean) => {
    ctx.beginPath();
    ctx.strokeStyle = eraser ? '#ffffff' : drawColor;
    ctx.lineWidth = drawSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.closePath();
  };

  const startDrawing = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawer) return;
    const coords = getCoordinates(e);
    setPrevPos(coords);
    setIsDrawing(true);
  };

  const draw = (e: MouseEvent<HTMLCanvasElement>) => {
    updateBrushPreview(e);
    if (!isDrawing || !isDrawer) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const coords = getCoordinates(e);
    drawOnCanvas(ctx, coords.x, coords.y, prevPos.x, prevPos.y, color, size, isEraser);
    socket?.emit('draw', { roomId, data: { x: coords.x, y: coords.y, prevX: prevPos.x, prevY: prevPos.y, color, size, isEraser } });
    setPrevPos(coords);
  };

  return (
    <div className="canvas-container">
      <div className="canvas-toolbar">
        <div className="toolbar-left">
          <div className="palette">
            {COLORS.map((c) => (
              <div 
                key={c}
                className={`color-swatch ${color === c && !isEraser ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => { setColor(c); setIsEraser(false); }}
              />
            ))}
          </div>
          
          <button 
            className={`btn-tool btn-eraser ${isEraser ? 'active' : ''}`} 
            onClick={() => setIsEraser(!isEraser)} 
            disabled={!isDrawer}
          >
            🧽 Eraser
          </button>

          <div className="size-control">
            <input 
              type="range" 
              min="2" 
              max="60" 
              value={size} 
              onChange={(e) => setSize(parseInt(e.target.value))} 
              disabled={!isDrawer}
              style={{ width: '80px' }}
            />
          </div>
        </div>
        
        <button 
          className="btn-tool" 
          onClick={() => socket?.emit('clear-canvas', roomId)} 
          disabled={!isDrawer}
        >
          🗑️ Clear
        </button>
      </div>
      
      <div className="canvas-wrapper">
        <div ref={brushPreviewRef} className="brush-preview" />
        <canvas
          ref={canvasRef}
          width={1000}
          height={700}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={() => setIsDrawing(false)}
          onMouseLeave={() => { setIsDrawing(false); if(brushPreviewRef.current) brushPreviewRef.current.style.display = 'none'; }}
          style={{ cursor: isDrawer ? 'none' : 'default', touchAction: 'none' }}
        />
      </div>
    </div>
  );
}
