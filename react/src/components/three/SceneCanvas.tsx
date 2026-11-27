import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '../layout/ErrorBoundary';
import { hasWebGL } from '../../lib/webgl';
import { cn } from '../../lib/cn';
import './three.css';

export type SceneKey = 'cross' | 'church' | 'bible' | 'books' | 'candle' | 'gallery' | 'halo';

// three.js is only downloaded once a scene scrolls near the viewport.
const Stage = lazy(() => import('./Stage'));

interface SceneCanvasProps {
  scene: SceneKey;
  className?: string;
}

export function SceneCanvas({ scene, className }: SceneCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [webgl] = useState(hasWebGL);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || !webgl) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
          if (entry.isIntersecting) setSeen(true);
        }
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [webgl]);

  return (
    <div ref={ref} className={cn('scene-canvas', `scene-${scene}`, className)} aria-hidden="true">
      <div className="scene-glow" />
      {webgl && seen && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Stage scene={scene} active={visible} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
