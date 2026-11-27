export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function smooth(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

export function headerOffset(): number {
  return document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 84;
}

/** Scrolls an element to just below the fixed header. */
export function scrollToElement(element: Element, extra = 15, behavior: ScrollBehavior = smooth()): void {
  const top = element.getBoundingClientRect().top + window.scrollY - headerOffset() - extra;
  window.scrollTo({ top: Math.max(0, top), behavior });
}

export const savedScroll = new Map<string, number>();
