import { motion } from 'motion/react';
import { emblemImage } from '../../lib/media';

export function BootFallback() {
  return (
    <div id="boot" aria-hidden="true">
      <img src={emblemImage} alt="" />
    </div>
  );
}

export function BootOverlay() {
  return (
    <motion.div
      id="boot"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
    >
      <img src={emblemImage} alt="" />
    </motion.div>
  );
}
