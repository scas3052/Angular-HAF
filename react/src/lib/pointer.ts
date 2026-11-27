/**
 * Pointer position normalised to -1..1 (y up) across the whole window. 3D scenes read it every
 * frame so they react to the cursor even though their canvases ignore pointer events.
 */
export const pointer = { x: 0, y: 0 };

let tracking = false;

export function trackPointer(): void {
  if (tracking) return;
  tracking = true;
  window.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
    },
    { passive: true }
  );
}
