import { useGameStore } from '../lib/stores/useGameStore';

export default function Menu() {
  const { start } = useGameStore();
  
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #001122 0%, #002244 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'white',
      fontFamily: 'Inter, sans-serif',
      zIndex: 1000
    }}>
      {/* Title */}
      <div style={{
        fontSize: '72px',
        fontWeight: 'bold',
        marginBottom: '20px',
        color: '#00ffff',
        textShadow: '0 0 30px #00ffff, 0 0 60px #00aaff',
        letterSpacing: '4px'
      }}>
        LIGHT CYCLE
      </div>
      
      <div style={{
        fontSize: '24px',
        marginBottom: '60px',
        color: '#aaaaff',
        textAlign: 'center'
      }}>
        Race through the digital arena<br />
        Leave trails of light, avoid collisions
      </div>
      
      {/* Start button */}
      <button
        onClick={start}
        style={{
          padding: '20px 40px',
          fontSize: '24px',
          fontWeight: 'bold',
          background: 'linear-gradient(45deg, #00aaff, #0088cc)',
          color: 'white',
          border: '2px solid #00ffff',
          borderRadius: '8px',
          cursor: 'pointer',
          letterSpacing: '2px',
          boxShadow: '0 0 30px #00aaff, inset 0 0 20px rgba(255,255,255,0.1)',
          transition: 'all 0.3s ease'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.boxShadow = '0 0 40px #00ffff, inset 0 0 30px rgba(255,255,255,0.2)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 0 30px #00aaff, inset 0 0 20px rgba(255,255,255,0.1)';
        }}
      >
        START GAME
      </button>
      
      {/* Game info */}
      <div style={{
        position: 'absolute',
        bottom: '40px',
        textAlign: 'center',
        color: '#666',
        fontSize: '14px'
      }}>
        <div style={{ marginBottom: '10px' }}>
          Use WASD or Arrow Keys to control your light cycle
        </div>
        <div>
          Avoid walls and trails • Last cycle standing wins
        </div>
      </div>
      
      {/* Animated grid background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0.1,
        background: `
          linear-gradient(90deg, transparent 98%, #00ffff 100%),
          linear-gradient(0deg, transparent 98%, #00ffff 100%)
        `,
        backgroundSize: '50px 50px',
        zIndex: -1
      }} />
    </div>
  );
}
