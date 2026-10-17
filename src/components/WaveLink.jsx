import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const waveVertexShader = `
uniform float uTime;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;
  
  // Make the cylinder wavy along its length (which is along the Y axis for default cylinder, but we'll rotate it to X)
  // But wait, if we rotate it, position is local. Cylinder length is Y.
  float wave = sin(pos.y * 10.0 + uTime * 15.0) * 0.2;
  pos.x += wave;
  pos.z += cos(pos.y * 10.0 + uTime * 15.0) * 0.2;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const waveFragmentShader = `
uniform float uTime;
varying vec2 vUv;

void main() {
  // A glowing, pulsing energy beam
  float pulse = (sin(uTime * 10.0) + 1.0) * 0.5;
  vec3 color = vec3(1.0, 1.0, 0.0); // Yellow
  
  // Add some noise or lines
  float lines = sin(vUv.y * 50.0 - uTime * 20.0);
  if (lines > 0.8) {
    color = vec3(1.0, 1.0, 1.0);
  }
  
  gl_FragColor = vec4(color, 0.6 + pulse * 0.4);
}
`;

export default function WaveLink({ distance, isSuperposition }) {
  const materialRef = useRef();
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);
  
  useFrame((state) => {
    if (materialRef.current && isSuperposition) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  if (!isSuperposition) return null; // Disappear when measured

  return (
    <mesh rotation={[0, 0, Math.PI / 2]}>
      {/* Cylinder along Y axis by default, length = distance */}
      <cylinderGeometry args={[0.05, 0.05, distance, 16, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={waveVertexShader}
        fragmentShader={waveFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
