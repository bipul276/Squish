import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const cloudVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vPosition = position;
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const cloudFragmentShader = `
uniform float uTime;
uniform vec3 uColor;
uniform float uDensity;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

// Simple 3D pseudo-noise
float noise3D(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);
  
  // Dense in the center, fading at the edges (inverse Fresnel)
  float centerDensity = pow(max(dot(normal, viewDir), 0.0), 1.5);
  
  // Add some animated mist/fog by shifting position with time
  vec3 animatedPos = vPosition * 2.0 + uTime * 2.0;
  float n1 = noise3D(floor(animatedPos));
  float n2 = noise3D(floor(animatedPos + vec3(0.5)));
  float mist = mix(n1, n2, 0.5) * 0.5 + 0.5;
  
  float alpha = centerDensity * mist * uDensity;
  
  gl_FragColor = vec4(uColor, alpha);
}
`;

function CloudMesh({ scale = 1, color = "#00ffff", density = 1.0, position = [0, 0, 0], scale3D = [1, 1, 1] }) {
  const materialRef = useRef();
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(color) },
    uDensity: { value: density }
  }), [color, density]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh position={position} scale={scale3D}>
      <sphereGeometry args={[scale, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={cloudVertexShader}
        fragmentShader={cloudFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function OrbitalCloud({ stage }) {
  return (
    <group>
      {/* Stage 2 & 3: The 1s Orbital (Cyan Spherical Cloud) */}
      <CloudMesh scale={3} color="#00ffff" density={0.8} />
      
      {/* Stage 3: Pauli Exclusion forces electrons into 2p orbitals (Dumbbells) */}
      {stage === 3 && (
        <>
          {/* 2px Orbital (Magenta, along X axis) */}
          <CloudMesh scale={2} scale3D={[2, 1, 1]} position={[3.5, 0, 0]} color="#ff00ff" density={0.6} />
          <CloudMesh scale={2} scale3D={[2, 1, 1]} position={[-3.5, 0, 0]} color="#ff00ff" density={0.6} />
          
          {/* 2py Orbital (Yellow, along Y axis) */}
          <CloudMesh scale={2} scale3D={[1, 2, 1]} position={[0, 3.5, 0]} color="#ffff00" density={0.6} />
          <CloudMesh scale={2} scale3D={[1, 2, 1]} position={[0, -3.5, 0]} color="#ffff00" density={0.6} />
          
          {/* 2pz Orbital (Green, along Z axis) */}
          <CloudMesh scale={2} scale3D={[1, 1, 2]} position={[0, 0, 3.5]} color="#00ff00" density={0.6} />
          <CloudMesh scale={2} scale3D={[1, 1, 2]} position={[0, 0, -3.5]} color="#00ff00" density={0.6} />
        </>
      )}
    </group>
  );
}
