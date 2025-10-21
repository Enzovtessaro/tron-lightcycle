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
  const wheelFrontRef = useRef<THREE.Mesh>(null);
  const wheelBackRef = useRef<THREE.Mesh>(null);
  const [, get] = useKeyboardControls<Controls>();
  
  const positionRef = useRef(initialPosition.clone());
  const rotationRef = useRef(initialRotation);
  const velocityRef = useRef(new THREE.Vector3());
  const speedRef = useRef(0);
  const wheelRotationRef = useRef(0);
  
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
    
    // Rotate wheels based on speed
    const actualSpeed = velocityRef.current.length();
    wheelRotationRef.current += actualSpeed * delta * 0.5;
    if (wheelFrontRef.current) {
      wheelFrontRef.current.rotation.x = wheelRotationRef.current;
    }
    if (wheelBackRef.current) {
      wheelBackRef.current.rotation.x = wheelRotationRef.current;
    }
    
    // Notify parent of update
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current);
  });
  
  return (
    <group ref={groupRef} position={initialPosition}>
      {/* Main body - sleek dark shell */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[1.2, 0.6, 3]} />
        <meshPhongMaterial color="#1a1a1a" shininess={100} />
      </mesh>
      
      {/* Top canopy */}
      <mesh position={[0, 1, -0.3]} castShadow>
        <boxGeometry args={[0.8, 0.4, 1.5]} />
        <meshPhongMaterial color="#0a0a0a" shininess={100} />
      </mesh>
      
      {/* Front cowling */}
      <mesh position={[0, 0.5, 1.8]} castShadow>
        <boxGeometry args={[0.8, 0.5, 0.6]} />
        <meshPhongMaterial color="#1a1a1a" shininess={100} />
      </mesh>
      
      {/* Glowing accent lines - left side */}
      <mesh position={[-0.65, 0.6, 0]}>
        <boxGeometry args={[0.1, 0.15, 2.8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Glowing accent lines - right side */}
      <mesh position={[0.65, 0.6, 0]}>
        <boxGeometry args={[0.1, 0.15, 2.8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Front glowing accent */}
      <mesh position={[0, 0.5, 2]}>
        <boxGeometry args={[0.9, 0.3, 0.15]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Front wheels */}
      <group position={[0, 0.5, 1.2]}>
        {/* Left wheel */}
        <group position={[-0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh ref={wheelFrontRef} castShadow>
            <torusGeometry args={[0.6, 0.15, 8, 16]} />
            <meshPhongMaterial color="#2a2a2a" />
          </mesh>
          {/* Glowing wheel rim */}
          <mesh>
            <torusGeometry args={[0.6, 0.08, 8, 16]} />
            <meshBasicMaterial color={color} />
          </mesh>
          {/* Wheel center */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshPhongMaterial color="#1a1a1a" />
          </mesh>
        </group>
        
        {/* Right wheel */}
        <group position={[0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <torusGeometry args={[0.6, 0.15, 8, 16]} />
            <meshPhongMaterial color="#2a2a2a" />
          </mesh>
          {/* Glowing wheel rim */}
          <mesh>
            <torusGeometry args={[0.6, 0.08, 8, 16]} />
            <meshBasicMaterial color={color} />
          </mesh>
          {/* Wheel center */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshPhongMaterial color="#1a1a1a" />
          </mesh>
        </group>
      </group>
      
      {/* Back wheels */}
      <group position={[0, 0.5, -1.2]}>
        {/* Left wheel */}
        <group position={[-0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh ref={wheelBackRef} castShadow>
            <torusGeometry args={[0.6, 0.15, 8, 16]} />
            <meshPhongMaterial color="#2a2a2a" />
          </mesh>
          {/* Glowing wheel rim */}
          <mesh>
            <torusGeometry args={[0.6, 0.08, 8, 16]} />
            <meshBasicMaterial color={color} />
          </mesh>
          {/* Wheel center */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshPhongMaterial color="#1a1a1a" />
          </mesh>
        </group>
        
        {/* Right wheel */}
        <group position={[0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <torusGeometry args={[0.6, 0.15, 8, 16]} />
            <meshPhongMaterial color="#2a2a2a" />
          </mesh>
          {/* Glowing wheel rim */}
          <mesh>
            <torusGeometry args={[0.6, 0.08, 8, 16]} />
            <meshBasicMaterial color={color} />
          </mesh>
          {/* Wheel center */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshPhongMaterial color="#1a1a1a" />
          </mesh>
        </group>
      </group>
      
      {/* Rear glowing accent */}
      <mesh position={[0, 0.6, -1.8]}>
        <boxGeometry args={[1, 0.2, 0.15]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Front headlight */}
      <mesh position={[0, 0.5, 2.1]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color="white" />
      </mesh>
      
      {/* Glow effect around cycle */}
      <pointLight 
        color={color} 
        intensity={2} 
        distance={8} 
        position={[0, 0.5, 0]} 
      />
      
      {/* Additional glow for wheels */}
      <pointLight 
        color={color} 
        intensity={1} 
        distance={4} 
        position={[0, 0.5, 1.2]} 
      />
      <pointLight 
        color={color} 
        intensity={1} 
        distance={4} 
        position={[0, 0.5, -1.2]} 
      />
      
      {/* Speed particles effect */}
      {isPlayer && speedRef.current > 0.7 && (
        <group>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh 
              key={i} 
              position={[
                (Math.random() - 0.5) * 2, 
                0.3 + Math.random() * 0.4, 
                -2 - Math.random() * 3
              ]}
            >
              <sphereGeometry args={[0.05, 4, 4]} />
              <meshBasicMaterial color={color} opacity={0.6} transparent />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
