import { useEffect, useMemo, useRef } from 'react';
import type { Group } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Float, Glow, GoldMaterial, OrbitRing, Particles, palette, useFit, useParallax, useTicker } from '../shared';

export function CrossScene() {
  const root = useRef<Group>(null);
  const cross = useRef<Group>(null);
  // In perspective the tilted violet orbit bulges ~0.5 units further left than right, so the model
  // is nudged right to re-centre it and fitted wider than it looks, leaving a gutter by the hero text.
  const scale = useFit(5.7);
  const geometry = useMemo(
    () => ({
      beam: new RoundedBoxGeometry(0.42, 3.1, 0.42, 4, 0.09),
      bar: new RoundedBoxGeometry(2.1, 0.42, 0.42, 4, 0.09),
    }),
    []
  );

  useEffect(
    () => () => {
      geometry.beam.dispose();
      geometry.bar.dispose();
    },
    [geometry]
  );

  useParallax(root, 0.35);
  useTicker((time) => {
    if (cross.current) cross.current.rotation.y = Math.sin(time * 0.45) * 0.6;
  });

  return (
    <group ref={root} position={[0.24 * scale, 0, 0]} scale={scale}>
      <Glow scale={7} opacity={0.45} />
      <Glow scale={2.8} opacity={0.5} color="#fff2c4" position={[0, 0.55, -0.4]} />
      <Float speed={0.8} amplitude={0.14} tilt={0.04}>
        <group ref={cross} position={[0, -0.15, 0]}>
          <mesh geometry={geometry.beam}>
            <GoldMaterial />
          </mesh>
          <mesh geometry={geometry.bar} position={[0, 0.62, 0]}>
            <GoldMaterial />
          </mesh>
        </group>
      </Float>
      <OrbitRing radius={2.1} rotation={[1.3, 0, 0]} speed={0.35} beads={4} />
      <OrbitRing radius={2.55} rotation={[1.05, 0.45, 0]} speed={-0.22} color={palette.violet} opacity={0.35} beads={2} />
      <Particles count={170} radius={2.4} height={4.6} seed={4} />
    </group>
  );
}
