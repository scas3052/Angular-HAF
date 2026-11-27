import { motion } from 'motion/react';
import { pages } from '../../content';
import type { Belief } from '../../content/types';
import { PageHero } from '../../components/layout/PageHero';
import { Reveal } from '../../components/fx/Reveal';
import { ShinyText } from '../../components/fx/ShinyText';
import { SplitText } from '../../components/fx/SplitText';
import { TiltCard } from '../../components/fx/TiltCard';
import { useLang } from '../../lib/lang';
import './faith.css';

export default function FaithPage() {
  const copy = pages[useLang()].faith;
  const spotlight = copy.spotlight;

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="bible" />

      <section className="section faith-section">
        <div className="container">
          <div className="belief-grid">
            {copy.beliefs.map((belief, index) => (
              <Reveal key={belief.title} delay={(index % 3) * 0.1}>
                <BeliefCard belief={belief} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark faith-spotlight">
        <div className="spotlight-rings" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="container spotlight-inner">
          <motion.span
            className="spotlight-icon"
            aria-hidden="true"
            initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
            whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
          >
            <i className={`fas ${spotlight.icon}`} />
          </motion.span>
          <SplitText as="h2" className="section-title" text={spotlight.title} inView />
          <Reveal>
            <p className="spotlight-text">{spotlight.text}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <blockquote className="spotlight-quote">
              <p>
                <ShinyText>{spotlight.quote}</ShinyText>
              </p>
              <cite>{spotlight.cite}</cite>
            </blockquote>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function BeliefCard({ belief, index }: { belief: Belief; index: number }) {
  return (
    <TiltCard className="card belief-card" max={7}>
      <div className="belief-top">
        <span className="icon-badge">
          <i className={`fas ${belief.icon}`} aria-hidden="true" />
        </span>
        <span className="belief-index" aria-hidden="true" data-number={String(index + 1).padStart(2, '0')} />
      </div>
      <h2 className="belief-title">{belief.title}</h2>
      <p className="belief-text">{belief.text}</p>
      <blockquote className="belief-quote">
        <p>{belief.quote}</p>
        <cite>{belief.cite}</cite>
      </blockquote>
    </TiltCard>
  );
}
