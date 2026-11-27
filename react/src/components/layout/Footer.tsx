import { motion } from 'motion/react';
import { contact, site } from '../../content/site';
import { useLang } from '../../lib/lang';
import { revealProps } from '../fx/Reveal';
import './footer.css';

export function Footer() {
  const lang = useLang();
  const copy = site[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <svg className="footer-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 L1440,0 L1440,38 C1200,86 960,8 720,46 C480,84 240,16 0,56 Z" />
      </svg>
      <div className="footer-glow" aria-hidden="true" />
      <div className="container footer-grid">
        <motion.section className="footer-col" aria-labelledby="footer-contact" {...revealProps(0, 24)}>
          <h2 id="footer-contact">{copy.footer.contact}</h2>
          <a className="footer-link" href={`mailto:${contact.email}`}>
            <i className="fas fa-envelope" aria-hidden="true" />
            <span>
              <small>{copy.footer.email}</small>
              {contact.email}
            </span>
          </a>
        </motion.section>
        <motion.section className="footer-col" aria-labelledby="footer-social" {...revealProps(0.1, 24)}>
          <h2 id="footer-social">{copy.footer.connect}</h2>
          <a className="footer-link" href={contact.youtube} target="_blank" rel="noopener noreferrer">
            <i className="fab fa-youtube" aria-hidden="true" />
            <span>{copy.footer.youtube}</span>
          </a>
        </motion.section>
        <motion.section className="footer-col footer-col-map" aria-labelledby="footer-location" {...revealProps(0.2, 24)}>
          <h2 id="footer-location">{copy.footer.location}</h2>
          <div className="footer-map">
            <iframe
              src={contact.mapEmbed}
              title={copy.footer.mapTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <a className="footer-link" href={contact.directions} target="_blank" rel="noopener noreferrer">
            <i className="fas fa-diamond-turn-right" aria-hidden="true" />
            <span>{copy.footer.directions}</span>
          </a>
        </motion.section>
      </div>
      <p className="footer-bottom container">
        © {year} {copy.header.siteName}
      </p>
    </footer>
  );
}
