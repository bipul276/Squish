import { useStore } from '../store/useStore';
import GauntletParticle from './GauntletParticle';
import { Box, Text } from '@react-three/drei';

function Zone({ position, color, label }) {
  return (
    <group position={position}>
      <Box args={[5, 6, 5]}>
        <meshStandardMaterial color={color} transparent opacity={0.1} depthWrite={false} />
      </Box>
      <Box args={[5, 6, 5]}>
        <meshBasicMaterial color={color} wireframe transparent opacity={0.3} />
      </Box>
      <Text position={[0, -3.5, 0]} color={color} fontSize={0.5} anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
}

export default function ForcesGauntletMode() {
  const gauntletParticles = useStore(state => state.gauntletParticles);

  return (
    <group>
      {/* 4 Zones, each 5 units wide. Total width 20. X goes from -10 to 10 */}
      <Zone position={[-7.5, 0, 0]} color="#aaaaaa" label="Gravity" />
      <Zone position={[-2.5, 0, 0]} color="#00ffff" label="Electromagnetic" />
      <Zone position={[2.5, 0, 0]} color="#00ff00" label="Weak Force" />
      <Zone position={[7.5, 0, 0]} color="#ff0000" label="Strong Force" />

      {gauntletParticles.map(p => (
        <GauntletParticle key={p.id} data={p} />
      ))}
    </group>
  );
}
