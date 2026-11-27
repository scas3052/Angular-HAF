import type { BookId } from '../content/types';

export const logoImage = '/src/images/optimized/logo.webp';
export const emblemImage = '/src/images/bg/logo-emblem.webp';

export function founderImage(small = false): string {
  return `/src/images/optimized/founder${small ? '-480' : ''}.webp`;
}

export function bookCover(id: BookId, small = false): string {
  return `/src/images/optimized/books/${id}${small ? '-480' : ''}.webp`;
}

/** Gallery photos have pre-sized copies in w480/, w960/ and w1920/ next to the original. */
export function gallerySized(src: string, width: number): string {
  return src.replace(/\/([^/]+)\.\w+$/, `/w${width}/$1.webp`);
}

export function gallerySrcSet(src: string, widths: readonly number[]): string {
  return widths.map((width) => `${gallerySized(src, width)} ${width}w`).join(', ');
}

export const gallerySizes = '(max-width: 480px) 100vw, (max-width: 1024px) 50vw, (max-width: 1400px) 33vw, 400px';
export const lightboxSizes = '90vw';

export function validYoutubeId(id: string): boolean {
  return /^[\w-]{11}$/.test(id);
}

export function youtubeThumb(id: string, quality: 'hqdefault' | 'mqdefault' = 'hqdefault'): string {
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

export function youtubeEmbed(id: string): string {
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&enablejsapi=1`;
}

/** Thumbnail error chain: high quality, then medium quality, then the church logo. */
export function fallbackThumb(image: HTMLImageElement, id: string): void {
  if (image.src.includes('/hqdefault.')) image.src = youtubeThumb(id, 'mqdefault');
  else if (!image.src.endsWith(logoImage)) image.src = logoImage;
}
