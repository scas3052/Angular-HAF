import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { BootOverlay } from './Boot';
import { PendingBar } from './PendingBar';
import { Toaster } from '../ui/Toaster';
import { applySeo } from '../../lib/seo';
import { langFromSlug } from '../../lib/lang';
import { savedScroll } from '../../lib/scroll';
import './layout.css';

const FONT_TIMEOUT_MS = 1200;

function loadFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  const loads = Promise.all([
    document.fonts.load('700 1em Cinzel'),
    document.fonts.load('400 1em Alegreya'),
    document.fonts.load('700 1em "Playfair Display"'),
    document.fonts.load('400 1em "Great Vibes"'),
    document.fonts.load('400 1em Ramabhadra', String.fromCharCode(0x0c05)),
    document.fonts.load('400 1em "Anek Telugu"', String.fromCharCode(0x0c05)),
  ]).then(
    () => undefined,
    () => undefined,
  );
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
  return Promise.race([loads, timeout]);
}

let fontsReady = false;
let fontsPromise: Promise<void> | null = null;

function whenFontsReady(): Promise<void> {
  fontsPromise ??= loadFonts().then(() => {
    fontsReady = true;
  });
  return fontsPromise;
}

function firstSegment(pathname: string): string {
  return pathname.split('/').filter(Boolean)[0] ?? '';
}

function sectionKey(pathname: string): string {
  const first = firstSegment(pathname);
  if (!first) return 'splash';
  if (first === 'language') return 'language';
  return `site:${first}`;
}

export function RootShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(fontsReady);

  useEffect(() => {
    if (ready) return;
    let alive = true;
    void whenFontsReady().then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [ready]);

  useLayoutEffect(() => {
    const key = location.key;
    return () => {
      savedScroll.set(key, window.scrollY);
    };
  }, [location.key]);

  useEffect(() => {
    applySeo(location.pathname);
    if (!langFromSlug(firstSegment(location.pathname))) document.documentElement.lang = 'en';
  }, [location.pathname]);

  const section = sectionKey(location.pathname);
  const isSite = section.startsWith('site:');

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{!ready && <BootOverlay key="boot" />}</AnimatePresence>
      {ready && (
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            className="section-frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } }}
            exit={{
              opacity: 0,
              transition: { duration: 0.4, ease: 'easeIn', delay: isSite && !reduced ? 0.55 : 0 },
            }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      )}
      <PendingBar />
      <Toaster />
    </MotionConfig>
  );
}
