import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CYCLE_SPEED, ARENA_SIZE, AI_REACTION_DISTANCE } from '../lib/constants';

interface AIProps {
  cycleId: string;
  initialPosition: THREE.Vector3;
  initialRotation: number;
  color: string;
  allCycles: any[];
  onUpdate: (id: string, position: THREE.Vector3, rotation: number, velocity: THREE.Vector3) => void;
}

export default function AI({ 
  cycleId, 
  initialPosition, 
  initialRotation, 
  color, 
  allCycles, 
  onUpdate 
}: AIProps) {
  const positionRef = useRef(initialPosition.clone());
  const rotationRef = useRef(initialRotation);
  const velocityRef = useRef(new THREE.Vector3());
  const lastDirectionChangeRef = useRef(0);
  const targetRotationRef = useRef(initialRotation);
  
  useEffect(() => {
    console.log(`AI cycle ${cycleId} initialized at`, initialPosition);
  }, [cycleId, initialPosition]);
  
  useFrame((state, delta) => {
    const currentTime = Date.now();
    const aiSpeed = CYCLE_SPEED * 0.7; // AI moves slightly slower
    
    // Basic obstacle avoidance
    const currentDirection = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    
    // Check for obstacles ahead
    const lookAheadDistance = AI_REACTION_DISTANCE;
    const lookAheadPos = positionRef.current.clone().add(
      currentDirection.clone().multiplyScalar(lookAheadDistance)
    );
    
    let shouldTurn = false;
    
    // Check arena boundaries
    if (lookAheadPos.x > ARENA_SIZE / 2 - 2 || 
        lookAheadPos.x < -ARENA_SIZE / 2 + 2 || 
        lookAheadPos.z > ARENA_SIZE / 2 - 2 || 
        lookAheadPos.z < -ARENA_SIZE / 2 + 2) {
      shouldTurn = true;
    }
    
    // Check for trails
    for (const cycle of allCycles) {
      if (cycle.id === cycleId || !cycle.isAlive) continue;
      
      for (const trailPoint of cycle.trail) {
        if (lookAheadPos.distanceTo(trailPoint) < 2) {
          shouldTurn = true;
          break;
        }
      }
      
      if (shouldTurn) break;
    }
    
    // Decision making
    if (shouldTurn && currentTime - lastDirectionChangeRef.current > 500) {
      // Choose turn direction based on available space
      const leftCheck = positionRef.current.clone().add(
        new THREE.Vector3(
          Math.sin(rotationRef.current + Math.PI / 2),
          0,
          Math.cos(rotationRef.current + Math.PI / 2)
        ).multiplyScalar(3)
      );
      
      const rightCheck = positionRef.current.clone().add(
        new THREE.Vector3(
          Math.sin(rotationRef.current - Math.PI / 2),
          0,
          Math.cos(rotationRef.current - Math.PI / 2)
        ).multiplyScalar(3)
      );
      
      // Simple space checking
      const leftSpace = leftCheck.x > -ARENA_SIZE / 2 + 3 && 
                       leftCheck.x < ARENA_SIZE / 2 - 3 && 
                       leftCheck.z > -ARENA_SIZE / 2 + 3 && 
                       leftCheck.z < ARENA_SIZE / 2 - 3;
      
      const rightSpace = rightCheck.x > -ARENA_SIZE / 2 + 3 && 
                        rightCheck.x < ARENA_SIZE / 2 - 3 && 
                        rightCheck.z > -ARENA_SIZE / 2 + 3 && 
                        rightCheck.z < ARENA_SIZE / 2 - 3;
      
      if (leftSpace && rightSpace) {
        // Both directions free, choose randomly
        targetRotationRef.current += (Math.random() > 0.5 ? 1 : -1) * Math.PI / 2;
      } else if (leftSpace) {
        targetRotationRef.current += Math.PI / 2;
      } else if (rightSpace) {
        targetRotationRef.current -= Math.PI / 2;
      } else {
        // No good options, turn around
        targetRotationRef.current += Math.PI;
      }
      
      lastDirectionChangeRef.current = currentTime;
    }
    
    // Smooth rotation towards target
    let rotationDiff = targetRotationRef.current - rotationRef.current;
    while (rotationDiff > Math.PI) rotationDiff -= 2 * Math.PI;
    while (rotationDiff < -Math.PI) rotationDiff += 2 * Math.PI;
    
    rotationRef.current += rotationDiff * delta * 3; // Smooth turning
    
    // Calculate velocity
    const direction = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    velocityRef.current = direction.multiplyScalar(aiSpeed);
    
    // Update position
    positionRef.current.add(velocityRef.current.clone().multiplyScalar(delta));
    
    // Notify parent of update
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current);
  });
  
  // AI cycles are rendered by the main Game component
  return null;
}
