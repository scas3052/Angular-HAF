import { useRef } from 'react';
import type { Group, PointLight } from 'three';
import { Glow, GoldMaterial, Particles, palette, useFit, useParallax, useTicker } from '../shared';

const wax = '#f3e6c8';

interface FlameProps {
  seed: number;
  light?: boolean;
}

function Flame({ seed, light = false }: FlameProps) {
  const flame = useRef<Group>(null);
  const lamp = useRef<PointLight>(null);

  useTicker((time) => {
    const flicker =
      Math.sin(time * 9 + seed) * 0.5 + Math.sin(time * 23 + seed * 2) * 0.3 + Math.sin(time * 3.7 + seed) * 0.2;
    if (flame.current) {
      flame.current.scale.set(1 + flicker * 0.05, 1 + flicker * 0.12, 1 + flicker * 0.05);
      flame.current.rotation.z = Math.sin(time * 2.3 + seed) * 0.07;
    }
    if (lamp.current) lamp.current.intensity = 7 + flicker * 2;
  });

  return (
    <group>
      <group ref={flame}>
        <mesh position={[0, 0.2, 0]} scale={[0.1, 0.24, 0.1]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color={palette.ember} transparent opacity={0.85} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.15, 0]} scale={[0.055, 0.12, 0.055]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color="#fffbe8" toneMapped={false} />
        </mesh>
        <Glow color={palette.ember} scale={1.3} opacity={0.8} position={[0, 0.2, 0]} />
      </group>
      <Glow color="#ff8a3d" scale={3.4} opacity={0.32} position={[0, 0.2, 0]} />
      {light && <pointLight ref={lamp} color="#ffb05a" intensity={7} distance={7} decay={2} position={[0, 0.35, 0.3]} />}
    </group>
  );
}

interface CandleProps {
  position: [number, number, number];
  height: number;
  radius: number;
  seed: number;
  light?: boolean;
}

function Candle({ position, height, radius, seed, light }: CandleProps) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius, height, 40]} />
        <meshStandardMaterial color={wax} roughness={0.55} emissive="#ff9a3d" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[radius * 0.55, height - 0.12, radius * 0.6]} scale={[0.6, 1.6, 0.6]}>
        <sphereGeometry args={[radius * 0.18, 12, 12]} />
        <meshStandardMaterial color={wax} roughness={0.5} />
      </mesh>
      <mesh position={[0, height + 0.05, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.1, 6]} />
        <meshBasicMaterial color="#2a1a10" />
      </mesh>
      <group position={[0, height + 0.04, 0]} scale={0.6 + radius}>
        <Flame seed={seed} light={light} />
      </group>
    </group>
  );
}

export function CandleScene() {
  const root = useRef<Group>(null);
  const scale = useFit(4.8);
  useParallax(root, 0.22);

  return (
    <group ref={root} scale={scale}>
      <Glow scale={7} opacity={0.22} color={palette.ember} position={[0, 0, -2]} />
      <group position={[0, -1.25, 0]} rotation={[0.18, 0, 0]}>
        <mesh position={[0, 0.04, 0.4]}>
          <cylinderGeometry args={[0.7, 0.62, 0.08, 48]} />
          <GoldMaterial roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.08, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.03, 10, 64]} />
          <GoldMaterial />
        </mesh>
        <Candle position={[0, 0.08, 0.4]} height={1.7} radius={0.3} seed={0} light />
        <Candle position={[-1.3, 0, -0.5]} height={1.1} radius={0.2} seed={1.7} />
        <Candle position={[1.25, 0, -0.45]} height={0.85} radius={0.2} seed={3.1} />
        <Candle position={[-0.6, 0, -1.4]} height={0.7} radius={0.17} seed={4.4} />
        <Candle position={[0.75, 0, -1.5]} height={1.3} radius={0.18} seed={5.9} />
      </group>
      <Particles count={70} radius={2.4} height={3.6} size={0.05} speed={0.3} color={palette.ember} seed={23} />
    </group>
  );
}
