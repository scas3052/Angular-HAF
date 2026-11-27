import type { PointerEvent } from 'react';

/** Exposes the mouse position inside an element as `--mx`/`--my` for CSS spotlight effects. */
export function spotlight(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== 'mouse') return;
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  target.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  target.style.setProperty('--my', `${event.clientY - rect.top}px`);
}
