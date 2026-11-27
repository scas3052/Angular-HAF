import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, useIsPresent, type Variants } from 'motion/react';
import { aboutPages, primaryPages, site } from '../../content/site';
import type { Lang } from '../../content';
import { emblemImage } from '../../lib/media';
import { otherLang, pageFromPath, pathFor } from '../../lib/lang';
import { useModal } from '../../lib/focus';
import { NavItem } from './Header';
import './drawer.css';

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, x: 28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

export function Drawer({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  useModal(panelRef, present, onClose);
  const copy = site[lang];
  const { pathname, hash } = useLocation();
  const next = otherLang(lang);
  const page = pageFromPath(pathname) ?? 'home';

  return (
    <>
      <motion.div
        className="drawer-backdrop"
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      />
      <motion.div
        ref={panelRef}
        id="site-drawer"
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={copy.header.siteName}
        tabIndex={-1}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      >
        <div className="drawer-head">
          <img src={emblemImage} alt="" className="drawer-emblem" />
          <button type="button" className="drawer-close" data-autofocus onClick={onClose} aria-label={copy.header.close}>
            <i className="fas fa-xmark" aria-hidden="true" />
          </button>
        </div>
        <nav>
          <motion.ul className="drawer-list" variants={listVariants} initial="hidden" animate="show">
            <motion.li variants={itemVariants}>
              <NavItem page="home" lang={lang} layoutId="drawer-active" onNavigate={onClose} />
            </motion.li>
            <motion.li variants={itemVariants} className="drawer-group-label" aria-hidden="true">
              {copy.nav.about}
            </motion.li>
            {aboutPages.map((item) => (
              <motion.li key={item} variants={itemVariants} className="drawer-sub">
                <NavItem page={item} lang={lang} layoutId="drawer-active" onNavigate={onClose} />
              </motion.li>
            ))}
            <motion.li variants={itemVariants} className="drawer-divider" aria-hidden="true" />
            {primaryPages.map((item) => (
              <motion.li key={item} variants={itemVariants}>
                <NavItem page={item} lang={lang} layoutId="drawer-active" onNavigate={onClose} />
              </motion.li>
            ))}
            <motion.li variants={itemVariants}>
              <Link
                to={pathFor(next, page, hash)}
                lang={next}
                hrefLang={next}
                className="nav-link drawer-lang"
                onClick={onClose}
              >
                <i className="fas fa-language" aria-hidden="true" />
                <span className="nav-label">{site[next].langName}</span>
              </Link>
            </motion.li>
          </motion.ul>
        </nav>
      </motion.div>
    </>
  );
}
