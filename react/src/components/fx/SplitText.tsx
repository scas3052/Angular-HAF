import { Fragment, useMemo } from 'react';
import { motion, type Variants } from 'motion/react';
import { cn } from '../../lib/cn';
import './fx.css';

type SplitTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface SplitTextProps {
  text: string;
  as?: SplitTag;
  className?: string;
  id?: string;
  delay?: number;
  stagger?: number;
  inView?: boolean;
}

const teluguPattern = /[\u0C00-\u0C7F]/;

let segmenter: Intl.Segmenter | null | undefined;

function graphemes(word: string): string[] {
  if (segmenter === undefined) {
    segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  }
  return segmenter ? Array.from(segmenter.segment(word), (part) => part.segment) : Array.from(word);
}

const unitVariants: Variants = {
  hidden: { opacity: 0, y: '0.45em', filter: 'blur(10px)' },
  show: {
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export function SplitText({ text, as = 'h2', className, id, delay = 0, stagger = 0.028, inView = false }: SplitTextProps) {
  const Tag = as;
  const words = useMemo(
    () =>
      text
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => (teluguPattern.test(word) ? [word] : graphemes(word))),
    [text],
  );
  const telugu = teluguPattern.test(text);
  const containerVariants: Variants = {
    hidden: {},
    show: { transition: { delayChildren: delay, staggerChildren: telugu ? stagger * 3 : stagger } },
  };

  return (
    <Tag id={id} className={cn('split-text', className)}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        className="split-visual"
        variants={containerVariants}
        initial="hidden"
        animate={inView ? undefined : 'show'}
        whileInView={inView ? 'show' : undefined}
        viewport={{ once: true, amount: 0.5 }}
      >
        {words.map((units, wordIndex) => (
          <Fragment key={wordIndex}>
            <span className="split-word">
              {units.map((unit, unitIndex) => (
                <motion.span key={unitIndex} className="split-unit" variants={unitVariants}>
                  {unit}
                </motion.span>
              ))}
            </span>
            {wordIndex < words.length - 1 && ' '}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  );
}
