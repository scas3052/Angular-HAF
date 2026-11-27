import { useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { pages, storiesResource } from '../../content';
import type { Story } from '../../content/types';
import { site } from '../../content/site';
import { Magnetic } from '../../components/fx/Magnetic';
import { PageHero } from '../../components/layout/PageHero';
import { Html } from '../../components/ui/Html';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { useResource } from '../../lib/resource';
import { headerOffset, scrollToElement } from '../../lib/scroll';
import { shuffled } from '../../lib/shuffle';
import { spotlight } from '../../lib/spotlight';
import './testimonies.css';

const easeOut = [0.22, 1, 0.36, 1] as const;

interface Order {
  source: Story[];
  list: Story[];
}

function toggled(set: ReadonlySet<number>, id: number, on: boolean): ReadonlySet<number> {
  if (set.has(id) === on) return set;
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
}

export default function TestimoniesPage() {
  const lang = useLang();
  const copy = pages[lang].testimonies;
  const stories = useResource(storiesResource[lang]);
  const [order, setOrder] = useState<Order>({ source: stories, list: stories });
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set());
  // Expanded cards span the whole row until their story has finished folding away.
  const [wide, setWide] = useState<ReadonlySet<number>>(() => new Set());
  const search = useDeferredValue(query).trim().toLowerCase();

  // Switching language swaps the story list, which also discards a shuffled order.
  const list = order.source === stories ? order.list : stories;
  const visible = search ? list.filter((story) => story.name.toLowerCase().includes(search)) : list;

  const toggle = (id: number) => {
    const opening = !open.has(id);
    setOpen((current) => toggled(current, id, opening));
    if (opening) setWide((current) => toggled(current, id, true));
  };

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="halo" />
      <section className="section section-cream testimonies-section">
        <div className="container">
          <motion.div
            className="testimony-toolbar"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.7, ease: easeOut }}
          >
            <div className="search-field">
              <i className="fas fa-search" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.search}
                aria-label={copy.search}
                autoComplete="off"
              />
            </div>
            <Magnetic>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setOrder({ source: stories, list: shuffled(list) })}
              >
                <i className="fas fa-random" aria-hidden="true" />
                <span>{copy.shuffle}</span>
              </button>
            </Magnetic>
          </motion.div>

          <ul className="testimony-grid">
            <AnimatePresence mode="popLayout">
              {visible.map((story, index) => (
                <motion.li
                  key={story.id}
                  layout="position"
                  className={cn('testimony-item', wide.has(story.id) && 'is-wide')}
                  initial={{ opacity: 0, y: 48 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3, ease: easeOut } }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.7,
                    ease: easeOut,
                    delay: (index % 3) * 0.08,
                    layout: { duration: 0.45, ease: easeOut }
                  }}
                >
                  <TestimonyCard
                    story={story}
                    number={stories.indexOf(story) + 1}
                    open={open.has(story.id)}
                    readLess={site[lang].readLess}
                    onToggle={() => toggle(story.id)}
                    onCollapsed={() => setWide((current) => toggled(current, story.id, false))}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div role="status">
            <AnimatePresence>
              {visible.length === 0 && (
                <motion.div
                  key="empty"
                  className="empty-state"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: easeOut }}
                >
                  <i className="fas fa-search" aria-hidden="true" />
                  {copy.noResults.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}

interface CardProps {
  story: Story;
  number: number;
  open: boolean;
  readLess: string;
  onToggle: () => void;
  onCollapsed: () => void;
}

function TestimonyCard({ story, number, open, readLess, onToggle, onCollapsed }: CardProps) {
  const card = useRef<HTMLElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const settleTimer = useRef(0);
  const titleId = useId();
  const panelId = useId();

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const collapse = () => {
    const element = card.current;
    // Long stories are read far below their heading, so bring the card back into view as it folds up.
    if (element && element.getBoundingClientRect().top < headerOffset()) scrollToElement(element);
    toggleButton.current?.focus({ preventScroll: true });
    onToggle();
  };

  const settle = () => {
    onCollapsed();
    window.clearTimeout(settleTimer.current);
    // The card returns to its grid cell after collapsing; keep it on screen once that move finishes.
    settleTimer.current = window.setTimeout(() => {
      const element = card.current;
      if (!element) return;
      const { top } = element.getBoundingClientRect();
      if (top < headerOffset() || top > window.innerHeight * 0.8) scrollToElement(element);
    }, 500);
  };

  return (
    <article
      ref={card}
      className={cn('testimony-card', open && 'is-open')}
      aria-labelledby={titleId}
      onPointerMove={spotlight}
    >
      <span className="testimony-number" aria-hidden="true">
        {String(number).padStart(2, '0')}
      </span>
      <i className="fas fa-quote-right testimony-quote" aria-hidden="true" />

      <div className="testimony-layout">
        <header className="testimony-head">
          <span className="testimony-avatar" aria-hidden="true">
            <i className="fas fa-user-circle" />
          </span>
          <h2 id={titleId} className="testimony-name">
            {story.name}
          </h2>
          <p className="testimony-role">{story.role}</p>
          <button
            ref={toggleButton}
            type="button"
            className="btn btn-sm btn-outline testimony-toggle"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={open ? collapse : onToggle}
          >
            <span>{open ? readLess : story.button}</span>
            <i className="fas fa-chevron-down testimony-chevron" aria-hidden="true" />
          </button>
        </header>

        <AnimatePresence onExitComplete={settle}>
          {open && (
            <motion.div
              key="story"
              id={panelId}
              role="region"
              aria-labelledby={titleId}
              className="testimony-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.55, ease: easeOut }}
            >
              <Html html={story.content} className="prose testimony-story" />
              <button type="button" className="btn btn-sm btn-dark testimony-less" onClick={collapse}>
                <span>{readLess}</span>
                <i className="fas fa-chevron-up" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
