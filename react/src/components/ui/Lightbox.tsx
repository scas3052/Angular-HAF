import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useIsPresent, type Variants } from 'motion/react';
import type { GalleryCopy, GalleryImage } from '../../content/types';
import { gallerySized, gallerySrcSet, lightboxSizes } from '../../lib/media';
import { Modal } from './Modal';

interface LightboxProps {
  images: GalleryImage[];
  index: number | null;
  onIndex: (index: number) => void;
  onClose: () => void;
  copy: GalleryCopy['lightbox'];
  altFor: (index: number) => string;
}

const largeWidths = [960, 1920] as const;

const slide: Variants = {
  enter: (direction: number) => ({ x: direction >= 0 ? '35%' : '-35%', opacity: 0, scale: 0.94 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({ x: direction >= 0 ? '-35%' : '35%', opacity: 0, scale: 0.94 })
};

export function Lightbox({ index, ...rest }: LightboxProps) {
  return (
    <Modal open={index !== null} onClose={rest.onClose} label={rest.copy.label} className="is-lightbox">
      {index !== null && <LightboxBody index={index} {...rest} />}
    </Modal>
  );
}

function LightboxBody({ images, index, onIndex, onClose, copy, altFor }: Omit<LightboxProps, 'index'> & { index: number }) {
  const [direction, setDirection] = useState(0);
  const isPresent = useIsPresent();
  const count = images.length;
  const image = images[index];

  const go = useCallback(
    (delta: number) => {
      setDirection(delta);
      onIndex((index + delta + count) % count);
    },
    [count, index, onIndex]
  );

  useEffect(() => {
    if (!isPresent) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') go(-1);
      else if (event.key === 'ArrowRight') go(1);
      else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [go, isPresent]);

  useEffect(() => {
    for (const offset of [1, -1]) {
      const neighbour = images[(index + offset + count) % count];
      const preload = new Image();
      preload.sizes = lightboxSizes;
      preload.srcset = gallerySrcSet(neighbour.src, largeWidths);
      preload.src = gallerySized(neighbour.src, 960);
    }
  }, [count, images, index]);

  return (
    <>
      <div className="lightbox-bar">
        <span className="lightbox-count">
          {index + 1} / {count}
        </span>
        <button type="button" className="modal-close" data-autofocus aria-label={copy.close} onClick={onClose}>
          <i className="fas fa-times" aria-hidden="true" />
        </button>
      </div>
      <div
        className="lightbox-stage"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <AnimatePresence custom={direction}>
          <motion.img
            key={image.src}
            className="lightbox-image"
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ x: { type: 'spring', stiffness: 280, damping: 32 }, opacity: { duration: 0.25 }, scale: { duration: 0.35 } }}
            src={gallerySized(image.src, 960)}
            srcSet={gallerySrcSet(image.src, largeWidths)}
            sizes={lightboxSizes}
            width={image.width}
            height={image.height}
            alt={altFor(index)}
            draggable={false}
            drag={count > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_event, info) => {
              if (info.offset.x < -50) go(1);
              else if (info.offset.x > 50) go(-1);
            }}
          />
        </AnimatePresence>
      </div>
      {count > 1 && (
        <>
          <button type="button" className="lightbox-nav is-prev" aria-label={copy.previous} onClick={() => go(-1)}>
            <i className="fas fa-chevron-left" aria-hidden="true" />
          </button>
          <button type="button" className="lightbox-nav is-next" aria-label={copy.next} onClick={() => go(1)}>
            <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </>
      )}
    </>
  );
}
