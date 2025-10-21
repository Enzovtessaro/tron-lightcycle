import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Controls } from '../App';
import { CYCLE_SPEED, CYCLE_TURN_SPEED, BOOST_MULTIPLIER } from '../lib/constants';

interface LightCycleProps {
  cycleId: string;
  color: string;
  isPlayer: boolean;
  onUpdate: (id: string, position: THREE.Vector3, rotation: number, velocity: THREE.Vector3, isBoosting: boolean) => void;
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
  const modelRef = useRef<THREE.Group>(null);
  const wheelMeshesRef = useRef<THREE.Object3D[]>([]);
  const [, get] = useKeyboardControls<Controls>();
  
  const positionRef = useRef(initialPosition.clone());
  const rotationRef = useRef(initialRotation);
  const velocityRef = useRef(new THREE.Vector3());
  const speedRef = useRef(0);
  const wheelRotationRef = useRef(0);
  
  // Load GLB model
  const { scene } = useGLTF('/models/lightcycle.glb');
  
  // Clone and customize the model with color
  const customizedModel = useMemo(() => {
    const clonedScene = scene.clone();
    
    // Traverse the model and apply color customization
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Enable shadows
        child.castShadow = true;
        child.receiveShadow = true;
        
        if (child.material) {
          // Clone material to avoid modifying the original
          const material = child.material.clone();
          
          // Apply emissive color to glowing parts
          if (material instanceof THREE.MeshStandardMaterial || 
              material instanceof THREE.MeshPhongMaterial ||
              material instanceof THREE.MeshBasicMaterial) {
            
            // Set emissive color for neon glow effect
            if ('emissive' in material) {
              material.emissive = new THREE.Color(color);
              material.emissiveIntensity = 0.8;
            }
            
            // Enhance metallic/roughness for better visuals
            if ('metalness' in material) {
              material.metalness = 0.9;
              material.roughness = 0.2;
            }
          }
          
          child.material = material;
        }
      }
    });
    
    return clonedScene;
  }, [scene, color]);
  
  // Pre-calculate random positions for speed trail particles
  const trailParticlePositions = useMemo(() => {
    return Array.from({ length: 10 }, () => ({
      x: (Math.random() - 0.5) * 1.5,
      y: 0.5 + Math.random() * 0.6,
      z: -2.5 - Math.random() * 3
    }));
  }, []);
  
  useEffect(() => {
    console.log(`Light cycle ${cycleId} initialized at`, initialPosition);
    
    // Cache wheel meshes for performance optimization
    if (modelRef.current && wheelMeshesRef.current.length === 0) {
      modelRef.current.traverse((child) => {
        if (child.name.toLowerCase().includes('wheel') || 
            child.name.toLowerCase().includes('tire') ||
            child.name.toLowerCase().includes('rim')) {
          wheelMeshesRef.current.push(child);
        }
      });
    }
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
    
    // Animate wheels based on movement speed
    const actualSpeed = velocityRef.current.length();
    wheelRotationRef.current += actualSpeed * delta * 0.8;
    
    // Rotate cached wheel meshes for better performance (Z axis for forward rolling)
    wheelMeshesRef.current.forEach((wheel) => {
      wheel.rotation.z = wheelRotationRef.current;
    });
    
    // Check if boosting for trail creation
    const controls = isPlayer ? get() : null;
    const isBoosting = isPlayer ? (controls?.boost || false) : false;
    
    // Debug logging for boost state every 60 frames (~1 second)
    if (isPlayer && state.frameloop === 'always') {
      const frameCount = Math.floor(state.clock.elapsedTime * 60);
      if (frameCount % 60 === 0) {
        console.log('Boost state:', isBoosting, '| Controls:', controls);
      }
    }
    
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current, isBoosting);
  });
  
  return (
    <group ref={groupRef} position={initialPosition}>
      {/* 3D Model */}
      <primitive 
        ref={modelRef}
        object={customizedModel} 
        scale={[0.5, 0.5, 0.5]} 
        rotation={[0, Math.PI / 2, 0]}
        position={[0, 0, 0]}
      />
      
      {/* Main body glow */}
      <pointLight color={color} intensity={2.5} distance={8} position={[0, 0.8, 0]} />
      
      {/* Front and rear lights */}
      <pointLight color={color} intensity={1.5} distance={4} position={[0, 0.8, 1.5]} />
      <pointLight color={color} intensity={1.5} distance={4} position={[0, 0.8, -1.5]} />
      
      {/* Headlight */}
      <pointLight color="white" intensity={1} distance={5} position={[0, 0.7, 2.5]} />
      
      {/* Speed trail particles */}
      {isPlayer && speedRef.current > 0.7 && (
        <group>
          {trailParticlePositions.map((pos, i) => (
            <mesh 
              key={i} 
              position={[pos.x, pos.y, pos.z]}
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

// Preload the model
useGLTF.preload('/models/lightcycle.glb');
