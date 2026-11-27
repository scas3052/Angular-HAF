import { useMemo, type CSSProperties } from 'react';
import { cn } from '../../lib/cn';
import './fx.css';

function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function Starfield({ count = 60, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
  const stars = useMemo(() => {
    const next = random(seed);
    return Array.from({ length: count }, (_, index) => ({
      index,
      left: next() * 100,
      top: next() * 100,
      size: 1 + next() * 2.2,
      delay: next() * 6,
      duration: 3 + next() * 5,
      opacity: 0.35 + next() * 0.65,
    }));
  }, [count, seed]);

  return (
    <div className={cn('starfield', className)} aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.index}
          style={
            {
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
              '--star-opacity': star.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
