import { useParams } from 'react-router';
import type { Lang, PageKey } from '../content/types';

export const langSlugs: Record<Lang, string> = { en: 'english', te: 'telugu' };

/** Language slugs are matched exactly, like the Angular routes they replace. */
export function langFromSlug(slug: string | undefined): Lang | null {
  return slug === 'english' ? 'en' : slug === 'telugu' ? 'te' : null;
}

export const pageKeys: readonly PageKey[] = [
  'home',
  'chosen',
  'origin',
  'faith',
  'gallery',
  'videos',
  'books',
  'testimonies',
  'prayer-request'
];

export function isPageKey(value: string | undefined): value is PageKey {
  return value !== undefined && (pageKeys as readonly string[]).includes(value);
}

export function pathFor(lang: Lang, page: PageKey = 'home', hash = ''): string {
  return `/${langSlugs[lang]}/${page}${hash}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'te' : 'en';
}

/** The page shown for a site pathname such as /telugu/videos. */
export function pageFromPath(pathname: string): PageKey | null {
  const segment = pathname.split('/')[2];
  return isPageKey(segment) ? segment : null;
}

const languageKey = 'haf-language';

export function readSavedLang(): Lang | null {
  try {
    const saved = localStorage.getItem(languageKey);
    return saved === 'en' || saved === 'te' ? saved : null;
  } catch {
    return null;
  }
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(languageKey, lang);
  } catch {
    // Storage can be blocked (private browsing, strict cookie settings); the choice just isn't remembered.
  }
}

/** The home page of the language the visitor last browsed in, or null on a first visit. */
export function savedLanguageHome(): string | null {
  const lang = readSavedLang();
  return lang ? pathFor(lang) : null;
}

export function useLang(): Lang {
  return langFromSlug(useParams().langSlug) ?? 'en';
}
