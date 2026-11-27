import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Aurora } from '../fx/Aurora';
import { Starfield } from '../fx/Starfield';
import { SplitText } from '../fx/SplitText';
import { SceneCanvas, type SceneKey } from '../three/SceneCanvas';
import { cn } from '../../lib/cn';
import './hero.css';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  text?: string;
  scene?: SceneKey;
  children?: ReactNode;
  className?: string;
}

const easeOut = [0.22, 1, 0.36, 1] as const;

export function PageHero({ eyebrow, title, text, scene, children, className }: PageHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} className={cn('page-hero', scene && 'has-scene', className)}>
      <Aurora />
      <Starfield count={70} />
      {scene && (
        <motion.div className="page-hero-scene" style={{ y: sceneY }}>
          <SceneCanvas scene={scene} />
        </motion.div>
      )}
      <motion.div className="container page-hero-content" style={{ y: contentY, opacity: contentOpacity }}>
        <div className="page-hero-inner">
          {eyebrow && (
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.55, duration: 0.7, ease: easeOut } }}
            >
              {eyebrow}
            </motion.p>
          )}
          <SplitText as="h1" className="page-hero-title" text={title} delay={0.65} />
          {text && (
            <motion.p
              className="page-hero-text"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.95, duration: 0.8, ease: easeOut } }}
            >
              {text}
            </motion.p>
          )}
          {children && (
            <motion.div
              className="page-hero-actions"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 1.1, duration: 0.8, ease: easeOut } }}
            >
              {children}
            </motion.div>
          )}
        </div>
      </motion.div>
      <div className="scroll-cue" aria-hidden="true">
        <span />
      </div>
      <svg className="hero-edge" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,80 L0,46 Q720,-26 1440,46 L1440,80 Z" />
      </svg>
    </section>
  );
}
