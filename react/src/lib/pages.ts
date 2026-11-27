import type { ComponentType } from 'react';
import { booksResource, chosenResource, storiesResource, videosResource } from '../content';
import type { Lang, PageKey } from '../content/types';
import { createResource, type Resource } from './resource';

interface PageModule {
  default: ComponentType;
}

const importers: Record<PageKey, () => Promise<PageModule>> = {
  home: () => import('../pages/home/HomePage'),
  chosen: () => import('../pages/chosen/ChosenPage'),
  origin: () => import('../pages/origin/OriginPage'),
  faith: () => import('../pages/faith/FaithPage'),
  gallery: () => import('../pages/gallery/GalleryPage'),
  videos: () => import('../pages/videos/VideosPage'),
  books: () => import('../pages/books/BooksPage'),
  testimonies: () => import('../pages/testimonies/TestimoniesPage'),
  'prayer-request': () => import('../pages/prayer/PrayerPage')
};

export const pageModules = Object.fromEntries(
  Object.entries(importers).map(([key, importer]) => [key, createResource(importer)])
) as Record<PageKey, Resource<PageModule>>;

/** Data each page renders immediately; route loaders wait for it so pages never arrive half-built. */
const pageData: Partial<Record<PageKey, (lang: Lang) => Promise<unknown>>> = {
  chosen: (lang) => chosenResource[lang].load(),
  testimonies: (lang) => storiesResource[lang].load(),
  videos: () => videosResource.load()
};

export async function loadPage(key: PageKey, lang: Lang): Promise<void> {
  // Book text is only needed once a reader opens, so it is fetched in the background.
  if (key === 'books') booksResource.load().catch(() => undefined);
  await Promise.all([pageModules[key].load(), pageData[key]?.(lang)]);
}

/** Warms a page while the visitor hovers or focuses a link to it. */
export function preloadPage(key: PageKey, lang: Lang): void {
  loadPage(key, lang).catch(() => undefined);
}
