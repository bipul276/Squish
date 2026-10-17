import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export const useStore = create((set) => ({
  activeMode: 1,
  godMode: false,
  particles: [],
  
  setActiveMode: (mode) => set({ activeMode: mode }),
  setGodMode: (isActive) => set({ godMode: isActive }),
  
  addParticle: (type) => set((state) => {
    let couplingConstant = 0;
    switch (type) {
      case 'photon': couplingConstant = 0.0; break;
      case 'electron': couplingConstant = 0.2; break;
      case 'top_quark': couplingConstant = 0.8; break;
    }
    
    // Spawn left side, random Y and Z spread
    const startY = (Math.random() - 0.5) * 4;
    const startZ = (Math.random() - 0.5) * 4;
    
    return {
      particles: [
        ...state.particles,
        {
          id: uuidv4(),
          type,
          couplingConstant,
          position: [-10, startY, startZ], 
        }
      ]
    };
  }),
  
  removeParticle: (id) => set((state) => ({
    particles: state.particles.filter(p => p.id !== id)
  })),
  
  clearParticles: () => set({ particles: [] }),

  // Mode 2: Entanglement
  entanglementDistance: 10,
  particleAState: 'superposition',
  particleBState: 'superposition',
  
  setEntanglementDistance: (dist) => set({ entanglementDistance: dist }),
  measureParticle: (target) => set((state) => {
    if (state.particleAState !== 'superposition') return state;
    
    const isUp = Math.random() > 0.5;
    const measuredState = isUp ? 'up' : 'down';
    const oppositeState = isUp ? 'down' : 'up';
    
    if (target === 'A') {
      return { particleAState: measuredState, particleBState: oppositeState };
    } else {
      return { particleBState: measuredState, particleAState: oppositeState };
    }
  }),
  resetEntanglement: () => set({ 
    particleAState: 'superposition', 
    particleBState: 'superposition' 
  }),

  // Mode 3: Forces Gauntlet
  gauntletParticles: [],
  fireGauntletParticle: (type) => set((state) => ({
    gauntletParticles: [
      ...state.gauntletParticles,
      {
        id: uuidv4(),
        type,
        position: [-15, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2],
      }
    ]
  })),
  clearGauntletParticles: () => set({ gauntletParticles: [] }),

  // Mode 4: Probability Clouds
  probabilityStage: 1,
  setProbabilityStage: (stage) => set({ probabilityStage: stage }),
}));
