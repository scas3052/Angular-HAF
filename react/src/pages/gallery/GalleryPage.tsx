import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { galleryImages, pages } from '../../content';
import { PageHero } from '../../components/layout/PageHero';
import { Lightbox } from '../../components/ui/Lightbox';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { gallerySized, gallerySizes, gallerySrcSet } from '../../lib/media';
import './gallery.css';

const widths = [480, 960] as const;
const easeOut = [0.22, 1, 0.36, 1] as const;

export default function GalleryPage() {
  const copy = pages[useLang()].gallery;
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState<number | null>(null);

  const images = useMemo(
    () => (filter === 'all' ? galleryImages : galleryImages.filter((image) => image.category === filter)),
    [filter],
  );

  const altFor = (index: number) => copy.alt.replace('{n}', String(galleryImages.indexOf(images[index]) + 1));

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="gallery" />
      <section className="section gallery-section">
        <div className="container">
          <div className="chip-row gallery-filters" role="group" aria-label={copy.hero.title}>
            {copy.filters.map((item) => {
              const selected = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  className={cn('chip', selected && 'is-active')}
                  aria-pressed={selected}
                  onClick={() => setFilter(item.value)}
                >
                  {selected && (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      className="chip-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <i className={`fas ${item.icon}`} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <motion.ul className="gallery-grid" layout>
            <AnimatePresence>
              {images.map((image, index) => {
                const tall = image.height > image.width * 1.1;
                const wide = !tall && index % 7 === 0;
                return (
                  <motion.li
                    key={image.src}
                    layout
                    className={cn('gallery-item', tall && 'is-tall', wide && 'is-wide')}
                    initial={{ opacity: 0, y: 50, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.7, ease: easeOut, delay: (index % 4) * 0.06 }}
                  >
                    <button
                      type="button"
                      className="gallery-thumb"
                      aria-haspopup="dialog"
                      onClick={() => setActive(index)}
                    >
                      <img
                        src={gallerySized(image.src, 480)}
                        srcSet={gallerySrcSet(image.src, widths)}
                        sizes={gallerySizes}
                        width={image.width}
                        height={image.height}
                        alt={altFor(index)}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="gallery-shine" aria-hidden="true" />
                      <span className="gallery-zoom" aria-hidden="true">
                        <i className="fas fa-expand" />
                      </span>
                      <span className="gallery-index" aria-hidden="true">
                        {String(galleryImages.indexOf(image) + 1).padStart(2, '0')}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </div>
      </section>

      <Lightbox
        images={images}
        index={active}
        onIndex={setActive}
        onClose={() => setActive(null)}
        copy={copy.lightbox}
        altFor={altFor}
      />
    </>
  );
}
