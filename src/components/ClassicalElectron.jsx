import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';

export default function ClassicalElectron() {
  const electronRef = useRef();

  useFrame((state) => {
    if (!electronRef.current) return;
    const t = state.clock.getElapsedTime();
    
    // Orbit radius = 4
    electronRef.current.position.x = Math.cos(t * 3) * 4;
    electronRef.current.position.z = Math.sin(t * 3) * 4;
  });

  return (
    <group>
      {/* Orbit path line for visual reference */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.95, 4.05, 64]} />
        <meshBasicMaterial color="#444444" transparent opacity={0.5} side={2} />
      </mesh>
      
      {/* The electron */}
      <Sphere ref={electronRef} args={[0.2, 16, 16]}>
        <meshStandardMaterial 
          color="#00ffff" 
          emissive="#00ffff" 
          emissiveIntensity={2} 
          toneMapped={false} 
        />
      </Sphere>
    </group>
  );
}
