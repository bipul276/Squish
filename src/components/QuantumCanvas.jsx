import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useStore } from '../store/useStore';
import HiggsField from './HiggsField';
import Particle from './Particle';
import EntanglementMode from './EntanglementMode';
import ForcesGauntletMode from './ForcesGauntletMode';
import ProbabilityCloudsMode from './ProbabilityCloudsMode';

export default function QuantumCanvas() {
  const { activeMode, particles } = useStore();

  return (
    <div className="w-full h-full bg-black">
      <Canvas camera={{ position: [0, 5, 20], fov: 60 }}>
        <color attach="background" args={['#050510']} />
        
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        {activeMode === 1 && (
          <>
            <HiggsField />
            {particles.map((p) => (
              <Particle key={p.id} data={p} />
            ))}
          </>
        )}
        
        {activeMode === 2 && <EntanglementMode />}
        {activeMode === 3 && <ForcesGauntletMode />}
        {activeMode === 4 && <ProbabilityCloudsMode />}

        <OrbitControls 
          enablePan={false}
          maxPolarAngle={Math.PI / 2 + 0.1}
          minDistance={5}
          maxDistance={25}
        />
        
        {/* Post-processing for neon glows */}
        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.5} mipmapBlur intensity={1.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
