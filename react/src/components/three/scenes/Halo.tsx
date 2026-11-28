import { useMemo, useRef } from 'react';
import { AdditiveBlending, type Group, type Mesh, type Points } from 'three';
import {
  Float,
  Glow,
  GoldMaterial,
  OrbitRing,
  glowTexture,
  palette,
  useFit,
  useNudge,
  useParallax,
  useTicker,
} from '../shared';

function shellPositions(count: number, radius: number): Float32Array {
  const array = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const angle = golden * i;
    array[i * 3] = Math.cos(angle) * ring * radius;
    array[i * 3 + 1] = y * radius;
    array[i * 3 + 2] = Math.sin(angle) * ring * radius;
  }
  return array;
}

export function HaloScene() {
  const root = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const cage = useRef<Mesh>(null);
  const shell = useRef<Points>(null);
  const scale = useFit(6.4);
  const nudge = useNudge(0.16, scale);
  const positions = useMemo(() => shellPositions(420, 2.6), []);

  useParallax(root, 0.3);
  useTicker((time, delta) => {
    if (core.current) {
      core.current.rotation.x += delta * 0.25;
      core.current.rotation.y += delta * 0.35;
      core.current.scale.setScalar(1 + Math.sin(time * 1.6) * 0.04);
    }
    if (cage.current) {
      cage.current.rotation.y -= delta * 0.15;
      cage.current.rotation.z += delta * 0.08;
    }
    if (shell.current) shell.current.rotation.y += delta * 0.05;
  });

  return (
    <group ref={root} position={[nudge, 0, 0]} scale={scale}>
      <Glow scale={6.5} opacity={0.4} color={palette.violet} />
      <Glow scale={3} opacity={0.55} />
      <Float speed={0.7} amplitude={0.1}>
        <mesh ref={core}>
          <icosahedronGeometry args={[0.72, 0]} />
          <GoldMaterial roughness={0.15} emissive={0.35} />
        </mesh>
        <mesh ref={cage}>
          <icosahedronGeometry args={[1.18, 1]} />
          <meshBasicMaterial color={palette.gold} wireframe transparent opacity={0.22} toneMapped={false} />
        </mesh>
      </Float>
      <OrbitRing radius={1.7} rotation={[1.2, 0, 0]} speed={0.3} beads={3} />
      <OrbitRing radius={2.1} rotation={[0.4, 0.9, 0]} speed={-0.22} color={palette.violet} opacity={0.4} beads={2} />
      <OrbitRing radius={2.45} rotation={[-0.8, 0.3, 0.4]} speed={0.16} opacity={0.3} beads={4} />
      <points ref={shell}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTexture()}
          color={palette.gold}
          size={0.05}
          sizeAttenuation
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
