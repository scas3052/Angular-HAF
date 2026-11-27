import { Link } from 'react-router';
import { motion, type Variants } from 'motion/react';
import { neutral } from '../../content/site';
import type { Lang } from '../../content';
import { emblemImage } from '../../lib/media';
import { pathFor } from '../../lib/lang';
import { preloadPage } from '../../lib/pages';
import { Aurora } from '../../components/fx/Aurora';
import { Starfield } from '../../components/fx/Starfield';
import { SplitText } from '../../components/fx/SplitText';
import { TiltCard } from '../../components/fx/TiltCard';
import { SceneCanvas } from '../../components/three/SceneCanvas';
import './language.css';

const ease = [0.22, 1, 0.36, 1] as const;

const options: { lang: Lang; icon: string; name: string; native: string }[] = [
  { lang: 'en', icon: 'fa-globe-americas', name: neutral.english, native: neutral.english },
  { lang: 'te', icon: 'fa-globe-asia', name: neutral.telugu, native: neutral.teluguNative },
];

const grid: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.9, staggerChildren: 0.15 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 160, damping: 20 } },
};

export default function LanguagePage() {
  return (
    <div className="entry">
      <div className="entry-sky" aria-hidden="true">
        <Aurora />
        <Starfield count={120} seed={11} />
        <div className="entry-scene">
          <SceneCanvas scene="halo" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1} className="entry-main">
        <motion.div
          className="entry-emblem"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease }}
        >
          <span className="entry-emblem-ring" />
          <img src={emblemImage} alt="" width={160} height={160} />
        </motion.div>
        <SplitText as="h1" className="entry-title" text={neutral.languageTitle} delay={0.25} />
        <motion.p
          className="entry-subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease }}
        >
          {neutral.languageSubtitle}
        </motion.p>
        <motion.ul className="language-grid" variants={grid} initial="hidden" animate="show">
          {options.map((option) => (
            <motion.li key={option.lang} variants={card}>
              <TiltCard className="language-card-wrap" max={12}>
                <Link
                  to={pathFor(option.lang)}
                  className="language-card"
                  onPointerEnter={() => void preloadPage('home', option.lang)}
                  onFocus={() => void preloadPage('home', option.lang)}
                >
                  <span className="language-icon" aria-hidden="true">
                    <i className={`fas ${option.icon}`} />
                  </span>
                  <span className="language-name">{option.name}</span>
                  <span className="language-native" lang={option.lang}>
                    {option.native}
                  </span>
                  <span className="language-arrow" aria-hidden="true">
                    <i className="fas fa-arrow-right" />
                  </span>
                </Link>
              </TiltCard>
            </motion.li>
          ))}
        </motion.ul>
      </main>
    </div>
  );
}
