import { useMemo } from 'react';
import * as THREE from 'three';
import { TRAIL_HEIGHT, TRAIL_WIDTH } from '../lib/constants';

interface TrailProps {
  points: THREE.Vector3[];
  color: string;
}

export default function Trail({ points, color }: TrailProps) {
  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const indices: number[] = [];
    
    // Create trail segments
    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      
      // Calculate direction and perpendicular for width
      const direction = new THREE.Vector3().subVectors(next, current).normalize();
      const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).multiplyScalar(TRAIL_WIDTH / 2);
      
      // Bottom vertices
      const bottomLeft = new THREE.Vector3().addVectors(current, perpendicular);
      const bottomRight = new THREE.Vector3().subVectors(current, perpendicular);
      const bottomLeftNext = new THREE.Vector3().addVectors(next, perpendicular);
      const bottomRightNext = new THREE.Vector3().subVectors(next, perpendicular);
      
      // Top vertices
      const topLeft = bottomLeft.clone();
      topLeft.y += TRAIL_HEIGHT;
      const topRight = bottomRight.clone();
      topRight.y += TRAIL_HEIGHT;
      const topLeftNext = bottomLeftNext.clone();
      topLeftNext.y += TRAIL_HEIGHT;
      const topRightNext = bottomRightNext.clone();
      topRightNext.y += TRAIL_HEIGHT;
      
      // Add vertices
      const baseIndex = positions.length / 3;
      
      // Bottom quad
      positions.push(bottomLeft.x, bottomLeft.y, bottomLeft.z);
      positions.push(bottomRight.x, bottomRight.y, bottomRight.z);
      positions.push(bottomLeftNext.x, bottomLeftNext.y, bottomLeftNext.z);
      positions.push(bottomRightNext.x, bottomRightNext.y, bottomRightNext.z);
      
      // Top quad
      positions.push(topLeft.x, topLeft.y, topLeft.z);
      positions.push(topRight.x, topRight.y, topRight.z);
      positions.push(topLeftNext.x, topLeftNext.y, topLeftNext.z);
      positions.push(topRightNext.x, topRightNext.y, topRightNext.z);
      
      // Side quads
      // Left side
      indices.push(baseIndex, baseIndex + 4, baseIndex + 2);
      indices.push(baseIndex + 2, baseIndex + 4, baseIndex + 6);
      
      // Right side
      indices.push(baseIndex + 1, baseIndex + 3, baseIndex + 5);
      indices.push(baseIndex + 3, baseIndex + 7, baseIndex + 5);
      
      // Top
      indices.push(baseIndex + 4, baseIndex + 5, baseIndex + 6);
      indices.push(baseIndex + 5, baseIndex + 7, baseIndex + 6);
      
      // Front face (if first segment)
      if (i === 0) {
        indices.push(baseIndex, baseIndex + 4, baseIndex + 1);
        indices.push(baseIndex + 1, baseIndex + 4, baseIndex + 5);
      }
      
      // Back face (if last segment)
      if (i === points.length - 2) {
        indices.push(baseIndex + 2, baseIndex + 3, baseIndex + 6);
        indices.push(baseIndex + 3, baseIndex + 7, baseIndex + 6);
      }
    }
    
    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    
    return geometry;
  }, [points]);
  
  if (!geometry) return null;
  
  return (
    <mesh geometry={geometry} castShadow>
      <meshPhongMaterial 
        color={color}
        emissive={color}
        emissiveIntensity={0.8}
        transparent
        opacity={0.9}
        side={THREE.DoubleSide}
      />
      {/* Add glow effect */}
      <pointLight color={color} intensity={1} distance={3} position={[0, 0.5, 0]} />
    </mesh>
  );
}
