import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { cn } from '../../lib/cn';
import { useModal } from '../../lib/focus';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

/** Animated dialog rendered into <body>. Children render their own close button with `data-autofocus`. */
export function Modal({ open, ...panel }: ModalProps) {
  return createPortal(<AnimatePresence>{open && <ModalPanel key="modal" {...panel} />}</AnimatePresence>, document.body);
}

function ModalPanel({ onClose, label, labelledBy, className, children }: Omit<ModalProps, 'open'>) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, useIsPresent(), onClose);

  return (
    <motion.div
      className={cn('modal-root', className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="modal-backdrop" aria-hidden="true" onClick={onClose} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="modal-panel"
        initial={{ opacity: 0, y: 48, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
