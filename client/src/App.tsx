import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import Game from "./components/Game";
import Menu from "./components/Menu";
import GameUI from "./components/GameUI";
import { useGameStore } from "./lib/stores/useGameStore";
import { useAudio } from "./lib/stores/useAudio";

// Define control keys for the light cycle
export enum Controls {
  forward = 'forward',
  backward = 'backward', 
  left = 'left',
  right = 'right',
  boost = 'boost'
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.boost, keys: ["Space"] },
];

function App() {
  const { phase } = useGameStore();
  const { isMuted, toggleMute } = useAudio();
  const [showCanvas, setShowCanvas] = useState(false);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  // Initialize audio
  useEffect(() => {
    const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio.getState();
    
    const bgMusic = new Audio('/sounds/background.mp3');
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    setBackgroundMusic(bgMusic);
    
    const hit = new Audio('/sounds/hit.mp3');
    setHitSound(hit);
    
    const success = new Audio('/sounds/success.mp3');
    setSuccessSound(success);
  }, []);

  // Handle mute toggle and prevent space bar default behavior
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'M' || e.key === 'm') {
        toggleMute();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent space bar from scrolling the page
      if (e.code === 'Space' && phase === 'playing') {
        e.preventDefault();
        console.log('Space key pressed - preventing default scroll');
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleMute, phase]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <KeyboardControls map={controls}>
          {phase === 'ready' && <Menu />}
          
          {(phase === 'playing' || phase === 'ended') && (
            <>
              <Canvas
                shadows
                camera={{
                  position: [0, 20, 25],
                  fov: 75,
                  near: 0.1,
                  far: 1000
                }}
                gl={{
                  antialias: true,
                  powerPreference: "high-performance"
                }}
                onCreated={({ camera }) => {
                  camera.lookAt(0, 0, 0);
                }}
              >
                <color attach="background" args={["#000411"]} />
                
                <Suspense fallback={null}>
                  <Game />
                </Suspense>
              </Canvas>
              <GameUI />
            </>
          )}
          
          {/* Mute indicator */}
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            color: 'white',
            fontSize: '12px',
            zIndex: 1000
          }}>
            Press M to {isMuted ? 'unmute' : 'mute'} | {isMuted ? '🔇' : '🔊'}
          </div>
        </KeyboardControls>
      )}
    </div>
  );
}

export default App;
