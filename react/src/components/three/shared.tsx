import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  CanvasTexture,
  SRGBColorSpace,
  type BufferAttribute,
  type Group,
  type Object3D,
  type Points,
} from 'three';
import { pointer } from '../../lib/pointer';

export const palette = {
  gold: '#f5c451',
  goldDeep: '#b8862b',
  ink: '#141b3d',
  cream: '#fbf8f1',
  violet: '#8c96ff',
  ember: '#ffb347',
} as const;

/** r3f's clock restarts whenever the frameloop changes, so scenes keep their own clamped time. */
export function useTicker(callback: (time: number, delta: number) => void): void {
  const time = useRef(0);
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    time.current += step;
    callback(time.current, step);
  });
}

/** Eases an object's rotation towards the window pointer; `tilt` scales the up/down pitch. */
export function useParallax(ref: RefObject<Object3D | null>, strength = 0.3, tilt = 0.5): void {
  useFrame((_, delta) => {
    const target = ref.current;
    if (!target) return;
    const k = 1 - Math.exp(-Math.min(delta, 0.05) * 2.5);
    target.rotation.y += (pointer.x * strength - target.rotation.y) * k;
    target.rotation.x += (-pointer.y * strength * tilt - target.rotation.x) * k;
  });
}

/** Centre and width of the scene's layout column, as fractions of a canvas that may bleed past it. */
export interface Frame {
  x: number;
  y: number;
  width: number;
}

export const FrameContext = createContext<Frame>({ x: 0.5, y: 0.5, width: 1 });

/** Scale factor that keeps a model of the given world width inside narrow columns. */
export function useFit(width: number): number {
  const viewportWidth = useThree((state) => state.viewport.width);
  const frame = useContext(FrameContext);
  return Math.min(1, (viewportWidth * frame.width) / width);
}

/**
 * Rightward shift (world units at full scale) applied only while the scene sits in a side column,
 * trading spare room at the screen edge for a clear gutter beside the text on its left.
 */
export function useNudge(offset: number, scale: number): number {
  const frame = useContext(FrameContext);
  return frame.width < 1 ? offset * scale : 0;
}

export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

let sprite: CanvasTexture | null = null;

export function glowTexture(): CanvasTexture {
  if (sprite) return sprite;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.75)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.18)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  sprite = new CanvasTexture(canvas);
  sprite.colorSpace = SRGBColorSpace;
  return sprite;
}

interface GlowProps {
  color?: string;
  scale?: number;
  opacity?: number;
  position?: [number, number, number];
}

/** Additive sprite that fakes bloom around bright objects. */
export function Glow({ color = palette.gold, scale = 3, opacity = 0.6, position }: GlowProps) {
  return (
    <sprite scale={[scale, scale, 1]} position={position}>
      <spriteMaterial
        map={glowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

interface ParticlesProps {
  count?: number;
  radius?: number;
  height?: number;
  size?: number;
  speed?: number;
  color?: string;
  seed?: number;
  position?: [number, number, number];
}

/** Softly rising motes of light. */
export function Particles({
  count = 120,
  radius = 3,
  height = 4,
  size = 0.07,
  speed = 0.2,
  color = palette.gold,
  seed = 1,
  position,
}: ParticlesProps) {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const next = random(seed);
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = next() * Math.PI * 2;
      const distance = radius * (0.25 + next() * 0.75);
      array[i * 3] = Math.cos(angle) * distance;
      array[i * 3 + 1] = (next() - 0.5) * height;
      array[i * 3 + 2] = Math.sin(angle) * distance * 0.7;
    }
    return array;
  }, [count, radius, height, seed]);

  useTicker((_, delta) => {
    const points = ref.current;
    if (!points) return;
    const attribute = points.geometry.getAttribute('position') as BufferAttribute;
    const array = attribute.array as Float32Array;
    for (let i = 1; i < array.length; i += 3) {
      array[i] += delta * speed * (0.6 + ((i * 7) % 5) * 0.12);
      if (array[i] > height / 2) array[i] = -height / 2;
    }
    attribute.needsUpdate = true;
    points.rotation.y += delta * 0.04;
  });

  return (
    <points ref={ref} position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        color={color}
        size={size}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

interface FloatProps {
  children: ReactNode;
  speed?: number;
  amplitude?: number;
  tilt?: number;
  phase?: number;
}

export function Float({ children, speed = 1, amplitude = 0.12, tilt = 0.08, phase = 0 }: FloatProps) {
  const ref = useRef<Group>(null);
  useTicker((time) => {
    const group = ref.current;
    if (!group) return;
    const t = time * speed + phase;
    group.position.y = Math.sin(t) * amplitude;
    group.rotation.z = Math.sin(t * 0.7) * tilt;
    group.rotation.x = Math.cos(t * 0.5) * tilt * 0.6;
  });
  return <group ref={ref}>{children}</group>;
}

interface GoldProps {
  color?: string;
  roughness?: number;
  emissive?: number;
}

export function GoldMaterial({ color = palette.gold, roughness = 0.22, emissive = 0.22 }: GoldProps) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={1}
      roughness={roughness}
      emissive={palette.goldDeep}
      emissiveIntensity={emissive}
    />
  );
}

interface OrbitRingProps {
  radius: number;
  rotation?: [number, number, number];
  speed?: number;
  color?: string;
  opacity?: number;
  thickness?: number;
  beads?: number;
}

/** A thin glowing ring with beads of light travelling along it. */
export function OrbitRing({
  radius,
  rotation,
  speed = 0.2,
  color = palette.gold,
  opacity = 0.5,
  thickness = 0.014,
  beads = 3,
}: OrbitRingProps) {
  const spin = useRef<Group>(null);
  useTicker((_, delta) => {
    if (spin.current) spin.current.rotation.z += delta * speed;
  });
  return (
    <group rotation={rotation}>
      <group ref={spin}>
        <mesh>
          <torusGeometry args={[radius, thickness, 10, 220]} />
          <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
        </mesh>
        {Array.from({ length: beads }, (_, index) => {
          const angle = (index / beads) * Math.PI * 2;
          return (
            <group key={index} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}>
              <mesh>
                <sphereGeometry args={[thickness * 3.5, 16, 16]} />
                <meshBasicMaterial color="#fff6d6" toneMapped={false} />
              </mesh>
              <Glow color={color} scale={thickness * 36} opacity={0.9} />
            </group>
          );
        })}
      </group>
    </group>
  );
}
