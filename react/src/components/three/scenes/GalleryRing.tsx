import { Suspense, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { SRGBColorSpace, TextureLoader, type Group } from 'three';
import { galleryImages } from '../../../content';
import { gallerySized } from '../../../lib/media';
import { Glow, GoldMaterial, Particles, useFit, useNudge, useParallax, useTicker } from '../shared';

const radius = 2.6;
const frameHeight = 1;
const picks = galleryImages.filter((_, index) => index % 3 === 0).slice(0, 8);
const urls = picks.map((image) => gallerySized(image.src, 480));

function Photos() {
  const textures = useLoader(TextureLoader, urls);
  for (const texture of textures) texture.colorSpace = SRGBColorSpace;

  return (
    <>
      {picks.map((image, index) => {
        const angle = (index / picks.length) * Math.PI * 2;
        const width = frameHeight * Math.min(Math.max(image.width / image.height, 0.72), 1.55);
        return (
          <group key={image.src} position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]} rotation={[0, angle, 0]}>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[width + 0.09, frameHeight + 0.09, 0.03]} />
              <GoldMaterial roughness={0.3} />
            </mesh>
            <mesh>
              <planeGeometry args={[width, frameHeight]} />
              <meshBasicMaterial map={textures[index]} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

export function GalleryRingScene() {
  const root = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const scale = useFit(6.6);
  const nudge = useNudge(0.14, scale);

  useParallax(root, 0.2);
  useTicker((time, delta) => {
    if (!ring.current) return;
    ring.current.rotation.y += delta * 0.16;
    ring.current.position.y = Math.sin(time * 0.7) * 0.06;
  });

  return (
    <group ref={root} position={[nudge, 0, 0]} scale={scale}>
      <Glow scale={7} opacity={0.35} />
      <group rotation={[0.16, 0, 0]} position={[0, 0.1, -0.6]}>
        <group ref={ring}>
          <Suspense fallback={null}>
            <Photos />
          </Suspense>
        </group>
        <mesh position={[0, -0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.018, 8, 180]} />
          <GoldMaterial />
        </mesh>
      </group>
      <Particles count={130} radius={2.6} height={4.2} seed={29} />
    </group>
  );
}
