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
  onUpdate: (id: string, position: THREE.Vector3, rotation: number, velocity: THREE.Vector3, isBoosting: boolean) => void;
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
    const aiSpeed = CYCLE_SPEED * 0.6; // AI moves slower for better control
    
    // Basic obstacle avoidance
    const currentDirection = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    
    // Check for obstacles ahead with multiple distances
    const lookAheadDistance = AI_REACTION_DISTANCE;
    let shouldTurn = false;
    let dangerLevel = 0;
    
    // Check several points ahead
    for (let checkDist = 2; checkDist <= lookAheadDistance; checkDist += 1) {
      const lookAheadPos = positionRef.current.clone().add(
        currentDirection.clone().multiplyScalar(checkDist)
      );
      
      // Check arena boundaries with more margin
      const boundaryMargin = 5;
      if (lookAheadPos.x > ARENA_SIZE / 2 - boundaryMargin || 
          lookAheadPos.x < -ARENA_SIZE / 2 + boundaryMargin || 
          lookAheadPos.z > ARENA_SIZE / 2 - boundaryMargin || 
          lookAheadPos.z < -ARENA_SIZE / 2 + boundaryMargin) {
        shouldTurn = true;
        dangerLevel = Math.max(dangerLevel, 3);
        break;
      }
      
      // Check for trails with distance-based urgency
      for (const cycle of allCycles) {
        if (cycle.id === cycleId || !cycle.isAlive) continue;
        
        // Check proximity to other cycles
        if (lookAheadPos.distanceTo(cycle.position) < 3) {
          shouldTurn = true;
          dangerLevel = Math.max(dangerLevel, 2);
        }
        
        for (const trailPoint of cycle.trail) {
          const distToTrail = lookAheadPos.distanceTo(trailPoint);
          if (distToTrail < 3) {
            shouldTurn = true;
            dangerLevel = Math.max(dangerLevel, 2);
            break;
          }
        }
        
        if (shouldTurn && dangerLevel >= 2) break;
      }
      
      if (shouldTurn) break;
    }
    
    // Check own trail to avoid self-collision
    const myCycle = allCycles.find(c => c.id === cycleId);
    if (myCycle && myCycle.trail.length > 10) {
      const lookAheadPos = positionRef.current.clone().add(
        currentDirection.clone().multiplyScalar(4)
      );
      
      // Only check recent trail points (avoid old ones)
      for (let i = Math.max(0, myCycle.trail.length - 20); i < myCycle.trail.length - 3; i++) {
        if (lookAheadPos.distanceTo(myCycle.trail[i]) < 3) {
          shouldTurn = true;
          dangerLevel = Math.max(dangerLevel, 2);
          break;
        }
      }
    }
    
    // Decision making - turn more decisively
    if (shouldTurn && currentTime - lastDirectionChangeRef.current > 300) {
      // Evaluate both left and right turns
      const turnOptions = [
        { angle: Math.PI / 2, name: 'left' },
        { angle: -Math.PI / 2, name: 'right' }
      ];
      
      let bestTurn = turnOptions[0];
      let bestScore = -Infinity;
      
      for (const turn of turnOptions) {
        const testRotation = rotationRef.current + turn.angle;
        const testDir = new THREE.Vector3(
          Math.sin(testRotation),
          0,
          Math.cos(testRotation)
        );
        
        let score = 100;
        
        // Check safety in this direction
        for (let dist = 2; dist <= 8; dist += 2) {
          const testPos = positionRef.current.clone().add(testDir.clone().multiplyScalar(dist));
          
          // Penalty for being near boundaries
          const distFromEdgeX = Math.min(
            ARENA_SIZE / 2 - Math.abs(testPos.x),
            ARENA_SIZE / 2
          );
          const distFromEdgeZ = Math.min(
            ARENA_SIZE / 2 - Math.abs(testPos.z),
            ARENA_SIZE / 2
          );
          score += Math.min(distFromEdgeX, distFromEdgeZ) * 2;
          
          // Penalty for being near trails
          for (const cycle of allCycles) {
            if (cycle.id === cycleId) continue;
            
            for (const trailPoint of cycle.trail) {
              const distToTrail = testPos.distanceTo(trailPoint);
              if (distToTrail < 5) {
                score -= (5 - distToTrail) * 20;
              }
            }
          }
        }
        
        if (score > bestScore) {
          bestScore = score;
          bestTurn = turn;
        }
      }
      
      // Execute the best turn
      targetRotationRef.current = rotationRef.current + bestTurn.angle;
      lastDirectionChangeRef.current = currentTime;
    }
    
    // Smooth rotation towards target with faster turning when in danger
    let rotationDiff = targetRotationRef.current - rotationRef.current;
    while (rotationDiff > Math.PI) rotationDiff -= 2 * Math.PI;
    while (rotationDiff < -Math.PI) rotationDiff += 2 * Math.PI;
    
    const turnSpeed = dangerLevel > 0 ? 5 : 3; // Turn faster when in danger
    rotationRef.current += rotationDiff * delta * turnSpeed;
    
    // Calculate velocity
    const direction = new THREE.Vector3(
      Math.sin(rotationRef.current),
      0,
      Math.cos(rotationRef.current)
    );
    velocityRef.current = direction.multiplyScalar(aiSpeed);
    
    // Update position
    positionRef.current.add(velocityRef.current.clone().multiplyScalar(delta));
    
    // Notify parent of update (AI doesn't boost, so always false)
    onUpdate(cycleId, positionRef.current, rotationRef.current, velocityRef.current, false);
  });
  
  // AI cycles are rendered by the main Game component
  return null;
}
