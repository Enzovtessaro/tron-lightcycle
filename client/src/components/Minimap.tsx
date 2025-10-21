import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { ARENA_SIZE } from '../lib/constants';

export default function Minimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = 150;
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas size
    canvas.width = size;
    canvas.height = size;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
  }, [size]);
  
  useFrame(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, size, size);
    
    // Draw arena boundary
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, size - 10, size - 10);
    
    // Draw grid
    ctx.strokeStyle = '#004466';
    ctx.lineWidth = 1;
    const gridSize = (size - 10) / 10;
    for (let i = 1; i < 10; i++) {
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(5 + i * gridSize, 5);
      ctx.lineTo(5 + i * gridSize, size - 5);
      ctx.stroke();
      
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(5, 5 + i * gridSize);
      ctx.lineTo(size - 5, 5 + i * gridSize);
      ctx.stroke();
    }
    
    // TODO: Draw player and AI positions
    // This would require access to cycle positions from the game state
    
    // Draw center marker
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  
  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.7)',
      border: '1px solid #00aaff',
      borderRadius: '8px',
      padding: '10px'
    }}>
      <div style={{
        color: 'white',
        fontSize: '12px',
        marginBottom: '8px',
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif'
      }}>
        ARENA MAP
      </div>
      <canvas
        ref={canvasRef}
        style={{
          border: '1px solid #333',
          borderRadius: '4px'
        }}
      />
    </div>
  );
}
