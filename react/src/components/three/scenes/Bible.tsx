import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace, type Group, type Mesh } from 'three';
import { Glow, Particles, random, useFit, useParallax, useTicker } from '../shared';

const pageWidth = 1.5;
const pageDepth = 2.1;
const pageTop = 0.19;

function pageTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#fbf3df';
    context.fillRect(0, 0, 256, 360);
    const next = random(21);
    context.fillStyle = 'rgba(60, 45, 30, 0.35)';
    for (const column of [24, 136]) {
      for (let y = 30; y < 336; y += 11) {
        context.fillRect(column, y, 70 + next() * 26, 3);
      }
    }
    context.fillStyle = '#b8862b';
    context.fillRect(24, 26, 16, 18);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function curvedPage(): PlaneGeometry {
  const geometry = new PlaneGeometry(pageWidth, pageDepth, 24, 1);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(pageWidth / 2, 0, 0);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / pageWidth;
    position.setY(i, Math.sin(u * Math.PI) * 0.07 + u * 0.02);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const smooth = (value: number) => value * value * (3 - 2 * value);

export function BibleScene() {
  const root = useRef<Group>(null);
  const flipper = useRef<Mesh>(null);
  const scale = useFit(4.4);
  const assets = useMemo(() => {
    const flip = new PlaneGeometry(pageWidth, pageDepth, 18, 1);
    const position = flip.getAttribute('position');
    const base = Array.from({ length: position.count }, (_, i) => ({
      u: (position.getX(i) + pageWidth / 2) / pageWidth,
      z: -position.getY(i),
    }));
    return { page: curvedPage(), flip, base, texture: pageTexture() };
  }, []);

  useEffect(
    () => () => {
      assets.page.dispose();
      assets.flip.dispose();
      assets.texture.dispose();
    },
    [assets]
  );

  useParallax(root, 0.3);
  useTicker((time) => {
    const mesh = flipper.current;
    if (!mesh) return;
    const cycle = (time % 4.8) / 4.8;
    const progress = smooth(Math.min(cycle / 0.55, 1));
    const theta = 0.1 + progress * (Math.PI - 0.2);
    const lag = Math.sin(progress * Math.PI) * 0.75;
    const position = assets.flip.getAttribute('position');
    assets.base.forEach(({ u, z }, i) => {
      const angle = theta - lag * u * u;
      const distance = u * pageWidth;
      position.setXYZ(i, Math.cos(angle) * distance, pageTop + 0.03 + Math.sin(angle) * distance, z);
    });
    position.needsUpdate = true;
    assets.flip.computeVertexNormals();
    mesh.visible = cycle < 0.6;
  });

  return (
    <group ref={root} scale={scale}>
      <Glow scale={6} opacity={0.4} position={[0, 0.4, -1]} />
      <group rotation={[0.9, 0, 0]} position={[0, -0.35, 0]}>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.82, 0, 0]}>
              <boxGeometry args={[1.66, 0.06, 2.3]} />
              <meshStandardMaterial color="#5b1a1f" roughness={0.55} metalness={0.1} />
            </mesh>
            <mesh position={[side * 0.78, 0.11, 0]}>
              <boxGeometry args={[1.52, 0.16, pageDepth]} />
              <meshStandardMaterial color="#efe2bf" roughness={0.8} emissive="#b8862b" emissiveIntensity={0.08} />
            </mesh>
            <mesh geometry={assets.page} position={[0, pageTop, 0]} scale={[side, 1, 1]}>
              <meshStandardMaterial map={assets.texture} side={DoubleSide} roughness={0.9} />
            </mesh>
          </group>
        ))}
        <mesh ref={flipper} geometry={assets.flip}>
          <meshStandardMaterial map={assets.texture} side={DoubleSide} roughness={0.9} />
        </mesh>
        <mesh position={[0.25, 0.02, 1.25]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.1, 0.01, 0.5]} />
          <meshStandardMaterial color="#9d1c2c" roughness={0.6} />
        </mesh>
        <Glow scale={2.6} opacity={0.6} color="#fff2c4" position={[0, 0.7, 0]} />
        <Particles count={110} radius={1.3} height={2.8} speed={0.35} size={0.06} seed={13} position={[0, 1.4, 0]} />
      </group>
    </group>
  );
}
