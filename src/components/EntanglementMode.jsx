import { useStore } from '../store/useStore';
import EntangledParticle from './EntangledParticle';
import WaveLink from './WaveLink';
import { Text } from '@react-three/drei';

export default function EntanglementMode() {
  const { 
    entanglementDistance, 
    particleAState, 
    particleBState 
  } = useStore();

  const halfDist = entanglementDistance / 2;
  const isSuperposition = particleAState === 'superposition';

  return (
    <group position={[0, 0, 0]}>
      {/* Wave Link connecting them */}
      <WaveLink distance={entanglementDistance} isSuperposition={isSuperposition} />
      
      {/* Particle A */}
      <group position={[-halfDist, 0, 0]}>
        <EntangledParticle position={[0, 0, 0]} state={particleAState} />
        <Text position={[0, -2, 0]} color="white" fontSize={0.5} anchorX="center" anchorY="middle">
          Particle A
        </Text>
      </group>
      
      {/* Particle B */}
      <group position={[halfDist, 0, 0]}>
        <EntangledParticle position={[0, 0, 0]} state={particleBState} />
        <Text position={[0, -2, 0]} color="white" fontSize={0.5} anchorX="center" anchorY="middle">
          Particle B
        </Text>
      </group>
    </group>
  );
}
