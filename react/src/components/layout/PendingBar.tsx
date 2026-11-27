import { AnimatePresence, motion } from 'motion/react';
import { useNavigation } from 'react-router';
import { site } from '../../content/site';
import { useLang } from '../../lib/lang';

export function PendingBar() {
  const navigation = useNavigation();
  const lang = useLang();
  const busy = navigation.state !== 'idle';

  return (
    <AnimatePresence>
      {busy && (
        <motion.div
          key="pending"
          className="pending-bar"
          role="progressbar"
          aria-label={site[lang].shell.loading}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{
            scaleX: 0.9,
            opacity: 1,
            transition: { scaleX: { duration: 6, ease: [0.1, 0.7, 0.2, 1] }, opacity: { duration: 0.2, delay: 0.12 } },
          }}
          exit={{
            scaleX: 1,
            opacity: 0,
            transition: { scaleX: { duration: 0.25 }, opacity: { duration: 0.3, delay: 0.2 } },
          }}
        />
      )}
    </AnimatePresence>
  );
}
