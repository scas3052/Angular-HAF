import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type RefObject,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import { PerspectiveCamera, getConsoleFunction, setConsoleFunction } from 'three';
import { trackPointer } from '../../lib/pointer';
import { cn } from '../../lib/cn';
import { Environment } from './Environment';
import type { SceneKey } from './SceneCanvas';
import { FrameContext, type Frame } from './shared';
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

/** Shifts the lens so the scene stays centred on its column while the canvas bleeds past it. */
function Focus() {
  const { x, y } = useContext(FrameContext);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || !width || !height) return;
    if (x === 0.5 && y === 0.5) camera.clearViewOffset();
    else camera.setViewOffset(width, height, width * (0.5 - x), height * (0.5 - y), width, height);
    invalidate();
  }, [camera, width, height, x, y, invalidate]);

  return null;
}

const centred: Frame = { x: 0.5, y: 0.5, width: 1 };
const round = (value: number) => Math.round(value * 1e4) / 1e4;

/** Locates the parent column inside the stage; offset metrics ignore the stage's intro scale. */
function useStageFrame(ref: RefObject<HTMLDivElement | null>): Frame {
  const [frame, setFrame] = useState(centred);

  useLayoutEffect(() => {
    const stage = ref.current;
    const column = stage?.parentElement;
    if (!stage || !column) return;

    const measure = () => {
      if (!stage.offsetWidth || !stage.offsetHeight) return;
      const next = {
        x: round((column.clientWidth / 2 - stage.offsetLeft) / stage.offsetWidth),
        y: round((column.clientHeight / 2 - stage.offsetTop) / stage.offsetHeight),
        width: round(column.clientWidth / stage.offsetWidth),
      };
      setFrame((current) =>
        current.x === next.x && current.y === next.y && current.width === next.width ? current : next
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(column);
    return () => observer.disconnect();
  }, [ref]);

  return frame;
}

interface StageProps {
  scene: SceneKey;
  active: boolean;
}

export default function Stage({ scene, active }: StageProps) {
  const reduced = useReducedMotion() === true;
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useStageFrame(stage);
  const Scene = scenes[scene];

  useEffect(trackPointer, []);

  return (
    <div
      ref={stage}
      className={cn('scene-stage', ready && 'is-ready')}
      style={{ transformOrigin: `${frame.x * 100}% ${frame.y * 100}%` }}
    >
      <Canvas
        frameloop={active ? (reduced ? 'demand' : 'always') : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        resize={{ offsetSize: true }}
        style={{ pointerEvents: 'none' }}
        onCreated={() => setReady(true)}
      >
        <FrameContext value={frame}>
          <Invalidate signal={`${active}-${reduced}`} />
          <Focus />
          <Environment intensity={scene === 'candle' ? 0.25 : 0.75} dim={scene === 'candle'} />
          <Scene />
        </FrameContext>
      </Canvas>
    </div>
  );
}
