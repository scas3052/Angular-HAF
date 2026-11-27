import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { site } from '../../content/site';
import { useLang } from '../../lib/lang';
import { smooth } from '../../lib/scroll';

export function BackToTop() {
  const lang = useLang();
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > 600));

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="back-to-top"
          type="button"
          className="back-to-top"
          aria-label={site[lang].shell.backToTop}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => window.scrollTo({ top: 0, behavior: smooth() })}
        >
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="21" className="ring-track" />
            <motion.circle cx="24" cy="24" r="21" className="ring-fill" style={{ pathLength: progress }} />
          </svg>
          <i className="fas fa-arrow-up" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
