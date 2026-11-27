import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { galleryImages, pages } from '../../content';
import { aboutPages, navIcons, primaryPages, site } from '../../content/site';
import type { PageKey } from '../../content/types';
import { PageHero } from '../../components/layout/PageHero';
import { Magnetic } from '../../components/fx/Magnetic';
import { Marquee } from '../../components/fx/Marquee';
import { Reveal } from '../../components/fx/Reveal';
import { SplitText } from '../../components/fx/SplitText';
import { TiltCard } from '../../components/fx/TiltCard';
import { CalendarButtons } from '../../components/ui/CalendarButtons';
import { Countdown } from '../../components/ui/Countdown';
import { pathFor, useLang } from '../../lib/lang';
import { gallerySized } from '../../lib/media';
import { preloadPage } from '../../lib/pages';
import { scrollToElement } from '../../lib/scroll';
import './home.css';

const explorePages: PageKey[] = [...aboutPages, ...primaryPages];

export default function HomePage() {
  const lang = useLang();
  const copy = pages[lang];
  const home = copy.home;
  const ui = site[lang];
  const verse = copy.prayer.verses[0];

  const scrollToEvents = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('events');
    if (!target) return;
    event.preventDefault();
    scrollToElement(target);
  };

  return (
    <>
      <PageHero title={home.hero.title} text={home.hero.text} scene="cross" className="home-hero">
        <Magnetic>
          <a className="btn btn-gold" href="#events" onClick={scrollToEvents}>
            {home.hero.cta}
            <i className="fas fa-arrow-down" aria-hidden="true" />
          </a>
        </Magnetic>
        <Magnetic>
          <Link className="btn btn-ghost" to="/language">
            <i className="fas fa-globe" aria-hidden="true" />
            {home.hero.language}
          </Link>
        </Magnetic>
      </PageHero>

      <section className="section home-mission">
        <div className="container">
          <header className="section-head">
            <SplitText as="h2" className="section-title" text={home.mission.title} inView />
            <Reveal>
              <p className="section-text">{home.mission.subtitle}</p>
            </Reveal>
          </header>
          <div className="mission-grid">
            {home.mission.cards.map((card, index) => (
              <Reveal key={card.title} delay={index * 0.12}>
                <TiltCard className="card mission-card">
                  <span className="icon-badge">
                    <i className={`fas ${card.icon}`} aria-hidden="true" />
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <span className="mission-number" aria-hidden="true" data-number={String(index + 1).padStart(2, '0')} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="events" className="section section-dark home-events">
        <div className="events-glow" aria-hidden="true" />
        <div className="container">
          <header className="section-head">
            <SplitText as="h2" className="section-title" text={home.events.title} inView />
            <Reveal>
              <p className="section-text">{home.events.subtitle}</p>
            </Reveal>
          </header>
          <div className="events-grid">
            {home.events.cards.map((card, index) => {
              const service = card.calendar.length > 0 ? card.calendar[0].service : null;
              return (
                <Reveal key={card.title} delay={index * 0.12} className="event-reveal">
                  <article className="event-card">
                    <span className="event-icon" aria-hidden="true">
                      <i className={`fas ${service ? 'fa-church' : 'fa-campground'}`} />
                    </span>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                    {service && (
                      <>
                        <p className="event-time">
                          <i className="far fa-clock" aria-hidden="true" /> {ui.serviceTimes[service]}
                        </p>
                        <Countdown service={service} lang={lang} />
                      </>
                    )}
                    <CalendarButtons actions={card.calendar} />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="home-gallery" aria-label={ui.nav.gallery}>
        <Marquee seconds={70} className="gallery-strip">
          {galleryImages.map((image, index) => (
            <figure key={image.src} className="strip-item">
              <img
                src={gallerySized(image.src, 480)}
                width={image.width}
                height={image.height}
                alt={copy.gallery.alt.replace('{n}', String(index + 1))}
                loading="lazy"
                decoding="async"
              />
            </figure>
          ))}
        </Marquee>
        <div className="container home-gallery-cta">
          <Magnetic>
            <Link className="btn btn-outline" to={pathFor(lang, 'gallery')} onMouseEnter={() => preloadPage('gallery', lang)}>
              <i className="fas fa-images" aria-hidden="true" />
              {ui.nav.gallery}
            </Link>
          </Magnetic>
        </div>
      </section>

      <section className="section section-cream home-explore">
        <div className="container">
          <header className="section-head">
            <Reveal>
              <p className="eyebrow">{ui.header.siteName}</p>
            </Reveal>
            <SplitText as="h2" className="section-title" text={ui.nav.about} inView />
          </header>
          <div className="explore-grid">
            {explorePages.map((key, index) => (
              <Reveal key={key} delay={(index % 4) * 0.08}>
                <Link
                  className="explore-card"
                  to={pathFor(lang, key)}
                  onMouseEnter={() => preloadPage(key, lang)}
                  onFocus={() => preloadPage(key, lang)}
                >
                  <span className="explore-icon">
                    <i className={`fas ${navIcons[key]}`} aria-hidden="true" />
                  </span>
                  <h3>{ui.nav[key]}</h3>
                  <p>{copy.seo[key].description}</p>
                  <span className="explore-arrow" aria-hidden="true">
                    <i className="fas fa-arrow-right" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section home-prayer">
        <div className="container home-prayer-inner">
          <Reveal className="home-verse">
            <i className="fas fa-quote-left" aria-hidden="true" />
            <blockquote>
              <p>{verse.text}</p>
              <cite>{verse.ref}</cite>
            </blockquote>
          </Reveal>
          <div className="home-prayer-copy">
            <SplitText as="h2" className="section-title" text={copy.prayer.title} inView />
            <Reveal>
              <p className="section-text">{copy.prayer.subtitle}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <Magnetic>
                <Link
                  className="btn btn-gold"
                  to={pathFor(lang, 'prayer-request')}
                  onMouseEnter={() => preloadPage('prayer-request', lang)}
                >
                  <i className="fas fa-praying-hands" aria-hidden="true" />
                  {ui.nav['prayer-request']}
                </Link>
              </Magnetic>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
