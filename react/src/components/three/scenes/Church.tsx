import { useContext, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { Group } from 'three';
import { FrameContext, Glow, GoldMaterial, Particles, palette, useFit, useParallax, useTicker } from '../shared';

const wall = '#f3ead7';
const roof = '#27315f';
const windowGlow = '#ffcf70';

// Canvas pixels between the bottom of the fixed header and the cross tip. Beside the text the cross
// may rise into the see-through header's lower band, still clear of the links centred in it; behind
// the text on narrow screens it keeps well below the header.
const SIDE_HEADER_GAP = -10;
const FULL_HEADER_GAP = 32;
// Canvas pixels kept between the base and the hero's bottom curve.
const CURVE_GAP = 10;
// How far the cross tip and the base reach above and below the church's origin per unit of scale,
// in half canvas heights, at their furthest on screen as the church turns and follows the pointer.
// Perspective stretches both a little as the church grows; these cover the largest desktop fit.
const REACH_UP = 1.3;
const REACH_DOWN = 1.17;

/** Height of the fixed header, which shrinks on small screens. */
function headerHeight(): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 84;
}

/** Height of PageHero's bottom curve (`.hero-edge`) above the canvas bottom at a fraction of its width. */
function curveHeight(at: number): number {
  return 33 + 144 * at * (1 - at);
}

/**
 * Largest scale at which the whole church, cross included, fits between the header and the hero's
 * bottom curve, and the height (world units) that lines it up with that room.
 */
function useChurchFit(): { scale: number; y: number } {
  // Any resize can cross the breakpoint where the header shrinks, so react to width changes too.
  const size = useThree((state) => state.size);
  const viewportHeight = useThree((state) => state.viewport.height);
  const frame = useContext(FrameContext);
  const widthFit = useFit(5.4);

  const height = Math.max(size.height, 1);
  const clearTop = headerHeight() + (frame.width < 1 ? SIDE_HEADER_GAP : FULL_HEADER_GAP);
  const clearBottom = curveHeight(frame.x) + CURVE_GAP;
  // Room above and below the point the origin is drawn at, in half canvas heights.
  const up = Math.max(0, (2 * (frame.y * height - clearTop)) / height);
  const down = Math.max(0, (2 * ((1 - frame.y) * height - clearBottom)) / height);

  const scale = Math.min(widthFit, (up + down) / (REACH_UP + REACH_DOWN));
  // Shares out whatever room is left when the width, not the height, limits the scale.
  const offset = (up - down) / 2 - ((REACH_UP - REACH_DOWN) / 2) * scale;
  return { scale, y: (offset * viewportHeight) / 2 };
}

const trees: [number, number, number][] = [
  [-1.55, -1.2, 0.95],
  [-1.75, -1.2, -0.55],
  [1.6, -1.2, -0.9],
  [1.7, -1.2, 0.55],
  [0.2, -1.2, -1.85],
];

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.3, 6]} />
        <meshStandardMaterial color="#4a3020" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.3, 0.75, 7]} />
        <meshStandardMaterial color="#1f5a44" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

function SideWindows({ side }: { side: 1 | -1 }) {
  return (
    <>
      {[-1, -0.2, 0.6].map((z) => (
        <mesh key={z} position={[side * 0.81, -0.62, z]}>
          <boxGeometry args={[0.02, 0.46, 0.22]} />
          <meshStandardMaterial color={windowGlow} emissive={windowGlow} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

export function ChurchScene() {
  const root = useRef<Group>(null);
  const turntable = useRef<Group>(null);
  // Width alone would let the church grow until its cross rises past the top of the hero.
  const { scale, y } = useChurchFit();

  // Pitching with the pointer would tip the cross or the base out of that room, so it only turns.
  useParallax(root, 0.25, 0);
  useTicker((_, delta) => {
    if (turntable.current) turntable.current.rotation.y += delta * 0.2;
  });

  return (
    <group ref={root} position={[0, y, 0]} scale={scale}>
      <Glow scale={7} opacity={0.35} position={[0, 0.2, -1.5]} />
      <group rotation={[0.24, 0, 0]} position={[0, -0.1, 0]}>
        <group ref={turntable} rotation={[0, -0.6, 0]}>
          <mesh position={[0, -1.35, 0]}>
            <cylinderGeometry args={[2.3, 2.05, 0.3, 64]} />
            <meshStandardMaterial color={palette.ink} roughness={0.55} metalness={0.3} />
          </mesh>
          <mesh position={[0, -1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.3, 0.025, 8, 128]} />
            <GoldMaterial />
          </mesh>

          <mesh position={[0, -0.625, -0.2]}>
            <boxGeometry args={[1.6, 1.15, 2.4]} />
            <meshStandardMaterial color={wall} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.275, -0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.65]}>
            <cylinderGeometry args={[1, 1, 2.6, 3]} />
            <meshStandardMaterial color={roof} roughness={0.45} metalness={0.2} flatShading />
          </mesh>
          <SideWindows side={1} />
          <SideWindows side={-1} />

          <mesh position={[0, -0.05, 1.3]}>
            <boxGeometry args={[0.8, 2.3, 0.8]} />
            <meshStandardMaterial color={wall} roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.7, 1.3]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.62, 1.2, 4]} />
            <meshStandardMaterial color={roof} roughness={0.45} metalness={0.2} flatShading />
          </mesh>
          <group position={[0, 2.5, 1.3]}>
            <mesh>
              <boxGeometry args={[0.07, 0.42, 0.07]} />
              <GoldMaterial />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <boxGeometry args={[0.27, 0.07, 0.07]} />
              <GoldMaterial />
            </mesh>
            <Glow scale={0.9} opacity={0.7} />
          </group>
          <mesh position={[0, -0.9, 1.71]}>
            <boxGeometry args={[0.38, 0.6, 0.04]} />
            <meshStandardMaterial color="#3b2615" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.45, 1.711]}>
            <circleGeometry args={[0.17, 32]} />
            <meshStandardMaterial color={windowGlow} emissive={windowGlow} emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.85, 1.711]}>
            <planeGeometry args={[0.22, 0.32]} />
            <meshStandardMaterial color={windowGlow} emissive={windowGlow} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <Glow scale={1.6} opacity={0.35} color={palette.ember} position={[0, 0.45, 1.9]} />

          {trees.map((position) => (
            <Tree key={position.join()} position={position} />
          ))}
        </group>
      </group>
      <Particles count={90} radius={2.8} height={3.4} size={0.06} speed={0.12} color="#ffd27a" seed={9} />
    </group>
  );
}
