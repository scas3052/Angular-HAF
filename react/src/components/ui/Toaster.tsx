import { useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { dismiss, getToasts, subscribe, type ToastKind } from '../../lib/toast';
import { site } from '../../content/site';
import { useLang } from '../../lib/lang';
import './ui.css';

const icons: Record<ToastKind, string> = {
  info: 'fa-circle-info',
  success: 'fa-circle-check',
  error: 'fa-triangle-exclamation',
};

export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getToasts, getToasts);
  const lang = useLang();

  return (
    <div className="toaster" aria-live="polite">
      <AnimatePresence>
        {toasts.map((item) => (
          <motion.div
            key={item.id}
            layout
            className={`toast toast-${item.kind}`}
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -60, scale: 0.92, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <i className={`fas ${icons[item.kind]} toast-icon`} aria-hidden="true" />
            <p className="toast-message">{item.message}</p>
            <button type="button" className="toast-close" aria-label={site[lang].shell.dismiss} onClick={() => dismiss(item.id)}>
              <i className="fas fa-xmark" aria-hidden="true" />
            </button>
            <motion.span
              className="toast-timer"
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 5, ease: 'linear' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
