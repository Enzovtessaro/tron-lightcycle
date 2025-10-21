import { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import LightCycle from './LightCycle';
import Trail from './Trail';
import Arena from './Arena';
import AI from './AI';
import Effects from './Effects';
import { useGameStore } from '../lib/stores/useGameStore';
import { useAudio } from '../lib/stores/useAudio';
import { ARENA_SIZE, CYCLE_COLORS, AI_COUNT } from '../lib/constants';
import { checkCollision, getRandomSpawnPosition } from '../lib/gameUtils';

interface CycleData {
  id: string;
  position: THREE.Vector3;
  rotation: number;
  trail: THREE.Vector3[];
  color: string;
  isAlive: boolean;
  isAI: boolean;
  velocity: THREE.Vector3;
}

export default function Game() {
  const { phase, end } = useGameStore();
  const { playHit } = useAudio();
  
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [explosions, setExplosions] = useState<{ position: THREE.Vector3; time: number; color: string }[]>([]);
  
  // Initialize game
  useEffect(() => {
    if (phase === 'playing') {
      console.log('Initializing game...');
      setExplosions([]);
      
      // Initialize player cycle
      const playerSpawn = getRandomSpawnPosition();
      const newCycles: CycleData[] = [{
        id: 'player',
        position: new THREE.Vector3(playerSpawn.x, 0.5, playerSpawn.z),
        rotation: Math.random() * Math.PI * 2,
        trail: [],
        color: CYCLE_COLORS.player,
        isAlive: true,
        isAI: false,
        velocity: new THREE.Vector3()
      }];
      
      // Initialize AI cycles
      for (let i = 0; i < AI_COUNT; i++) {
        const aiSpawn = getRandomSpawnPosition();
        newCycles.push({
          id: `ai-${i}`,
          position: new THREE.Vector3(aiSpawn.x, 0.5, aiSpawn.z),
          rotation: Math.random() * Math.PI * 2,
          trail: [],
          color: CYCLE_COLORS.ai[i % CYCLE_COLORS.ai.length],
          isAlive: true,
          isAI: true,
          velocity: new THREE.Vector3()
        });
      }
      
      setCycles(newCycles);
      console.log('Game initialized with', newCycles.length, 'cycles');
    } else {
      setCycles([]);
    }
  }, [phase]);
  
  // Game loop
  useFrame((state, delta) => {
    if (phase !== 'playing') return;
    
    const aliveCycles = cycles.filter(cycle => cycle.isAlive);
    
    // Check win condition
    if (aliveCycles.length <= 1 && cycles.length > 0) {
      const winner = aliveCycles[0];
      console.log('Game ended, winner:', winner?.id || 'none');
      end();
      return;
    }
    
    // Update explosions
    setExplosions(prev => prev.filter(explosion => 
      Date.now() - explosion.time < 2000
    ));
    
    // Update camera to follow player
    const playerCycle = cycles.find(c => c.id === 'player');
    if (playerCycle && playerCycle.isAlive) {
      const targetPosition = new THREE.Vector3(
        playerCycle.position.x - Math.sin(playerCycle.rotation) * 5,
        4,
        playerCycle.position.z - Math.cos(playerCycle.rotation) * 5
      );
      
      state.camera.position.lerp(targetPosition, delta * 2);
      state.camera.lookAt(playerCycle.position.x, 2, playerCycle.position.z);
    }
  });
  
  const handleCycleUpdate = (cycleId: string, position: THREE.Vector3, rotation: number, velocity: THREE.Vector3, isBoosting: boolean) => {
    setCycles(prevCycles => {
      const newCycles = [...prevCycles];
      const cycle = newCycles.find(c => c.id === cycleId);
      if (!cycle || !cycle.isAlive) return prevCycles;
      
      cycle.position.copy(position);
      cycle.rotation = rotation;
      cycle.velocity.copy(velocity);
      
      // Add to trail only when boosting (Space key pressed) - trail persists forever
      if (isBoosting) {
        const lastTrailPoint = cycle.trail[cycle.trail.length - 1];
        // Add points continuously for Tron-style light wall effect
        // Extremely small distance threshold (0.005) ensures solid, continuous trail
        if (!lastTrailPoint || cycle.position.distanceTo(lastTrailPoint) > 0.005) {
          cycle.trail.push(cycle.position.clone());
          if (cycle.id === 'player' && cycle.trail.length % 20 === 0) {
            console.log('Player trail length:', cycle.trail.length, 'Boosting: creating continuous light wall');
          }
        }
      }
      
      // Check collisions
      const collisionResult = checkCollision(position, newCycles, cycleId);
      if (collisionResult.collision) {
        console.log('Collision detected for cycle:', cycleId, 'type:', collisionResult.type);
        cycle.isAlive = false;
        
        // Add explosion effect for this cycle
        setExplosions(prev => [...prev, {
          position: position.clone(),
          time: Date.now(),
          color: cycle.color
        }]);
        
        // If cycle-to-cycle collision, kill the other cycle too
        if (collisionResult.type === 'cycle' && collisionResult.otherId) {
          const otherCycle = newCycles.find(c => c.id === collisionResult.otherId);
          if (otherCycle && otherCycle.isAlive) {
            console.log('Both cycles die:', cycleId, 'and', collisionResult.otherId);
            otherCycle.isAlive = false;
            
            // Add explosion effect for other cycle
            setExplosions(prev => [...prev, {
              position: otherCycle.position.clone(),
              time: Date.now(),
              color: otherCycle.color
            }]);
          }
        }
        
        playHit();
      }
      
      return newCycles;
    });
  };
  
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[10, 20, 5]}
        intensity={0.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      
      {/* Arena */}
      <Arena />
      
      {/* Render cycles */}
      {cycles.map(cycle => (
        <group key={cycle.id}>
          {cycle.isAlive && (
            <LightCycle
              cycleId={cycle.id}
              color={cycle.color}
              isPlayer={!cycle.isAI}
              onUpdate={handleCycleUpdate}
              initialPosition={cycle.position}
              initialRotation={cycle.rotation}
            />
          )}
          
          {/* Render trail */}
          {cycle.trail.length > 1 && (
            <Trail points={cycle.trail} color={cycle.color} />
          )}
        </group>
      ))}
      
      {/* Render AI cycles */}
      {cycles.filter(c => c.isAI && c.isAlive).map(cycle => (
        <AI
          key={cycle.id}
          cycleId={cycle.id}
          initialPosition={cycle.position}
          initialRotation={cycle.rotation}
          color={cycle.color}
          allCycles={cycles}
          onUpdate={handleCycleUpdate}
        />
      ))}
      
      {/* Effects */}
      <Effects explosions={explosions} />
    </>
  );
}
