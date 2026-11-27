import { pages } from '../content';
import { contact, neutral, site } from '../content/site';
import { isPageKey, langFromSlug, langSlugs, otherLang } from './lang';

const shareImage = '/src/images/bg/Logo%20Png.png';
let defaultDescription: string | undefined;

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.append(meta);
  }
  meta.content = content;
}

function setCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = href;
}

/** Updates the title, description, social tags, canonical URL and language alternates for a route. */
export function applySeo(pathname: string): void {
  const origin = window.location.origin;
  const path = pathname.split(/[?#]/)[0].replace(/(.)\/$/, '$1');
  defaultDescription ??= document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? '';

  const [, slug, page] = path.split('/');
  const lang = langFromSlug(slug);
  let title = neutral.splashTitle;
  let description = defaultDescription;

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());

  if (lang && isPageKey(page)) {
    ({ title, description } = pages[lang].seo[page]);
    const other = otherLang(lang);
    const alternates: [string, string][] = [
      [lang, origin + path],
      [other, `${origin}/${langSlugs[other]}/${page}`],
      ['x-default', `${origin}/language`]
    ];
    for (const [hreflang, href] of alternates) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      link.href = href;
      document.head.append(link);
    }
  } else if (path === '/language') {
    title = neutral.languagePageTitle;
  }

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', origin + path);
  setMeta('property', 'og:image', origin + shareImage);
  setMeta('name', 'twitter:image', origin + shareImage);
  setMeta('property', 'og:locale', lang === 'te' ? 'te_IN' : 'en_IN');
  setCanonical(origin + path);
}

/** Adds the schema.org Church description once per page load. */
export function injectStructuredData(): void {
  if (document.getElementById('haf-structured-data')) return;
  const origin = window.location.origin;
  const script = document.createElement('script');
  script.id = 'haf-structured-data';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: site.en.header.siteName,
    alternateName: ['H.A.F Church Mandavalli', site.te.header.siteName],
    url: origin + '/',
    logo: origin + shareImage,
    image: origin + shareImage,
    email: contact.email,
    sameAs: [contact.youtube],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Mandavalli',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN'
    },
    geo: { '@type': 'GeoCoordinates', latitude: 16.511435, longitude: 81.156065 }
  });
  document.head.append(script);
}
