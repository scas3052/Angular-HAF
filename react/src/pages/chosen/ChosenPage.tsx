import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { chosenResource } from '../../content';
import type { ChosenChapter } from '../../content/types';
import { PageHero } from '../../components/layout/PageHero';
import { SplitText } from '../../components/fx/SplitText';
import { AudioPlayer, stopAllAudio } from '../../components/ui/AudioPlayer';
import { Html } from '../../components/ui/Html';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { founderImage } from '../../lib/media';
import { useResource } from '../../lib/resource';
import { scrollToElement } from '../../lib/scroll';
import './chosen.css';

const easeOut = [0.22, 1, 0.36, 1] as const;

export default function ChosenPage() {
  const data = useResource(chosenResource[useLang()]);
  const [open, setOpen] = useState<number | null>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  // Wait for the previously open chapter to finish collapsing before scrolling.
  useEffect(() => {
    if (open === null || open < 1) return;
    const timer = window.setTimeout(() => {
      const row = rows.current[open];
      if (row) scrollToElement(row);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [open]);

  const toggle = (index: number) => {
    stopAllAudio();
    setOpen((current) => (current === index ? null : index));
  };

  return (
    <>
      <PageHero title={data.hero.title} text={data.hero.text} scene="halo" />
      <section className="section section-cream chosen-section">
        <div className="container chosen-layout">
          <motion.figure
            className="founder"
            initial={{ opacity: 0, y: 60, rotate: -4 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.1, ease: easeOut }}
          >
            <span className="founder-glow" aria-hidden="true" />
            <span className="founder-ring" aria-hidden="true" />
            <span className="founder-frame">
              <img src={founderImage()} alt={data.founderAlt} decoding="async" />
            </span>
          </motion.figure>

          <div className="chosen-main">
            <SplitText text={data.heading} className="section-title chosen-heading" inView />
            <ol className="chapters">
              {data.chapters.map((chapter, index) => (
                <Chapter
                  key={chapter.title}
                  chapter={chapter}
                  index={index}
                  open={open === index}
                  onToggle={() => toggle(index)}
                  rowRef={(element) => {
                    rows.current[index] = element;
                  }}
                />
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}

interface ChapterProps {
  chapter: ChosenChapter;
  index: number;
  open: boolean;
  onToggle: () => void;
  rowRef: (element: HTMLLIElement | null) => void;
}

function Chapter({ chapter, index, open, onToggle, rowRef }: ChapterProps) {
  const id = `chapter-${index}`;
  return (
    <motion.li
      ref={rowRef}
      className={cn('chapter', open && 'is-open')}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: easeOut, delay: Math.min(index, 5) * 0.05 }}
    >
      <h3 className="chapter-heading">
        <button
          type="button"
          id={`${id}-button`}
          className="chapter-toggle"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
        >
          <span className="chapter-icon">
            <i className={`fas ${chapter.icon}`} aria-hidden="true" />
          </span>
          <span className="chapter-num" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="chapter-title">{chapter.title}</span>
          <motion.i
            className="fas fa-chevron-down chapter-chevron"
            aria-hidden="true"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
          />
        </button>
      </h3>
      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            className="chapter-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            <div className="chapter-body prose">
              {chapter.blocks.map((block, blockIndex) =>
                block.type === 'audio' ? (
                  <AudioPlayer key={blockIndex} src={block.src} />
                ) : (
                  <Html key={blockIndex} html={block.html} />
                ),
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
