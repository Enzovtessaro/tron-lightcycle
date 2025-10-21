import { useEffect, useState } from 'react';
import { useGameStore } from '../lib/stores/useGameStore';
import { useAudio } from '../lib/stores/useAudio';
import Minimap from './Minimap';

export default function GameUI() {
  const { phase, restart } = useGameStore();
  const { playSuccess } = useAudio();
  const [gameTime, setGameTime] = useState(0);
  const [playerSpeed, setPlayerSpeed] = useState(0);
  const [aliveCycles, setAliveCycles] = useState(4);
  
  useEffect(() => {
    if (phase === 'playing') {
      const interval = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [phase]);
  
  useEffect(() => {
    if (phase === 'ended') {
      playSuccess();
    }
  }, [phase, playSuccess]);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  if (phase === 'ended') {
    return (
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        fontSize: '24px',
        zIndex: 1000
      }}>
        <div style={{ 
          textAlign: 'center',
          padding: '40px',
          background: 'rgba(0, 100, 200, 0.2)',
          borderRadius: '10px',
          border: '2px solid #00aaff',
          boxShadow: '0 0 30px #00aaff'
        }}>
          <h1 style={{ fontSize: '48px', marginBottom: '20px', color: '#00ffff' }}>
            GAME OVER
          </h1>
          <p style={{ fontSize: '24px', marginBottom: '30px' }}>
            Time Survived: {formatTime(gameTime)}
          </p>
          <button
            onClick={() => {
              setGameTime(0);
              restart();
            }}
            style={{
              padding: '15px 30px',
              fontSize: '20px',
              background: 'linear-gradient(45deg, #00aaff, #0088cc)',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              boxShadow: '0 0 20px #00aaff'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            RESTART GAME
          </button>
        </div>
      </div>
    );
  }
  
  if (phase !== 'playing') return null;
  
  return (
    <>
      {/* Main HUD */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        color: 'white',
        fontFamily: 'Inter, sans-serif',
        fontSize: '14px',
        background: 'rgba(0, 0, 0, 0.5)',
        padding: '15px',
        borderRadius: '8px',
        border: '1px solid #00aaff',
        minWidth: '200px',
        zIndex: 100
      }}>
        <div style={{ marginBottom: '10px', fontSize: '16px', color: '#00ffff' }}>
          LIGHT CYCLE STATUS
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <span style={{ color: '#aaa' }}>TIME:</span>{' '}
          <span style={{ color: '#fff' }}>{formatTime(gameTime)}</span>
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <span style={{ color: '#aaa' }}>SPEED:</span>{' '}
          <span style={{ color: '#00ff00' }}>{Math.round(playerSpeed * 100)}%</span>
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <span style={{ color: '#aaa' }}>CYCLES ALIVE:</span>{' '}
          <span style={{ color: aliveCycles <= 2 ? '#ff0000' : '#ffaa00' }}>{aliveCycles}</span>
        </div>
        
        {/* Speed meter visual */}
        <div style={{ marginTop: '12px' }}>
          <div style={{ fontSize: '12px', marginBottom: '4px', color: '#aaa' }}>SPEED METER</div>
          <div style={{
            width: '100%',
            height: '8px',
            background: '#333',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${playerSpeed * 100}%`,
              height: '100%',
              background: playerSpeed > 0.8 ? '#ff0000' : 
                         playerSpeed > 0.5 ? '#ffaa00' : '#00ff00',
              transition: 'width 0.2s ease',
              boxShadow: `0 0 10px ${playerSpeed > 0.8 ? '#ff0000' : 
                                     playerSpeed > 0.5 ? '#ffaa00' : '#00ff00'}`
            }} />
          </div>
        </div>
      </div>
      
      {/* Controls help */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        color: 'white',
        fontFamily: 'Inter, sans-serif',
        fontSize: '12px',
        background: 'rgba(0, 0, 0, 0.5)',
        padding: '12px',
        borderRadius: '6px',
        border: '1px solid #666',
        zIndex: 100
      }}>
        <div style={{ color: '#aaa', marginBottom: '6px' }}>CONTROLS:</div>
        <div>W/↑ - Accelerate | S/↓ - Decelerate</div>
        <div>A/← - Turn Left | D/→ - Turn Right</div>
        <div>SPACE - Boost | M - Mute/Unmute</div>
      </div>
      
      {/* Minimap */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 100
      }}>
        <Minimap />
      </div>
    </>
  );
}
