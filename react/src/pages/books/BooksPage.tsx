import { useState } from 'react';
import { motion } from 'motion/react';
import { pages } from '../../content';
import type { BookCard, BookId } from '../../content/types';
import { PageHero } from '../../components/layout/PageHero';
import { Magnetic } from '../../components/fx/Magnetic';
import { BookReader } from '../../components/ui/BookReader';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { bookCover } from '../../lib/media';
import './books.css';

const easeOut = [0.22, 1, 0.36, 1] as const;

export default function BooksPage() {
  const copy = pages[useLang()].books;
  const [book, setBook] = useState<BookId | null>(null);

  return (
    <>
      <PageHero title={copy.hero.title} text={copy.hero.text} scene="books" />
      <section className="section section-cream books-section">
        <div className="container books-list">
          {copy.cards.map((card, index) => (
            <BookItem key={card.id} card={card} flipped={index % 2 === 1} onRead={() => setBook(card.id)} />
          ))}
        </div>
      </section>
      <BookReader book={book} onClose={() => setBook(null)} />
    </>
  );
}

function BookItem({ card, flipped, onRead }: { card: BookCard; flipped: boolean; onRead: () => void }) {
  return (
    <motion.article
      className={cn('book-item', flipped && 'is-flipped')}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: easeOut }}
    >
      <div className="book-stage">
        <div className="book-3d" onClick={onRead}>
          <span className="book-body">
            <span className="book-back" />
            <span className="book-spine" />
            <span className="book-pages" />
            <span className="book-first-page" />
            <span className="book-cover">
              <img src={bookCover(card.id)} alt={card.alt} width={400} height={600} loading="lazy" decoding="async" />
              <span className="book-cover-shine" />
            </span>
          </span>
          <span className="book-shadow" />
        </div>
      </div>

      <div className="book-info">
        <span className="book-lang">
          <i className="fas fa-language" aria-hidden="true" /> {card.language}
        </span>
        <h2 className="book-title">{card.title}</h2>
        <p className="book-author">
          <i className="fas fa-feather-alt" aria-hidden="true" /> {card.author}
        </p>
        <p className="book-desc">{card.description}</p>
        <div className="book-actions">
          <Magnetic>
            <button type="button" className="btn btn-gold" aria-haspopup="dialog" onClick={onRead}>
              <i className="fas fa-book-open" aria-hidden="true" />
              {card.read}
            </button>
          </Magnetic>
          <a className="btn btn-outline" href={card.pdf} download>
            <i className="fas fa-file-pdf" aria-hidden="true" />
            {card.download}
          </a>
        </div>
      </div>
    </motion.article>
  );
}
