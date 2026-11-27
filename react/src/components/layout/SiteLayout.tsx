import { useEffect, useRef, type MouseEvent } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';
import { PageFrame } from './PageFrame';
import { site } from '../../content/site';
import { saveLang, useLang } from '../../lib/lang';
import { useFrozenWhilePresent } from '../../lib/presence';
import { scrollToElement, smooth } from '../../lib/scroll';

function hashTarget(hash: string): HTMLElement | null {
  if (!hash || hash.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

export function SiteLayout() {
  const lang = useLang();
  const location = useFrozenWhilePresent(useLocation());
  const outlet = useOutlet();
  const copy = site[lang];
  const previous = useRef({ pathname: location.pathname, key: location.key });

  useEffect(() => {
    saveLang(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Same-page navigations (hash links, re-clicking the current page) never remount the PageFrame.
  useEffect(() => {
    const before = previous.current;
    previous.current = { pathname: location.pathname, key: location.key };
    if (before.pathname !== location.pathname || before.key === location.key) return;
    const target = hashTarget(location.hash);
    if (target) scrollToElement(target);
    else window.scrollTo({ top: 0, behavior: smooth() });
  }, [location.pathname, location.key, location.hash]);

  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    scrollToElement(main);
  };

  return (
    <div className="site">
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        {copy.skip}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <AnimatePresence mode="wait" propagate>
          <PageFrame key={location.pathname}>{outlet}</PageFrame>
        </AnimatePresence>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
