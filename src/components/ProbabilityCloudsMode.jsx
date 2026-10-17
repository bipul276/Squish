import { useStore } from '../store/useStore';
import { Sphere } from '@react-three/drei';
import ClassicalElectron from './ClassicalElectron';
import OrbitalCloud from './OrbitalCloud';

function Nucleus() {
  return (
    <group>
      {/* A simple cluster of protons (red) and neutrons (blue) */}
      <Sphere args={[0.3, 16, 16]} position={[0.15, 0.15, 0.15]}>
        <meshStandardMaterial color="#ff3333" emissive="#550000" />
      </Sphere>
      <Sphere args={[0.3, 16, 16]} position={[-0.15, -0.15, 0.15]}>
        <meshStandardMaterial color="#3333ff" emissive="#000055" />
      </Sphere>
      <Sphere args={[0.3, 16, 16]} position={[0.15, -0.15, -0.15]}>
        <meshStandardMaterial color="#ff3333" emissive="#550000" />
      </Sphere>
      <Sphere args={[0.3, 16, 16]} position={[-0.15, 0.15, -0.15]}>
        <meshStandardMaterial color="#3333ff" emissive="#000055" />
      </Sphere>
    </group>
  );
}

export default function ProbabilityCloudsMode() {
  const stage = useStore(state => state.probabilityStage);
  
  return (
    <group position={[0, 0, 0]}>
      <Nucleus />
      
      {stage === 1 && <ClassicalElectron />}
      {(stage === 2 || stage === 3) && <OrbitalCloud stage={stage} />}
    </group>
  );
}
