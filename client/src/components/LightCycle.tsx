import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { Controls } from '../App';
import { CYCLE_SPEED, CYCLE_TURN_SPEED, BOOST_MULTIPLIER } from '../lib/constants';

interface LightCycleProps {
  cycleId: string;
  color: string;
  isPlayer: boolean;
  onUpdate: (id: string, position: THREE.Vector3, rotation: number, velocity: THREE.Vector3) => void;
  initialPosition: THREE.Vector3;
  initialRotation: number;
}

export default function LightCycle({ 
  cycleId, 
  color, 
  isPlayer, 
  onUpdate, 
  initialPosition, 
  initialRotation 
}: LightCycleProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [, get] = useKeyboardControls<Controls>();
  
  const positionRef = useRef(initialPosition.clone());
  const rotationRef = useRef(initialRotation);
  const velocityRef = useRef(new THREE.Vector3());
  const speedRef = useRef(0);
  
  useEffect(() => {
    console.log(`Light cycle ${cycleId} initialized at`, initialPosition);
  }, [cycleId, initialPosition]);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    let moveSpeed = CYCLE_SPEED;
    let turnSpeed = CYCLE_TURN_SPEED;
    
    if (isPlayer) {
      const controls = get();
      
      // Handle player input
      if (controls.forward) {
        speedRef.current = Math.min(speedRef.current + delta * 3, 1);
      } else if (controls.backward) {
        speedRef.current = Math.max(speedRef.current - delta * 3, -0.5);
      } else {
        speedRef.current = Math.max(speedRef.current * 0.95, 0.3);
      }
      
      if (controls.left) {
        rotationRef.current += turnSpeed * delta;
      }
      if (controls.right) {
        rotationRef.current -= turnSpeed * delta;
      }
      
      if (controls.boost) {
        moveSpeed *= BOOST_MULTIPLIER;
      }
      
      moveSpeed *= speedRef.current;
    } else {
      // AI cycles have constant speed
      moveSpeed *= 0.8;
    }
    
    // Calculate velocity
    const direction = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    velocityRef.current = direction.multiplyScalar(moveSpeed);
    
    // Update position
    positionRef.current.add(velocityRef.current.clone().multiplyScalar(delta));
    
    // Update visual representation
    groupRef.current.position.copy(positionRef.current);
    groupRef.current.rotation.y = rotationRef.current;
    
    // Add banking effect for turns
    if (isPlayer) {
      const controls = get();
      let bankAngle = 0;
      if (controls.left) bankAngle = 0.3;
      if (controls.right) bankAngle = -0.3;
      groupRef.current.rotation.z = bankAngle;
    }
    
    // Notify parent of update
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current);
  });
  
  return (
    <group ref={groupRef} position={initialPosition}>
      {/* Cycle body */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.4, 1.2]} />
        <meshPhongMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      
      {/* Cycle front light */}
      <mesh position={[0, 0.1, 0.7]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="white" />
      </mesh>
      
      {/* Glow effect */}
      <pointLight 
        color={color} 
        intensity={0.5} 
        distance={5} 
        position={[0, 0.5, 0]} 
      />
      
      {/* Speed particles effect */}
      {isPlayer && speedRef.current > 0.7 && (
        <group>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh 
              key={i} 
              position={[
                (Math.random() - 0.5) * 2, 
                0.2 + Math.random() * 0.3, 
                -1.5 - Math.random() * 2
              ]}
            >
              <sphereGeometry args={[0.02, 4, 4]} />
              <meshBasicMaterial color={color} opacity={0.6} transparent />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
