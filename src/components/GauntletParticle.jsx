import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export default function GauntletParticle({ data }) {
  const meshRef = useRef();
  
  // Basic visual properties
  let baseColor = 'white';
  let size = 0.2;
  switch (data.type) {
    case 'proton': baseColor = '#ff55cc'; size = 0.3; break; // Pinkish
    case 'electron': baseColor = '#00ffff'; size = 0.2; break; // Cyan
    case 'neutrino': baseColor = '#00ff55'; size = 0.15; break; // Green
    case 'dark_matter': baseColor = '#9900ff'; size = 0.25; break; // Purple
  }
  
  // Physics state (Base X speed is 5 units/sec)
  const velocity = useRef([5, 0, 0]); 

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const pos = meshRef.current.position;
    const t = state.clock.getElapsedTime();
    
    // Reset to base material properties each frame before applying zone effects
    meshRef.current.material.emissiveIntensity = 0.8;
    meshRef.current.material.color.set(baseColor);
    meshRef.current.material.emissive.set(baseColor);
    
    // Determine Zone based on X coordinate
    const x = pos.x;
    
    if (x > -10 && x <= -5) {
      // 1. GRAVITY ZONE: All particles are pulled downwards
      velocity.current[1] -= 3 * delta; // Accelerate downwards
    }
    
    if (x > -5 && x <= 0) {
      // 2. ELECTROMAGNETIC ZONE: Charged particles deflect
      if (data.type === 'proton') {
        velocity.current[1] += 8 * delta; // Positive charge deflects UP, overpowering gravity
      } else if (data.type === 'electron') {
        velocity.current[1] -= 4 * delta; // Negative charge deflects DOWN, adding to gravity
      }
      // Neutrinos & Dark Matter ignore this and coast.
    }
    
    if (x > 0 && x <= 5) {
      // 3. WEAK FORCE ZONE: All except Dark Matter interact
      if (data.type !== 'dark_matter') {
        // Flash brilliantly
        const flash = Math.sin(t * 40) > 0 ? 3 : 0.2;
        meshRef.current.material.emissiveIntensity = flash;
        meshRef.current.material.color.set('#ffffff'); 
        meshRef.current.material.emissive.set('#ffffff'); 
      }
    }
    
    if (x > 5 && x <= 10) {
      // 4. STRONG FORCE ZONE: Only Hadrons (Proton) interact
      if (data.type === 'proton') {
        // Vibrate violently
        pos.y += (Math.random() - 0.5) * 0.15;
        pos.z += (Math.random() - 0.5) * 0.15;
        // Glow intensely red
        meshRef.current.material.color.set('#ff0000');
        meshRef.current.material.emissive.set('#ff0000');
        meshRef.current.material.emissiveIntensity = 4;
      }
    }
    
    // Apply velocity to position
    pos.x += velocity.current[0] * delta;
    pos.y += velocity.current[1] * delta;
    pos.z += velocity.current[2] * delta;
    
    // Loop back to start if it exits the gauntlet
    if (pos.x > 15) {
      pos.set(-15, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
      velocity.current = [5, 0, 0];
    }
  });

  return (
    <mesh ref={meshRef} position={data.position}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial 
        color={baseColor} 
        emissive={baseColor} 
        emissiveIntensity={0.8}
        toneMapped={false}
      />
    </mesh>
  );
}
