import { useRef } from 'react';
import type { Group } from 'three';
import { Float, Glow, GoldMaterial, Particles, palette, useFit, useNudge, useParallax, useTicker } from '../shared';

const covers = ['#7a1f2b', '#1f3b73', '#245c47', '#5a2a6e', '#8a4b1c', '#2b2f5c'];
const radius = 1.9;

function Book({ color, height }: { color: string; height: number }) {
  return (
    <group>
      {[0.12, -0.12].map((z) => (
        <mesh key={z} position={[0, 0, z]}>
          <boxGeometry args={[0.95, height, 0.035]} />
          <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[-0.46, 0, 0]}>
        <boxGeometry args={[0.05, height, 0.275]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0.02, 0, 0]}>
        <boxGeometry args={[0.88, height - 0.06, 0.21]} />
        <meshStandardMaterial color="#f4ead2" roughness={0.85} />
      </mesh>
      {[0.32, -0.32].map((y) => (
        <mesh key={y} position={[-0.485, y * height, 0]}>
          <boxGeometry args={[0.012, 0.035, 0.28]} />
          <GoldMaterial />
        </mesh>
      ))}
      <group position={[0.02, 0.08, 0.14]}>
        <mesh>
          <boxGeometry args={[0.06, 0.38, 0.012]} />
          <GoldMaterial emissive={0.4} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.24, 0.06, 0.012]} />
          <GoldMaterial emissive={0.4} />
        </mesh>
      </group>
      <mesh position={[0.02, 0, 0.138]}>
        <planeGeometry args={[0.78, height - 0.16]} />
        <meshBasicMaterial color={palette.gold} wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export function BooksScene() {
  const root = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const items = useRef<(Group | null)[]>([]);
  const scale = useFit(5.4);
  const nudge = useNudge(0.1, scale);

  useParallax(root, 0.25);
  useTicker((time, delta) => {
    if (ring.current) ring.current.rotation.y += delta * 0.28;
    items.current.forEach((item, index) => {
      if (!item) return;
      item.position.y = Math.sin(time * 1.1 + index * 1.3) * 0.14;
      item.rotation.z = Math.sin(time * 0.8 + index) * 0.06;
    });
  });

  return (
    <group ref={root} position={[nudge, 0, 0]} scale={scale}>
      <Glow scale={6.5} opacity={0.4} />
      <Glow scale={2.2} opacity={0.6} color="#fff2c4" />
      <group rotation={[0.22, 0, 0]}>
        <group ref={ring}>
          {covers.map((color, index) => {
            const angle = (index / covers.length) * Math.PI * 2;
            return (
              <group key={color} position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]} rotation={[0, angle, 0]}>
                <group
                  ref={(node) => {
                    items.current[index] = node;
                  }}
                >
                  <Book color={color} height={1.15 + (index % 3) * 0.1} />
                </group>
              </group>
            );
          })}
        </group>
        <mesh position={[0, -0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.02, 8, 160]} />
          <GoldMaterial />
        </mesh>
        <Float speed={1.2} amplitude={0.1}>
          <mesh>
            <octahedronGeometry args={[0.32, 0]} />
            <GoldMaterial roughness={0.15} emissive={0.45} />
          </mesh>
        </Float>
      </group>
      <Particles count={120} radius={2.2} height={4} seed={17} />
    </group>
  );
}
