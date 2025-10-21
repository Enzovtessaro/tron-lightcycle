import { useMemo } from 'react';
import * as THREE from 'three';

interface ExplosionData {
  position: THREE.Vector3;
  time: number;
  color: string;
}

interface EffectsProps {
  explosions: ExplosionData[];
}

export default function Effects({ explosions }: EffectsProps) {
  const explosionMeshes = useMemo(() => {
    const currentTime = Date.now();
    
    return explosions.map((explosion, index) => {
      const age = currentTime - explosion.time;
      const progress = Math.min(age / 2000, 1); // 2 second duration
      const scale = 0.5 + progress * 3;
      const opacity = Math.max(0, 1 - progress * 2);
      
      return (
        <group key={`explosion-${index}-${explosion.time}`} position={explosion.position}>
          {/* Main explosion sphere */}
          <mesh scale={[scale, scale, scale]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial 
              color={explosion.color}
              transparent
              opacity={opacity * 0.6}
            />
          </mesh>
          
          {/* Particle effects */}
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const particleDistance = progress * 5;
            const x = Math.cos(angle) * particleDistance;
            const z = Math.sin(angle) * particleDistance;
            const y = Math.random() * progress * 2;
            
            return (
              <mesh key={i} position={[x, y, z]}>
                <boxGeometry args={[0.1, 0.1, 0.1]} />
                <meshBasicMaterial 
                  color={explosion.color}
                  transparent
                  opacity={opacity}
                />
              </mesh>
            );
          })}
          
          {/* Inner glow */}
          <pointLight
            color={explosion.color}
            intensity={opacity * 2}
            distance={scale * 2}
          />
        </group>
      );
    });
  }, [explosions]);
  
  return <>{explosionMeshes}</>;
}
