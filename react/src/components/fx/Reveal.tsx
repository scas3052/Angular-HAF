import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export const revealViewport = { once: true, amount: 0.15, margin: '0px 0px -6% 0px' } as const;

const easeOut = [0.22, 1, 0.36, 1] as const;

export function revealProps(delay = 0, y = 36) {
  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0, transition: { duration: 0.85, delay, ease: easeOut } },
    viewport: revealViewport,
  } as const;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className, delay = 0, y = 36 }: RevealProps) {
  return (
    <motion.div className={className} {...revealProps(delay, y)}>
      {children}
    </motion.div>
  );
}
