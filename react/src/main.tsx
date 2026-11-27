import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { createAppRouter } from './router';
import { isPageKey } from './lib/lang';
import { injectStructuredData } from './lib/seo';
import { trackPointer } from './lib/pointer';
import './styles/global.css';

// Old static-site and Angular URLs keep working after the move to the React router.
function rewriteLegacyUrl(): void {
  const { pathname, search, hash } = window.location;
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Keep the raw path when it is not valid URI encoding.
  }
  let next: string | null = null;
  if (/\/index\.html$/i.test(path)) next = '/';
  else if (/\/language\.html$/i.test(path)) next = '/language';
  else if (/\/english\/header_footer\.html$/i.test(path)) next = '/english/home';
  else {
    const match = /\/(english|telugu)\/([a-z-]+)-(english|telugu)\.html$/i.exec(path);
    if (match) {
      const slug = match[1].toLowerCase();
      const page = match[2].toLowerCase();
      next = `/${slug}/${isPageKey(page) ? page : 'home'}`;
    }
  }
  if (next) window.history.replaceState(null, '', next + search + hash);
}

rewriteLegacyUrl();
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
injectStructuredData();
trackPointer();

const router = createAppRouter();
const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
