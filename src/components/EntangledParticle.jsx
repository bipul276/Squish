import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Cone, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

export default function EntangledParticle({ position, state }) {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    
    if (state === 'superposition') {
      // Chaotic spin
      groupRef.current.rotation.x += (Math.random() - 0.5) * 20 * delta;
      groupRef.current.rotation.y += (Math.random() - 0.5) * 20 * delta;
      groupRef.current.rotation.z += (Math.random() - 0.5) * 20 * delta;
    } else {
      // Smoothly interpolate rotation to upright (0) or downright (PI on X axis)
      const targetRotationX = state === 'up' ? 0 : Math.PI;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 10 * delta);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, 10 * delta);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, 10 * delta);
    }
  });

  // Rapidly flash colors in superposition
  const isSuperposition = state === 'superposition';
  const color = isSuperposition ? '#ffff00' : (state === 'up' ? '#00ffff' : '#ff00ff');

  return (
    <group position={position}>
      <group ref={groupRef}>
        {/* Central particle body */}
        <Sphere args={[0.5, 32, 32]}>
          <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={isSuperposition ? Math.random() * 1.5 + 0.5 : 1} 
            transparent 
            opacity={0.8} 
          />
        </Sphere>
        
        {/* 3D Arrow representing Spin */}
        <group position={[0, 0, 0]}>
          {/* Arrow shaft */}
          <Cylinder args={[0.08, 0.08, 1.2, 16]} position={[0, 0.6, 0]}>
             <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
          </Cylinder>
          {/* Arrow head */}
          <Cone args={[0.25, 0.5, 16]} position={[0, 1.45, 0]}>
             <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
          </Cone>
        </group>
      </group>
    </group>
  );
}
