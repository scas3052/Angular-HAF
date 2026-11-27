import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { neutral } from '../../content/site';
import { emblemImage } from '../../lib/media';
import { Aurora } from '../../components/fx/Aurora';
import { Starfield } from '../../components/fx/Starfield';
import { SplitText } from '../../components/fx/SplitText';
import './splash.css';

const ease = [0.22, 1, 0.36, 1] as const;

export default function SplashPage() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const duration = reduced ? 1.2 : 2.8;

  useEffect(() => {
    const timer = setTimeout(() => void navigate('/language', { replace: true }), duration * 1000);
    return () => clearTimeout(timer);
  }, [navigate, duration]);

  return (
    <div className="splash" role="status">
      <Aurora />
      <Starfield count={110} seed={3} />
      <div className="splash-beams" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="splash-core">
        <motion.div
          className="splash-emblem"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.55, rotate: -25, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, ease }}
        >
          <span className="splash-ring" />
          <span className="splash-ring splash-ring-2" />
          <span className="splash-glow" />
          <img src={emblemImage} alt="" width={160} height={160} />
        </motion.div>
        <SplitText as="p" className="splash-title" text={neutral.splash} delay={0.5} stagger={0.03} />
        <div className="splash-bar" aria-hidden="true">
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: duration - 0.15, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
