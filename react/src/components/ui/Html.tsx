import type { ElementType } from 'react';

interface HtmlProps {
  html: string;
  as?: ElementType;
  className?: string;
}

/** Renders copy that was extracted from the original site's own templates at build time. */
export function Html({ html, as: Tag = 'div', className }: HtmlProps) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
