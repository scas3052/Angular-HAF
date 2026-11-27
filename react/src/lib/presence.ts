import { useIsPresent } from 'motion/react';
import { useRef } from 'react';

/**
 * Router hooks such as useLocation always report the newest location, so a section that is
 * animating out would re-render with the page it is being replaced by. This keeps the last
 * value seen while the component was still present.
 */
export function useFrozenWhilePresent<T>(value: T): T {
  const isPresent = useIsPresent();
  const frozen = useRef(value);
  if (isPresent) frozen.current = value;
  return frozen.current;
}
