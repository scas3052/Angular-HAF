import { cn } from '../../lib/cn';
import './fx.css';

export function Aurora({ className }: { className?: string }) {
  return (
    <div className={cn('aurora', className)} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
