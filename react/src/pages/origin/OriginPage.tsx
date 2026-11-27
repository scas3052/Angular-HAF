import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { pages } from '../../content';
import type { TimelineEntry } from '../../content/types';
import { PageHero } from '../../components/layout/PageHero';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import './origin.css';

const easeOut = [0.22, 1, 0.36, 1] as const;

export default function OriginPage() {
  const copy = pages[useLang()].origin;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="church" />
      <section className="section section-cream origin-section">
        <div className="container">
          <div ref={ref} className="timeline">
            <div className="timeline-track" aria-hidden="true">
              <motion.span className="timeline-line" style={{ scaleY: progress }} />
            </div>
            <ol className="timeline-list">
              {copy.timeline.map((entry, index) => (
                <TimelineItem key={`${entry.date}-${entry.title}`} entry={entry} index={index} />
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}

function TimelineItem({ entry, index }: { entry: TimelineEntry; index: number }) {
  const right = index % 2 === 1;

  return (
    <li className={cn('timeline-item', right ? 'is-right' : 'is-left')}>
      <motion.span
        className="timeline-dot"
        aria-hidden="true"
        initial={{ scale: 0, rotate: -90 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
      >
        <i className="fas fa-cross" />
      </motion.span>
      <motion.article
        className="timeline-card"
        data-date={entry.date}
        initial={{ opacity: 0, x: right ? 70 : -70, rotateY: right ? -12 : 12 }}
        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: easeOut }}
      >
        <span className="timeline-date">
          <i className="far fa-calendar" aria-hidden="true" /> {entry.date}
        </span>
        <h2 className="timeline-title">{entry.title}</h2>
        <p>{entry.text}</p>
      </motion.article>
    </li>
  );
}
