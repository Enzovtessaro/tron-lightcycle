import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { ARENA_SIZE } from '../lib/constants';

export default function Arena() {
  const floorTexture = useTexture('/textures/asphalt.png');
  
  // Configure texture
  floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
  floorTexture.repeat.set(8, 8);
  
  return (
    <group>
      {/* Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ARENA_SIZE, ARENA_SIZE]} />
        <meshPhongMaterial 
          map={floorTexture}
          emissive="#001122"
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Arena walls */}
      {/* North wall */}
      <mesh position={[0, 2, -ARENA_SIZE / 2]}>
        <boxGeometry args={[ARENA_SIZE, 4, 0.5]} />
        <meshPhongMaterial 
          color="#00ffff" 
          emissive="#00ffff" 
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* South wall */}
      <mesh position={[0, 2, ARENA_SIZE / 2]}>
        <boxGeometry args={[ARENA_SIZE, 4, 0.5]} />
        <meshPhongMaterial 
          color="#00ffff" 
          emissive="#00ffff" 
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* East wall */}
      <mesh position={[ARENA_SIZE / 2, 2, 0]}>
        <boxGeometry args={[0.5, 4, ARENA_SIZE]} />
        <meshPhongMaterial 
          color="#00ffff" 
          emissive="#00ffff" 
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* West wall */}
      <mesh position={[-ARENA_SIZE / 2, 2, 0]}>
        <boxGeometry args={[0.5, 4, ARENA_SIZE]} />
        <meshPhongMaterial 
          color="#00ffff" 
          emissive="#00ffff" 
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* Ambient neon grid effect */}
      <group>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={`grid-${i}`}>
            {/* Horizontal lines */}
            <mesh position={[0, 0.01, (i - 4.5) * ARENA_SIZE / 10]}>
              <boxGeometry args={[ARENA_SIZE * 0.9, 0.02, 0.1]} />
              <meshBasicMaterial 
                color="#004466" 
                transparent 
                opacity={0.3}
              />
            </mesh>
            
            {/* Vertical lines */}
            <mesh position={[(i - 4.5) * ARENA_SIZE / 10, 0.01, 0]}>
              <boxGeometry args={[0.1, 0.02, ARENA_SIZE * 0.9]} />
              <meshBasicMaterial 
                color="#004466" 
                transparent 
                opacity={0.3}
              />
            </mesh>
          </group>
        ))}
      </group>
      
      {/* Corner glow effects */}
      {[
        [-ARENA_SIZE / 2 + 2, -ARENA_SIZE / 2 + 2],
        [ARENA_SIZE / 2 - 2, -ARENA_SIZE / 2 + 2],
        [ARENA_SIZE / 2 - 2, ARENA_SIZE / 2 - 2],
        [-ARENA_SIZE / 2 + 2, ARENA_SIZE / 2 - 2]
      ].map(([x, z], i) => (
        <pointLight
          key={`corner-light-${i}`}
          position={[x, 1, z]}
          color="#00aaff"
          intensity={0.3}
          distance={10}
        />
      ))}
    </group>
  );
}
