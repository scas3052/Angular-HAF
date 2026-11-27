import { useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { pages, videosResource } from '../../content';
import type { VideoCard, VideoSectionCopy } from '../../content/types';
import { site } from '../../content/site';
import { Magnetic } from '../../components/fx/Magnetic';
import { PageHero } from '../../components/layout/PageHero';
import { Html } from '../../components/ui/Html';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { fallbackThumb, logoImage, validYoutubeId, youtubeEmbed, youtubeThumb } from '../../lib/media';
import { useResource } from '../../lib/resource';
import { scrollToElement } from '../../lib/scroll';
import { shuffled } from '../../lib/shuffle';
import { spotlight } from '../../lib/spotlight';
import './videos.css';

const easeOut = [0.22, 1, 0.36, 1] as const;
const PAGE_SIZE = 24;
const MOSAIC_SIZE = 12;

interface OpenState {
  id: string | null;
  /** Wait for a previously open group to collapse before scrolling to the new one. */
  delay: number;
}

export default function VideosPage() {
  const lang = useLang();
  const copy = pages[lang].videos;
  const sections = useResource(videosResource);
  const [open, setOpen] = useState<OpenState>({ id: null, delay: 0 });

  const toggle = (id: string) =>
    setOpen((prev) => (prev.id === id ? { id: null, delay: 0 } : { id, delay: prev.id === null ? 80 : 680 }));

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="gallery" />

      <section className="section section-cream videos-section">
        <div className="container video-groups">
          {copy.sections.map((section, index) => (
            <VideoGroup
              key={`${lang}-${section.id}`}
              section={section}
              cards={sections.find((entry) => entry.id === section.id)?.cards ?? []}
              index={index}
              open={open.id === section.id}
              delay={open.delay}
              onToggle={() => toggle(section.id)}
            />
          ))}
        </div>
      </section>
    </>
  );
}

interface VideoGroupProps {
  section: VideoSectionCopy;
  cards: VideoCard[];
  index: number;
  open: boolean;
  delay: number;
  onToggle: () => void;
}

function VideoGroup({ section, cards, index, open, delay, onToggle }: VideoGroupProps) {
  const ref = useRef<HTMLElement>(null);
  const id = useId();
  const headId = `${id}-head`;
  const panelId = `${id}-panel`;
  const thumbs = cards.filter((card) => validYoutubeId(card.id)).slice(0, MOSAIC_SIZE);
  // Repeated so the rotated, drifting grid always covers the header (same URLs, so no extra requests).
  const mosaic = [...thumbs, ...thumbs];

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (ref.current) scrollToElement(ref.current);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, delay]);

  return (
    <motion.article
      ref={ref}
      className={cn('video-group', open && 'is-open')}
      initial={{ opacity: 0, y: 56 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: easeOut, delay: index * 0.12 }}
    >
      <div className="video-group-head">
        <div className="video-mosaic" aria-hidden="true">
          {mosaic.map((card, index) => (
            <img
              key={`${card.key}-${index}`}
              src={youtubeThumb(card.id, 'mqdefault')}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(event) => fallbackThumb(event.currentTarget, card.id)}
            />
          ))}
        </div>
        <h2 className="video-group-title">
          <button
            type="button"
            id={headId}
            className="video-group-toggle"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={onToggle}
          >
            <span className="icon-badge" aria-hidden="true">
              <i className={`fas ${section.icon}`} />
            </span>
            <span className="video-group-text">
              <span className="video-group-name">{section.title}</span>
              <span className="video-group-count">{section.count}</span>
            </span>
            <span className="video-group-chevron" aria-hidden="true">
              <i className="fas fa-chevron-down" />
            </span>
          </button>
        </h2>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-labelledby={headId}
            className="video-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: easeOut }}
          >
            <VideoBrowser section={section} cards={cards} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function matchesCategory(card: VideoCard, category: string): boolean {
  if (!category || category.startsWith('all')) return true;
  return card.category.split(' ').includes(category);
}

interface Order {
  source: VideoCard[];
  list: VideoCard[];
}

