import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { aboutPages, navIcons, primaryPages, site } from '../../content/site';
import type { Lang, PageKey } from '../../content';
import { emblemImage } from '../../lib/media';
import { otherLang, pageFromPath, pathFor, useLang } from '../../lib/lang';
import { preloadPage } from '../../lib/pages';
import { cn } from '../../lib/cn';
import { ShinyText } from '../fx/ShinyText';
import { ScrollProgress } from '../fx/ScrollProgress';
import { Drawer } from './Drawer';
import './layout.css';

export const pillTransition = { type: 'spring', stiffness: 380, damping: 32 } as const;

interface NavItemProps {
  page: PageKey;
  lang: Lang;
  layoutId: string;
  onNavigate?: () => void;
}

export function NavItem({ page, lang, layoutId, onNavigate }: NavItemProps) {
  const { pathname } = useLocation();
  const to = pathFor(lang, page);
  const active = pathname === to;
  const preload = () => {
    void preloadPage(page, lang);
  };
  return (
    <Link
      to={to}
      className={cn('nav-link', active && 'is-active')}
      aria-current={active ? 'page' : undefined}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={onNavigate}
    >
      {active && <motion.span className="nav-pill" layoutId={layoutId} transition={pillTransition} />}
      <i className={`fas ${navIcons[page]}`} aria-hidden="true" />
      <span className="nav-label">{site[lang].nav[page]}</span>
    </Link>
  );
}

function AboutMenu({ lang }: { lang: Lang }) {
  const { pathname } = useLocation();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const menuId = useId();
  const active = aboutPages.some((page) => pathname === pathFor(lang, page));

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const show = () => {
    cancelClose();
    setOpenFor(pathname);
    for (const page of aboutPages) void preloadPage(page, lang);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenFor(null), 120);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenFor(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpenFor(null);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <div
      ref={rootRef}
      className={cn('nav-dropdown', open && 'is-open')}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') scheduleClose();
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpenFor(null);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={cn('nav-link', active && 'is-active')}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? setOpenFor(null) : show())}
      >
        {active && <motion.span className="nav-pill" layoutId="nav-active" transition={pillTransition} />}
        <i className={`fas ${navIcons.about}`} aria-hidden="true" />
        <span className="nav-label">{site[lang].nav.about}</span>
        <i className="fas fa-chevron-down nav-caret" aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            className="dropdown-panel"
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {aboutPages.map((page, index) => (
              <motion.li
                key={page}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.04 * index + 0.05 } }}
              >
                <NavItem page={page} lang={lang} layoutId="dropdown-active" />
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function LangSwitch({ lang }: { lang: Lang }) {
  const { pathname, hash } = useLocation();
  const next = otherLang(lang);
  const page = pageFromPath(pathname) ?? 'home';
  return (
    <Link
      className="lang-switch"
      to={pathFor(next, page, hash)}
      lang={next}
      hrefLang={next}
      title={site[lang].header.changeLanguage}
      onPointerEnter={() => void preloadPage(page, next)}
    >
      <i className="fas fa-language" aria-hidden="true" />
      <span>{site[next].langName}</span>
    </Link>
  );
}

export function Header() {
  const lang = useLang();
  const copy = site[lang];
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerFor, setDrawerFor] = useState<string | null>(null);
  const drawerOpen = drawerFor === pathname;
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));
  useEffect(() => {
    setScrolled(window.scrollY > 24);
  }, []);

  return (
    <>
      <header className={cn('site-header', scrolled && 'is-scrolled')}>
        <div className="header-inner">
          <Link to={pathFor(lang)} className="brand" onPointerEnter={() => void preloadPage('home', lang)}>
            <motion.img
              src={emblemImage}
              alt={copy.header.logoAlt}
              className="brand-emblem"
              whileHover={{ rotate: 14, scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            />
            <ShinyText className="brand-name">{copy.header.siteName}</ShinyText>
          </Link>
          <nav className="desktop-nav">
            <ul className="nav-list">
              <li>
                <NavItem page="home" lang={lang} layoutId="nav-active" />
              </li>
              <li>
                <AboutMenu lang={lang} />
              </li>
              {primaryPages.map((page) => (
                <li key={page}>
                  <NavItem page={page} lang={lang} layoutId="nav-active" />
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <LangSwitch lang={lang} />
            <button
              type="button"
              className={cn('menu-toggle', drawerOpen && 'is-open')}
              aria-expanded={drawerOpen}
              aria-controls="site-drawer"
              aria-label={copy.header.toggle}
              onClick={() => setDrawerFor(drawerOpen ? null : pathname)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
        <ScrollProgress />
      </header>
      <AnimatePresence>
        {drawerOpen && <Drawer key="drawer" lang={lang} onClose={() => setDrawerFor(null)} />}
      </AnimatePresence>
    </>
  );
}
