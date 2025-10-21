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
  const groupRef = useRef<THREE.Group>(null);
  const wheelFrontRef = useRef<THREE.Group>(null);
  const wheelBackRef = useRef<THREE.Group>(null);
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
      moveSpeed *= 0.8;
    }
    
    const direction = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    velocityRef.current = direction.multiplyScalar(moveSpeed);
    
    positionRef.current.add(velocityRef.current.clone().multiplyScalar(delta));
    
    groupRef.current.position.copy(positionRef.current);
    groupRef.current.rotation.y = rotationRef.current;
    
    if (isPlayer) {
      const controls = get();
      let bankAngle = 0;
      if (controls.left) bankAngle = 0.2;
      if (controls.right) bankAngle = -0.2;
      groupRef.current.rotation.z = bankAngle;
    }
    
    const actualSpeed = velocityRef.current.length();
    wheelRotationRef.current += actualSpeed * delta * 0.8;
    if (wheelFrontRef.current) {
      wheelFrontRef.current.rotation.x = wheelRotationRef.current;
    }
    if (wheelBackRef.current) {
      wheelBackRef.current.rotation.x = wheelRotationRef.current;
    }
    
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current);
  });
  
  return (
    <group ref={groupRef} position={initialPosition}>
      {/* Front Wheel */}
      <group position={[0, 0.8, 1.5]} ref={wheelFrontRef}>
        {/* Outer rim with glow */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.9, 0.12, 16, 32]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* Wheel spokes/inner structure */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.65, 0.65, 0.15, 32]} />
          <meshPhongMaterial color="#0a0a0a" transparent opacity={0.6} />
        </mesh>
        {/* Hub */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 0.25, 16]} />
          <meshPhongMaterial color="#1a1a1a" />
        </mesh>
      </group>
      
      {/* Rear Wheel */}
      <group position={[0, 0.8, -1.5]} ref={wheelBackRef}>
        {/* Outer rim with glow */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.9, 0.12, 16, 32]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* Wheel spokes/inner structure */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.65, 0.65, 0.15, 32]} />
          <meshPhongMaterial color="#0a0a0a" transparent opacity={0.6} />
        </mesh>
        {/* Hub */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 0.25, 16]} />
          <meshPhongMaterial color="#1a1a1a" />
        </mesh>
      </group>
      
      {/* Main body - lower chassis */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.8, 0.3, 3.5]} />
        <meshPhongMaterial color="#0a0a0a" shininess={80} />
      </mesh>
      
      {/* Body sides with curves */}
      <mesh position={[-0.5, 0.8, 0]} castShadow>
        <boxGeometry args={[0.15, 0.5, 3.2]} />
        <meshPhongMaterial color="#1a1a1a" shininess={80} />
      </mesh>
      <mesh position={[0.5, 0.8, 0]} castShadow>
        <boxGeometry args={[0.15, 0.5, 3.2]} />
        <meshPhongMaterial color="#1a1a1a" shininess={80} />
      </mesh>
      
      {/* Glowing side accents - left */}
      <mesh position={[-0.58, 0.8, 0.3]}>
        <boxGeometry args={[0.08, 0.2, 2.5]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Glowing side accents - right */}
      <mesh position={[0.58, 0.8, 0.3]}>
        <boxGeometry args={[0.08, 0.2, 2.5]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Canopy/seat area */}
      <mesh position={[0, 1.2, -0.3]} castShadow>
        <boxGeometry args={[0.7, 0.6, 1.5]} />
        <meshPhongMaterial color="#0a0a0a" shininess={100} />
      </mesh>
      
      {/* Front cowl - top */}
      <mesh position={[0, 1.0, 1.0]} castShadow>
        <boxGeometry args={[0.6, 0.4, 1.2]} />
        <meshPhongMaterial color="#1a1a1a" shininess={80} />
      </mesh>
      
      {/* Front nose */}
      <mesh position={[0, 0.7, 1.9]} castShadow>
        <boxGeometry args={[0.5, 0.4, 0.4]} />
        <meshPhongMaterial color="#0a0a0a" shininess={100} />
      </mesh>
      
      {/* Front V-shaped accent */}
      <group position={[0, 0.7, 2.0]}>
        <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 6]}>
          <boxGeometry args={[0.35, 0.15, 0.1]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[0.15, 0, 0]} rotation={[0, 0, -Math.PI / 6]}>
          <boxGeometry args={[0.35, 0.15, 0.1]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
      
      {/* Rear section */}
      <mesh position={[0, 0.9, -1.8]} castShadow>
        <boxGeometry args={[0.6, 0.5, 0.6]} />
        <meshPhongMaterial color="#1a1a1a" shininess={80} />
      </mesh>
      
      {/* Rear glowing accent */}
      <mesh position={[0, 0.9, -2.0]}>
        <boxGeometry args={[0.7, 0.25, 0.1]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Side panels with angular design */}
      <mesh position={[-0.45, 1.1, 0.8]} rotation={[0, 0, -0.2]} castShadow>
        <boxGeometry args={[0.1, 0.4, 1.8]} />
        <meshPhongMaterial color="#0a0a0a" shininess={100} />
      </mesh>
      <mesh position={[0.45, 1.1, 0.8]} rotation={[0, 0, 0.2]} castShadow>
        <boxGeometry args={[0.1, 0.4, 1.8]} />
        <meshPhongMaterial color="#0a0a0a" shininess={100} />
      </mesh>
      
      {/* Headlight */}
      <mesh position={[0, 0.7, 2.1]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial color="white" />
      </mesh>
      <pointLight color="white" intensity={1} distance={5} position={[0, 0.7, 2.5]} />
      
      {/* Main body glow */}
      <pointLight color={color} intensity={2.5} distance={8} position={[0, 0.8, 0]} />
      
      {/* Wheel glows */}
      <pointLight color={color} intensity={1.5} distance={4} position={[0, 0.8, 1.5]} />
      <pointLight color={color} intensity={1.5} distance={4} position={[0, 0.8, -1.5]} />
      
      {/* Speed trail particles */}
      {isPlayer && speedRef.current > 0.7 && (
        <group>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh 
              key={i} 
              position={[
                (Math.random() - 0.5) * 1.5, 
                0.5 + Math.random() * 0.6, 
                -2.5 - Math.random() * 3
              ]}
            >
              <sphereGeometry args={[0.06, 6, 6]} />
              <meshBasicMaterial color={color} opacity={0.7} transparent />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
