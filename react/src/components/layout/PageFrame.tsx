import { Suspense, useLayoutEffect, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { emblemImage } from '../../lib/media';
import { savedScroll, scrollToElement } from '../../lib/scroll';

const curtainEase = [0.76, 0, 0.24, 1] as const;
const easeOut = [0.22, 1, 0.36, 1] as const;

export function PageFrame({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reduced = useReducedMotion();

  // Runs once when the page mounts, after the previous page has fully exited.
  useLayoutEffect(() => {
    let target: HTMLElement | null = null;
    if (location.hash.length > 1) {
      try {
        target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      } catch {
        target = null;
      }
    }
    if (target) {
      scrollToElement(target, 15, 'instant');
    } else {
      const saved = navigationType === 'POP' ? savedScroll.get(location.key) : undefined;
      window.scrollTo({ top: saved ?? 0, behavior: 'instant' });
    }
    if (navigationType === 'PUSH') document.getElementById('main-content')?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {!reduced && (
        <>
          <motion.div
            className="curtain curtain-gold"
            aria-hidden="true"
            initial={{ y: '0%' }}
            animate={{ y: '-125%', transition: { duration: 0.75, ease: curtainEase, delay: 0.18 } }}
            exit={{ y: ['125%', '0%'], transition: { duration: 0.5, ease: curtainEase } }}
          />
          <motion.div
            className="curtain curtain-ink"
            aria-hidden="true"
            initial={{ y: '0%' }}
            animate={{ y: '-125%', transition: { duration: 0.75, ease: curtainEase, delay: 0.05 } }}
            exit={{ y: ['125%', '0%'], transition: { duration: 0.5, ease: curtainEase, delay: 0.08 } }}
          >
            <img src={emblemImage} alt="" />
          </motion.div>
        </>
      )}
      <motion.div
        className="page-frame"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut, delay: reduced ? 0 : 0.25 } }}
        exit={{ opacity: 0, y: -24, transition: { duration: 0.35, ease: 'easeIn' } }}
      >
        <Suspense fallback={null}>{children}</Suspense>
      </motion.div>
    </>
  );
}
