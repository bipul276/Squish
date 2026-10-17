import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store/useStore';

const MAX_PARTICLES = 20;

const vertexShader = `
uniform float uTime;
uniform bool uGodMode;
uniform int uParticleCount;
uniform vec3 uParticlePositions[${MAX_PARTICLES}];
uniform float uParticleCouplings[${MAX_PARTICLES}];

varying vec2 vUv;
varying float vDisplacement;

void main() {
  vUv = uv;
  
  vec3 pos = position;
  float displacement = 0.0;
  
  if (!uGodMode) {
    // Natural rippling
    displacement += sin(pos.x * 2.0 + uTime) * 0.1;
    displacement += cos(pos.y * 2.0 + uTime * 0.8) * 0.1;
    
    // Particle warping
    for(int i = 0; i < ${MAX_PARTICLES}; i++) {
      if (i >= uParticleCount) break;
      
      float dist = distance(pos.xy, uParticlePositions[i].xy);
      float coupling = uParticleCouplings[i];
      
      // Calculate warp intensity based on distance and coupling
      if (dist < 3.0) {
        float influence = (1.0 - (dist / 3.0));
        // Deepen the well based on coupling (mass)
        displacement -= influence * influence * coupling * 2.0;
      }
    }
  }
  
  vDisplacement = displacement;
  pos.z += displacement;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const fragmentShader = `
uniform bool uGodMode;
varying vec2 vUv;
varying float vDisplacement;

void main() {
  vec3 baseColor = vec3(0.02, 0.05, 0.15); // Deep space dark blue
  vec3 highlightColor = vec3(0.0, 1.0, 1.0); // Cyan neon
  vec3 massiveColor = vec3(1.0, 0.0, 1.0); // Magenta for deep warps
  
  vec3 finalColor = baseColor;
  
  if (!uGodMode) {
    // Color depends on displacement
    float intensity = abs(vDisplacement) * 1.5;
    
    if (vDisplacement < -0.2) {
      // Deep warps shift to magenta
      finalColor = mix(highlightColor, massiveColor, clamp(abs(vDisplacement) - 0.2, 0.0, 1.0));
    } else {
      finalColor = mix(baseColor, highlightColor, intensity);
    }
    
    // Add grid lines for "field" look
    float grid1 = mod(vUv.x * 50.0, 1.0);
    float grid2 = mod(vUv.y * 50.0, 1.0);
    float lineThickness = 0.05;
    
    if (grid1 < lineThickness || grid2 < lineThickness) {
      finalColor += vec3(0.1, 0.3, 0.4) * (1.0 + intensity);
    }
  } else {
    // Flat dead grid for God Mode
    float grid1 = mod(vUv.x * 50.0, 1.0);
    float grid2 = mod(vUv.y * 50.0, 1.0);
    if (grid1 < 0.02 || grid2 < 0.02) {
      finalColor = vec3(0.3, 0.0, 0.0); // Dull red grid
    } else {
      finalColor = vec3(0.05, 0.0, 0.0);
    }
  }
  
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export default function HiggsField() {
  const materialRef = useRef();
  const { godMode, particles } = useStore();
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uGodMode: { value: godMode },
    uParticleCount: { value: 0 },
    uParticlePositions: { value: Array(MAX_PARTICLES).fill(new THREE.Vector3()) },
    uParticleCouplings: { value: Array(MAX_PARTICLES).fill(0.0) }
  }), []);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      materialRef.current.uniforms.uGodMode.value = godMode;
      
      const count = Math.min(particles.length, MAX_PARTICLES);
      materialRef.current.uniforms.uParticleCount.value = count;
      
      const positions = Array(MAX_PARTICLES).fill(new THREE.Vector3());
      const couplings = Array(MAX_PARTICLES).fill(0.0);
      
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        // The plane is XY in its local space since PlaneGeometry defaults to XY
        // Assuming the plane spans X and Y. Our particles might be moving in X, Y, Z.
        // Let's map particle X,Y to plane X,Y.
        positions[i] = new THREE.Vector3(p.position[0], p.position[1], 0);
        couplings[i] = p.couplingConstant;
      }
      
      materialRef.current.uniforms.uParticlePositions.value = positions;
      materialRef.current.uniforms.uParticleCouplings.value = couplings;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[50, 50, 128, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        wireframe={false}
      />
    </mesh>
  );
}
