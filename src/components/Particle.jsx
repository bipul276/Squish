import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import { useStore } from '../store/useStore';

export default function Particle({ data }) {
  const meshRef = useRef();
  const godMode = useStore((state) => state.godMode);
  
  // Visual config based on particle type
  let color = 'white';
  let size = 0.2;
  
  switch (data.type) {
    case 'photon': 
      color = '#ffff00'; // Yellow
      size = 0.15;
      break;
    case 'electron': 
      color = '#00ffff'; // Cyan
      size = 0.25;
      break;
    case 'top_quark': 
      color = '#ff00ff'; // Magenta
      size = 0.6;
      break;
  }

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const MAX_SPEED = 15;
    let speed = 0;
    
    if (godMode) {
      speed = MAX_SPEED; // Massless speed of light
    } else {
      // High coupling means high mass -> high drag -> slow speed
      // We don't want it to be 0, so max drag is say 95%
      const drag = data.couplingConstant * 0.95; 
      speed = MAX_SPEED * (1.0 - drag);
    }
    
    // Move to the right
    meshRef.current.position.x += speed * delta;
    
    // Wrap around to keep the simulation going
    if (meshRef.current.position.x > 15) {
      meshRef.current.position.x = -15;
    }
    
    // Update the store position (optional, but needed for HiggsField shader)
    // We'll update the data object directly. Zustand doesn't strictly track this mutation for re-renders, 
    // but the object reference stays the same, and our shader reads from it in useFrame!
    data.position[0] = meshRef.current.position.x;
    data.position[1] = meshRef.current.position.y;
    data.position[2] = meshRef.current.position.z;
  });

  return (
    <mesh ref={meshRef} position={data.position}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={godMode ? 2 : 0.5} 
        toneMapped={false}
      />
    </mesh>
  );
}
