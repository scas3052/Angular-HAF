import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import './fx.css';

interface MarqueeProps {
  children: ReactNode;
  seconds?: number;
  reverse?: boolean;
  className?: string;
}

export function Marquee({ children, seconds = 40, reverse = false, className }: MarqueeProps) {
  return (
    <div
      className={cn('marquee', reverse && 'is-reverse', className)}
      style={{ '--marquee-duration': `${seconds}s` } as CSSProperties}
    >
      <div className="marquee-track">
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
