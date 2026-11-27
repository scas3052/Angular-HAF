import { useEffect, useState, type ComponentType } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import { getConsoleFunction, setConsoleFunction } from 'three';
import { trackPointer } from '../../lib/pointer';
import { cn } from '../../lib/cn';
import { Environment } from './Environment';
import type { SceneKey } from './SceneCanvas';
import { CrossScene } from './scenes/Cross';
import { ChurchScene } from './scenes/Church';
import { BibleScene } from './scenes/Bible';
import { BooksScene } from './scenes/Books';
import { CandleScene } from './scenes/Candle';
import { GalleryRingScene } from './scenes/GalleryRing';
import { HaloScene } from './scenes/Halo';

// r3f still constructs THREE.Clock, which three r18x reports as deprecated on every canvas.
const forward = getConsoleFunction() as ReturnType<typeof getConsoleFunction> | null;
setConsoleFunction((type, message, ...params) => {
  if (message.startsWith('THREE.Clock')) return;
  if (forward) forward(type, message, ...params);
  else console[type](message, ...params);
});

const scenes: Record<SceneKey, ComponentType> = {
  cross: CrossScene,
  church: ChurchScene,
  bible: BibleScene,
  books: BooksScene,
  candle: CandleScene,
  gallery: GalleryRingScene,
  halo: HaloScene,
};

function Invalidate({ signal }: { signal: string }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [signal, invalidate]);
  return null;
}

interface StageProps {
  scene: SceneKey;
  active: boolean;
}

export default function Stage({ scene, active }: StageProps) {
  const reduced = useReducedMotion() === true;
  const [ready, setReady] = useState(false);
  const Scene = scenes[scene];

  useEffect(trackPointer, []);

  return (
    <div className={cn('scene-stage', ready && 'is-ready')}>
      <Canvas
        frameloop={active ? (reduced ? 'demand' : 'always') : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
      >
        <Invalidate signal={`${active}-${reduced}`} />
        <Environment intensity={scene === 'candle' ? 0.25 : 0.75} dim={scene === 'candle'} />
        <Scene />
      </Canvas>
    </div>
  );
}
