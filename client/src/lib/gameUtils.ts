import * as THREE from 'three';
import { ARENA_SIZE, TRAIL_WIDTH, COLLISION_DISTANCE } from './constants';

export interface CycleData {
  id: string;
  position: THREE.Vector3;
  rotation: number;
  trail: THREE.Vector3[];
  color: string;
  isAlive: boolean;
  isAI: boolean;
  velocity: THREE.Vector3;
}

export function checkCollision(
  position: THREE.Vector3, 
  allCycles: CycleData[], 
  currentCycleId: string
): { collision: boolean; type: 'trail' | 'cycle' | null; otherId?: string } {
  // Check cycle-to-cycle collisions (both cycles die)
  for (const cycle of allCycles) {
    if (cycle.id === currentCycleId || !cycle.isAlive) continue;
    
    const distance = position.distanceTo(cycle.position);
    if (distance < COLLISION_DISTANCE * 1.5) {
      console.log('Cycle-to-cycle collision:', currentCycleId, 'and', cycle.id);
      return { collision: true, type: 'cycle', otherId: cycle.id };
    }
  }
  
  // Check trail collisions (only the one who hits dies)
  for (const cycle of allCycles) {
    if (cycle.id === currentCycleId || cycle.trail.length < 2) continue;
    
    // Check collision with each trail segment
    for (let i = 0; i < cycle.trail.length - 1; i++) {
      const segmentStart = cycle.trail[i];
      const segmentEnd = cycle.trail[i + 1];
      
      // Calculate distance from point to line segment
      const distance = distancePointToLineSegment(position, segmentStart, segmentEnd);
      
      if (distance < COLLISION_DISTANCE) {
        console.log('Trail collision detected for:', currentCycleId, 'with cycle:', cycle.id);
        return { collision: true, type: 'trail', otherId: cycle.id };
      }
    }
  }
  
  return { collision: false, type: null };
}

function distancePointToLineSegment(
  point: THREE.Vector3, 
  lineStart: THREE.Vector3, 
  lineEnd: THREE.Vector3
): number {
  const line = new THREE.Vector3().subVectors(lineEnd, lineStart);
  const pointToStart = new THREE.Vector3().subVectors(point, lineStart);
  
  const lineLength = line.length();
  if (lineLength === 0) return point.distanceTo(lineStart);
  
  const projection = pointToStart.dot(line) / (lineLength * lineLength);
  const clampedProjection = Math.max(0, Math.min(1, projection));
  
  const closestPoint = new THREE.Vector3()
    .addVectors(lineStart, line.multiplyScalar(clampedProjection));
  
  return point.distanceTo(closestPoint);
}

export function getRandomSpawnPosition(): { x: number; z: number } {
  // Spawn in a safer zone - more centered in the arena
  const safeZone = ARENA_SIZE * 0.5; // Use only 50% of arena for spawning
  return {
    x: (Math.random() - 0.5) * safeZone,
    z: (Math.random() - 0.5) * safeZone
  };
}

export function calculatePathfinding(
  currentPosition: THREE.Vector3,
  currentRotation: number,
  allCycles: CycleData[],
  cycleId: string
): number {
  // Simple AI pathfinding - find direction with most open space
  const directions = [
    currentRotation, // straight
    currentRotation + Math.PI / 2, // left
    currentRotation - Math.PI / 2, // right
    currentRotation + Math.PI // back
  ];
  
  let bestDirection = currentRotation;
  let bestScore = -Infinity;
  
  for (const direction of directions) {
    let score = 0;
    
    // Check multiple distances ahead
    for (let distance = 2; distance <= 10; distance += 2) {
      const testPosition = new THREE.Vector3(
        currentPosition.x + Math.sin(direction) * distance,
        currentPosition.y,
        currentPosition.z + Math.cos(direction) * distance
      );
      
      // Penalty for being near arena boundaries
      const boundaryDist = Math.min(
        ARENA_SIZE / 2 - Math.abs(testPosition.x),
        ARENA_SIZE / 2 - Math.abs(testPosition.z)
      );
      score += boundaryDist;
      
      // Penalty for being near trails
      for (const cycle of allCycles) {
        if (cycle.id === cycleId) continue;
        
        for (const trailPoint of cycle.trail) {
          const trailDistance = testPosition.distanceTo(trailPoint);
          if (trailDistance < 5) {
            score -= (5 - trailDistance) * 10;
          }
        }
      }
    }
    
    if (score > bestScore) {
      bestScore = score;
      bestDirection = direction;
    }
  }
  
  return bestDirection;
}
