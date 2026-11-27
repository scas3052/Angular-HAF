import { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { booksResource } from '../../content';
import { site } from '../../content/site';
import type { BookId } from '../../content/types';
import { useLang } from '../../lib/lang';
import { useResource } from '../../lib/resource';
import { Html } from './Html';
import { Modal } from './Modal';

const titleId = 'book-reader-title';

export function BookReader({ book, onClose }: { book: BookId | null; onClose: () => void }) {
  const lang = useLang();
  const copy = site[lang];

  return (
    <Modal open={book !== null} onClose={onClose} labelledBy={titleId} className="is-reader">
      <button type="button" className="modal-close reader-close" data-autofocus aria-label={copy.reader.close} onClick={onClose}>
        <i className="fas fa-times" aria-hidden="true" />
      </button>
      {book !== null && (
        <Suspense
          fallback={
            <div className="reader-loading" role="status">
              <span className="spinner" aria-hidden="true" />
              <span>{copy.shell.loading}</span>
            </div>
          }
        >
          <ReaderBody id={book} />
        </Suspense>
      )}
    </Modal>
  );
}

function ReaderBody({ id }: { id: BookId }) {
  const copy = site[useLang()].reader;
  const book = useResource(booksResource)[id];
  const [chapter, setChapter] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const last = book.chapters.length - 1;
  const current = book.chapters[chapter];

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [chapter]);

  return (
    <>
      <header className="reader-head">
        <p className="eyebrow">
          {copy.chapter} {chapter + 1} / {last + 1}
        </p>
        <h2 id={titleId} className="reader-title">
          {book.title}
        </h2>
        <div className="reader-progress" aria-hidden="true">
          <motion.span animate={{ scaleX: (chapter + 1) / (last + 1) }} transition={{ type: 'spring', stiffness: 120, damping: 22 }} />
        </div>
      </header>
      <div ref={scroller} className="reader-scroll">
        <AnimatePresence mode="wait">
          <motion.article
            key={chapter}
            className="reader-article"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
          >
            <h3 className="reader-chapter">{current.title}</h3>
            <Html html={current.content} className="prose reader-prose" />
          </motion.article>
        </AnimatePresence>
      </div>
      <footer className="reader-foot">
        <button
          type="button"
          className="btn btn-sm btn-outline"
          disabled={chapter === 0}
          aria-label={copy.previous}
          onClick={() => setChapter(chapter - 1)}
        >
          <i className="fas fa-chevron-left" aria-hidden="true" />
          <span className="reader-foot-label">{copy.previous}</span>
        </button>
        <select aria-label={copy.chapter} className="reader-select" value={chapter} onChange={(event) => setChapter(Number(event.target.value))}>
          {book.chapters.map((entry, index) => (
            <option key={index} value={index}>
              {entry.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-sm btn-gold"
          disabled={chapter === last}
          aria-label={copy.next}
          onClick={() => setChapter(chapter + 1)}
        >
          <span className="reader-foot-label">{copy.next}</span>
          <i className="fas fa-chevron-right" aria-hidden="true" />
        </button>
      </footer>
    </>
  );
}
