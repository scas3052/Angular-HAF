import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import './fx.css';

export function ShinyText({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('shiny-text', className)}>{children}</span>;
}
