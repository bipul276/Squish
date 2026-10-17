import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useControls, button, folder } from 'leva';

export default function HUD() {
  const { 
    activeMode, 
    setActiveMode, 
    godMode, 
    setGodMode, 
    addParticle, 
    clearParticles,
    entanglementDistance,
    setEntanglementDistance,
    particleAState,
    particleBState,
    measureParticle,
    resetEntanglement,
    fireGauntletParticle,
    clearGauntletParticles,
    probabilityStage,
    setProbabilityStage
  } = useStore();

  // Leva Controls
  const [, set] = useControls(() => ({
    'Simulation Mode': folder({
      mode: {
        value: activeMode,
        options: {
          '1: Higgs Field & Mass': 1,
          '2: Entanglement': 2,
          '3: Forces Gauntlet': 3,
          '4: Probability Clouds': 4,
        },
        onChange: (v) => setActiveMode(v),
      }
    }),
    'Mode 1: Higgs Field': folder({
      'God Mode (Ultra-Hot)': {
        value: godMode,
        onChange: (v) => setGodMode(v),
      },
      'Spawn Photon': button(() => addParticle('photon')),
      'Spawn Electron': button(() => addParticle('electron')),
      'Spawn Top Quark': button(() => addParticle('top_quark')),
      'Clear Particles': button(() => clearParticles()),
    }, { render: (get) => get('Simulation Mode.mode') === 1 }),
    
    'Mode 2: Entanglement': folder({
      'Distance': {
        value: 10,
        min: 2, max: 20, step: 1,
        onChange: (v) => setEntanglementDistance(v),
      },
      'Measure Particle A': button(() => measureParticle('A')),
      'Measure Particle B': button(() => measureParticle('B')),
      'Reset System': button(() => resetEntanglement()),
    }, { render: (get) => get('Simulation Mode.mode') === 2 }),
    
    'Mode 3: Forces Gauntlet': folder({
      'Fire Proton': button(() => fireGauntletParticle('proton')),
      'Fire Electron': button(() => fireGauntletParticle('electron')),
      'Fire Neutrino': button(() => fireGauntletParticle('neutrino')),
      'Fire Dark Matter': button(() => fireGauntletParticle('dark_matter')),
      'Clear Gauntlet': button(() => clearGauntletParticles()),
    }, { render: (get) => get('Simulation Mode.mode') === 3 }),

    'Mode 4: Probability': folder({
      'Stage': {
        value: 1,
        min: 1, max: 3, step: 1,
        onChange: (v) => setProbabilityStage(v)
      }
    }, { render: (get) => get('Simulation Mode.mode') === 4 }),
  }));

  // Sync Leva with store if store changes externally
  useEffect(() => {
    set({ 
      mode: activeMode, 
      'God Mode (Ultra-Hot)': godMode,
      'Distance': entanglementDistance,
      'Stage': probabilityStage
    });
  }, [activeMode, godMode, entanglementDistance, probabilityStage, set]);

  return (
    <div className="absolute top-0 left-0 w-full p-6 pointer-events-none flex justify-between items-start z-10">
      <div>
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2 drop-shadow-md">
          Quantum Universe Sandbox
        </h1>
        <p className="text-gray-300 font-mono text-sm uppercase tracking-widest">
          Mode {activeMode}: {
            activeMode === 1 ? 'The Higgs Field & Mass Generation' : 
            activeMode === 2 ? 'Quantum Entanglement & Non-Locality' :
            activeMode === 3 ? 'The Fundamental Forces Gauntlet' :
            'Probability Clouds'
          }
        </p>
      </div>
      
      {/* HUD Info Box */}
      <div className="pointer-events-auto bg-black/50 backdrop-blur-md border border-cyan-500/30 p-4 rounded-lg max-w-sm">
        <h2 className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">Telemetry</h2>
        
        {activeMode === 1 && (
          <div className="flex flex-col gap-1 text-sm font-mono">
            <div className="flex justify-between">
              <span className="text-gray-400">Temperature:</span>
              <span className={godMode ? 'text-red-400' : 'text-blue-400'}>
                {godMode ? 'ULTRA-HOT (Symmetry Broken)' : 'COLD (Symmetry Restored)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Higgs Field:</span>
              <span className={godMode ? 'text-red-400' : 'text-cyan-400'}>
                {godMode ? 'OFF' : 'ACTIVE'}
              </span>
            </div>
          </div>
        )}

        {activeMode === 2 && (
          <div className="flex flex-col gap-2 text-sm font-mono">
            <div className="flex justify-between">
              <span className="text-gray-400">Particle A:</span>
              <span className={particleAState === 'superposition' ? 'text-yellow-400 animate-pulse' : (particleAState === 'up' ? 'text-cyan-400' : 'text-fuchsia-400')}>
                {particleAState.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Particle B:</span>
              <span className={particleBState === 'superposition' ? 'text-yellow-400 animate-pulse' : (particleBState === 'up' ? 'text-cyan-400' : 'text-fuchsia-400')}>
                {particleBState.toUpperCase()}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-700">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">CHSH Inequality (S):</span>
                <span className="text-green-400 font-bold">2.82 (Violated)</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-1 leading-tight">
                S {'>'} 2 proves correlations are not due to local hidden variables.
              </p>
            </div>
          </div>
        )}

        {activeMode === 3 && (
          <div className="flex flex-col gap-2 text-sm font-mono">
            <h3 className="text-gray-300 border-b border-gray-700 pb-1 mb-1">Interaction Cheat Sheet</h3>
            <div className="grid grid-cols-[1fr_2fr] gap-x-2 gap-y-1 text-xs">
              <span className="text-pink-400">Proton:</span>
              <span className="text-gray-400">Grav, EM, Weak, Strong</span>
              
              <span className="text-cyan-400">Electron:</span>
              <span className="text-gray-400">Grav, EM, Weak</span>
              
              <span className="text-green-400">Neutrino:</span>
              <span className="text-gray-400">Grav, Weak</span>
              
              <span className="text-purple-400">Dark Matter:</span>
              <span className="text-gray-400">Grav ONLY</span>
            </div>
          </div>
        )}

        {activeMode === 4 && (
          <div className="flex flex-col gap-2 text-sm">
            {probabilityStage === 1 && (
              <div>
                <h3 className="text-red-400 font-bold mb-1">Stage 1: Classical (Incorrect)</h3>
                <p className="text-gray-300 text-xs leading-relaxed">
                  If electrons orbited like planets, atoms would be 99.999% empty space. We wouldn't have solid matter!
                </p>
              </div>
            )}
            {probabilityStage === 2 && (
              <div>
                <h3 className="text-cyan-400 font-bold mb-1">Stage 2: Heisenberg Cloud (1s)</h3>
                <p className="text-gray-300 text-xs leading-relaxed">
                  The Uncertainty Principle prevents us from knowing the exact position and momentum. The electron moves so fast it smears into a 3D probability cloud (s-orbital), creating physical volume.
                </p>
              </div>
            )}
            {probabilityStage === 3 && (
              <div>
                <h3 className="text-fuchsia-400 font-bold mb-1">Stage 3: Pauli Exclusion (2p)</h3>
                <p className="text-gray-300 text-xs leading-relaxed">
                  Fermions cannot share the same quantum state. As more electrons are added, they are forced into new, larger geometries (dumbbell p-orbitals) along the X, Y, and Z axes, physically growing the atom.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