function VideoBrowser({ section, cards }: { section: VideoSectionCopy; cards: VideoCard[] }) {
  const lang = useLang();
  const pillId = useId();
  const sentinel = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<Order>({ source: cards, list: cards });
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const categories = section.categories;
  const [category, setCategory] = useState(categories[0]?.value ?? '');
  const [playing, setPlaying] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const list = order.source === cards ? order.list : cards;
  const activeCategory = categories.some((option) => option.value === category)
    ? category
    : (categories[0]?.value ?? '');
  const needle = deferredQuery.trim().toLowerCase();
  const matches = list.filter(
    (card) => matchesCategory(card, activeCategory) && (!needle || card.title.toLowerCase().includes(needle)),
  );
  const visible = matches.slice(0, limit);
  const hasMore = matches.length > limit;
  const empty = matches.length === 0;

  if (playing && !visible.some((card) => card.key === playing)) setPlaying(null);

  useEffect(() => {
    const node = sentinel.current;
    if (!hasMore || !node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setLimit((count) => count + PAGE_SIZE);
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, limit]);

  return (
    <div className="video-browser">
      <div className="video-toolbar">
        <div className="search-field">
          <i className="fas fa-search" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder={section.search}
            aria-label={section.search}
            autoComplete="off"
          />
        </div>
        <Magnetic>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setOrder({ source: cards, list: shuffled(list) });
              setPlaying(null);
            }}
          >
            <i className="fas fa-random" aria-hidden="true" />
            {section.shuffle}
          </button>
        </Magnetic>
      </div>

      {categories.length > 0 && (
        <div className="chip-row video-filters" role="group" aria-label={section.title}>
          {categories.map((option) => {
            const selected = option.value === activeCategory;
            return (
              <button
                key={option.value}
                type="button"
                className={cn('chip', selected && 'is-active')}
                aria-pressed={selected}
                onClick={() => {
                  setCategory(option.value);
                  setLimit(PAGE_SIZE);
                }}
              >
                {selected && (
                  <motion.span
                    layoutId={`${pillId}-pill`}
                    className="chip-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      <ul className="video-grid">
        <AnimatePresence mode="popLayout">
          {visible.map((card, index) => (
            <motion.li
              key={card.key}
              layout="position"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
              transition={{
                duration: 0.6,
                ease: easeOut,
                delay: (index % 4) * 0.06,
                layout: { duration: 0.45, ease: easeOut },
              }}
            >
              <VideoTile
                card={card}
                label={site[lang].playVideo(card.title)}
                playing={playing === card.key}
                onPlay={() => setPlaying(card.key)}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {hasMore && (
        <div ref={sentinel} className="video-sentinel" aria-hidden="true">
          <span className="spinner" />
        </div>
      )}

      <div role="status">
        <AnimatePresence>
          {empty && (
            <motion.div
              key="empty"
              className="empty-state"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              <i className="fas fa-search" aria-hidden="true" />
              {pages[lang].testimonies.noResults.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface VideoTileProps {
  card: VideoCard;
  label: string;
  playing: boolean;
  onPlay: () => void;
}

function VideoTile({ card, label, playing, onPlay }: VideoTileProps) {
  const valid = validYoutubeId(card.id);

  return (
    <article className={cn('video-card', playing && 'is-playing')} onPointerMove={spotlight}>
      <div className="video-frame">
        {playing && valid ? (
          <motion.iframe
            src={youtubeEmbed(card.id)}
            title={card.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: easeOut }}
          />
        ) : (
          <button type="button" className="video-thumb" aria-label={label} disabled={!valid} onClick={onPlay}>
            <img
              src={valid ? youtubeThumb(card.id) : logoImage}
              alt=""
              loading="lazy"
              decoding="async"
              onError={valid ? (event) => fallbackThumb(event.currentTarget, card.id) : undefined}
            />
            <span className="video-play" aria-hidden="true">
              <i className="fas fa-play" />
            </span>
          </button>
        )}
      </div>
      <Html html={card.info} className="video-info" />
    </article>
  );
}
