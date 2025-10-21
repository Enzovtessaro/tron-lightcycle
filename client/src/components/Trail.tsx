import { useMemo } from 'react';
import * as THREE from 'three';
import { TRAIL_HEIGHT, TRAIL_WIDTH } from '../lib/constants';

interface TrailProps {
  points: THREE.Vector3[];
  color: string;
}

export default function Trail({ points, color }: TrailProps) {
  // Create gradient shader material
  const material = useMemo(() => {
    // Parse the base color
    const baseColor = new THREE.Color(color);
    
    // Create gradient colors: cyan core to yellow/green edges
    const coreColor = baseColor;
    const edgeColor1 = new THREE.Color('#ffff00'); // Yellow
    const edgeColor2 = new THREE.Color('#00ff80'); // Green-cyan
    
    return new THREE.ShaderMaterial({
      uniforms: {
        coreColor: { value: coreColor },
        edgeColor1: { value: edgeColor1 },
        edgeColor2: { value: edgeColor2 },
        time: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 coreColor;
        uniform vec3 edgeColor1;
        uniform vec3 edgeColor2;
        uniform float time;
        
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          // Create gradient from center to edges (left-right)
          float gradientX = abs(vUv.x - 0.5) * 2.0;
          
          // Mix colors: core in center, gradient to yellow/green on edges
          vec3 color1 = mix(coreColor, edgeColor1, gradientX);
          vec3 finalColor = mix(color1, edgeColor2, gradientX * 0.3);
          
          // Add brightness boost for intense glow
          finalColor = finalColor * 2.0;
          
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
      transparent: false,
      side: THREE.DoubleSide,
      depthWrite: true
    });
  }, [color]);

  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];
    
    // Create trail segments
    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      
      // Calculate direction and perpendicular for width
      const direction = new THREE.Vector3().subVectors(next, current).normalize();
      const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).multiplyScalar(TRAIL_WIDTH / 2);
      
      // Bottom vertices (on the ground)
      const bottomLeft = new THREE.Vector3().addVectors(current, perpendicular);
      bottomLeft.y = 0.05; // Slightly above ground to prevent z-fighting
      const bottomRight = new THREE.Vector3().subVectors(current, perpendicular);
      bottomRight.y = 0.05;
      const bottomLeftNext = new THREE.Vector3().addVectors(next, perpendicular);
      bottomLeftNext.y = 0.05;
      const bottomRightNext = new THREE.Vector3().subVectors(next, perpendicular);
      bottomRightNext.y = 0.05;
      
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
      
      // Calculate UV coordinates for gradient
      const uvY = i / (points.length - 1);
      const uvYNext = (i + 1) / (points.length - 1);
      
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
      
      // UV coordinates for gradient effect
      uvs.push(0, uvY, 1, uvY, 0, uvYNext, 1, uvYNext); // Bottom
      uvs.push(0, uvY, 1, uvY, 0, uvYNext, 1, uvYNext); // Top
      
      // Side quads (left and right walls)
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
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();
    
    return geometry;
  }, [points]);
  
  if (!geometry) return null;
  
  return (
    <group>
      {/* Main trail wall with gradient shader */}
      <mesh geometry={geometry} material={material} />
      
      {/* Add multiple point lights along the trail for glow effect */}
      {points.filter((_, i) => i % 5 === 0).map((point, i) => (
        <pointLight 
          key={i}
          color={color} 
          intensity={2} 
          distance={6} 
          position={[point.x, TRAIL_HEIGHT / 2, point.z]} 
        />
      ))}
    </group>
  );
}
