// Extracts the site's text and data from the Angular app (../src/app) into JSON the React app imports.
// Run `npm run extract` after the Angular content changes; the output in src/content/generated is committed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const here = dirname(fileURLToPath(import.meta.url));
const angular = resolve(here, '../../src/app');
const out = resolve(here, '../src/content/generated');
mkdirSync(out, { recursive: true });

const read = path => readFileSync(join(angular, path), 'utf8');
const clean = text => (text ?? '').replace(/\s+/g, ' ').trim();
const html = (path) => load(read(path));
const attr = (node, name) => node.attr(name.toLowerCase()) ?? node.attr(name);
const icon = node => (node.attr('class') ?? '').split(/\s+/).find(name => name.startsWith('fa-') && name !== 'fa-chevron-down') ?? '';

/** Reads the object or array literal assigned by `export const x = …;` in a generated data module. */
function literal(path) {
  const text = read(path);
  const assign = text.indexOf('=', text.indexOf('export const'));
  const start = text.slice(assign).search(/[[{]/) + assign;
  const end = text.lastIndexOf(';');
  return JSON.parse(text.slice(start, end));
}

function check(condition, message) {
  if (!condition) throw new Error(`Extraction check failed: ${message}`);
}

function write(name, data) {
  writeFileSync(join(out, name), JSON.stringify(data) + '\n');
  console.log(`  ${name}`);
}

const outerHtml = ($, node) => clean($.html(node));

// ---------- Data modules ----------
const books = literal('features/books.data.ts');
check(Object.keys(books).join() === 'part1,part2,siluvalo', 'three books');
for (const book of Object.values(books)) {
  book.title = clean(book.title);
  for (const chapter of book.chapters) {
    chapter.title = clean(chapter.title);
    chapter.content = chapter.content.trim();
  }
}

const gallery = literal('features/gallery.data.ts');
check(gallery.length === 24, '24 gallery images');

const stories = Object.fromEntries(['en', 'te'].map(lang => {
  const list = literal(`pages/testimonies/stories-${lang}.ts`).map(story => ({
    id: story.id,
    name: clean(story.name),
    role: clean(story.role),
    button: clean(story.button),
    content: story.content.trim()
  }));
  check(list.length > 0, `stories-${lang}`);
  return [lang, list];
}));

const videoData = literal('pages/videos/videos-en.data.ts');
check(read('pages/videos/videos-en.data.ts') === read('pages/videos/videos-te.data.ts'), 'video data is shared by both languages');
const videos = videoData.map(section => ({
  id: section.id,
  cards: section.cards.map(card => ({ key: card.key, id: card.id, category: clean(card.category), title: clean(card.title), info: clean(card.info) }))
}));
check(videos[0].cards.length === 42 && videos[1].cards.length === 391, '42 songs and 391 messages');

// ---------- Route titles and descriptions ----------
const routes = read('content.routes.ts');
const seo = { en: {}, te: {} };
for (const match of routes.matchAll(/path: "(english|telugu)\/([^"]+)",\s*title: ("(?:[^"\\]|\\.)*"),[\s\S]*?data: (\{.*\})\r?\n/g)) {
  const lang = match[1] === 'english' ? 'en' : 'te';
  const data = JSON.parse(match[4]);
  seo[lang][match[2]] = { title: JSON.parse(match[3]), description: data.description };
}
check(Object.keys(seo.en).length === 9 && Object.keys(seo.te).length === 9, 'nine routes per language');

// ---------- Page copy ----------
function page(lang) {
  const file = name => `pages/${name}/${name}-${lang}.html`;

  // Home
  let $ = html(file('home'));
  const heroButtons = $('.hero-buttons a');
  const mission = $('section.section').not('.section-light').first();
  const events = $('section.section-light').first();
  const home = {
    hero: {
      title: clean($('.hero-content h1').text()),
      text: clean($('.hero-content > p').text()),
      cta: clean(heroButtons.eq(0).text()),
      language: clean(heroButtons.eq(1).text())
    },
    mission: {
      title: clean(mission.find('.section-title').text()),
      subtitle: clean(mission.find('.section-subtitle').text()),
      cards: mission.find('.card').map((_, card) => ({
        icon: icon($(card).find('i').first()),
        title: clean($(card).find('h3').text()),
        text: clean($(card).find('p').text())
      })).get()
    },
    events: {
      title: clean(events.find('.section-title').text()),
      subtitle: clean(events.find('.section-subtitle').text()),
      cards: events.find('.card').map((_, card) => ({
        title: clean($(card).find('h3').text()),
        text: clean($(card).find('p').first().text()),
        calendar: $(card).find('.calendar-btn').map((_, button) => ({
          kind: attr($(button), 'hafCalendar'),
          service: attr($(button), 'calendarService'),
          label: clean($(button).text())
        })).get()
      })).get()
    }
  };
  check(home.mission.cards.length === 3 && home.events.cards.length === 3, `${lang} home cards`);
  check(home.events.cards[0].calendar.length === 2 && home.events.cards[1].calendar.length === 2, `${lang} calendar buttons`);

  // Origin
  $ = html(file('origin'));
  const origin = {
    hero: { title: clean($('.origin-hero-content h1').text()), text: clean($('.origin-hero-content p').text()) },
    timeline: $('.timeline-item').map((_, item) => ({
      date: clean($(item).find('.timeline-date').text()),
      title: clean($(item).find('.timeline-content h3').text()),
      text: clean($(item).find('.timeline-content p').text())
    })).get()
  };
  check(origin.timeline.length === 4, `${lang} timeline`);

  // Faith
  $ = html(file('faith'));
  const spotlight = $('.belief-spotlight').first();
  const faith = {
    hero: { title: clean($('.faith-hero-content h1').text()), text: clean($('.faith-hero-content p').text()) },
    beliefs: $('.beliefs-flow .belief-item').map((_, item) => ({
      icon: icon($(item).find('.belief-icon i').first()),
      title: clean($(item).find('.belief-text h3').text()),
      text: clean($(item).find('.belief-text > p').first().text()),
      quote: clean($(item).find('.scripture-highlight q').text()),
      cite: clean($(item).find('.scripture-highlight cite').text())
    })).get(),
    spotlight: {
      icon: icon(spotlight.find('i').first()),
      title: clean(spotlight.find('h2').first().text()),
      text: clean(spotlight.find('p').first().text()),
      quote: clean(spotlight.find('q').first().text()),
      cite: clean(spotlight.find('cite').first().text())
    }
  };
  check(faith.beliefs.length === 9 && faith.beliefs.every(belief => belief.title && belief.text), `${lang} beliefs`);
  check(faith.spotlight.title && faith.spotlight.quote, `${lang} faith spotlight`);

  // Prayer request
  $ = html(`pages/prayer-request/prayer-request-${lang}.html`);
  const prayer = {
    title: clean($('main h1').text()),
    subtitle: clean($('main p.subtitle').text()),
    verses: $('.verses-sidebar .verse').map((_, verse) => ({
      ref: clean($(verse).find('.verse-number').text()),
      text: clean($(verse).find('.verse-text').text())
    })).get(),
    methods: { whatsapp: clean($('.method-btn').eq(0).text()), email: clean($('.method-btn').eq(1).text()) },
    form: literal(`pages/prayer-request/prayer-${lang}.data.ts`)
  };
  check(prayer.verses.length === 9, `${lang} verses`);
  check(prayer.form.options.length === 8, `${lang} prayer options`);

  // Videos
  $ = html(file('videos'));
  const videosPage = {
    hero: { title: clean($('.videos-hero-content h1').text()), text: clean($('.videos-hero-content p').text()) },
    sections: $('.video-section').map((index, section) => ({
      id: String(index),
      title: clean($(section).find('.section-header h2').text()),
      icon: icon($(section).find('.section-header h2 i').first()),
      count: clean($(section).find('.video-count').text()),
      search: $(section).find('.search-box input').attr('placeholder') ?? '',
      shuffle: clean($(section).find('.control-btn').text()),
      categories: $(section).find('.category-btn').map((_, button) => ({
        value: attr($(button), 'hafVideoCategory'),
        label: clean($(button).text())
      })).get()
    })).get()
  };
  check(videosPage.sections.length === 2, `${lang} video sections`);

  // Testimonies
  $ = html(file('testimonies'));
  const testimonies = {
    hero: { title: clean($('.testimonies-hero-content h1').text()), text: clean($('.testimonies-hero-content p').text()) },
    search: $('.search-bar').attr('placeholder') ?? '',
    shuffle: clean($('.control-btn').text()),
    noResults: $('.no-results p').length
      ? $('.no-results p').map((_, p) => clean($(p).text())).get()
      : [clean($('.no-results').text())]
  };
  check(testimonies.noResults.length > 0 && testimonies.noResults.every(Boolean), `${lang} no results copy`);

  // Books
  $ = html(file('books'));
  const booksPage = {
    hero: { title: clean($('.books-hero-content h1').text()), text: clean($('.books-hero-content p').text()) },
    cards: $('.book-card').map((_, card) => ({
      id: attr($(card).find('.read-btn'), 'hafReadBook'),
      alt: $(card).find('.book-cover img').attr('alt') ?? '',
      title: clean($(card).find('.book-info h3').text()),
      author: clean($(card).find('.author').text()),
      description: clean($(card).find('.description').text()),
      language: clean($(card).find('.book-meta span').text()),
      read: clean($(card).find('.read-btn').text()),
      pdf: $(card).find('.download-btn').attr('href') ?? '',
      download: clean($(card).find('.download-btn').text())
    })).get()
  };
  check(booksPage.cards.map(card => card.id).join() === 'part1,part2,siluvalo', `${lang} book cards`);

  // Gallery
  $ = html(file('gallery'));
  const galleryPage = {
    hero: { title: clean($('.gallery-hero-content h1').text()), text: clean($('.gallery-hero-content p').text()) },
    filters: $('.filter-btn').map((_, button) => ({
      value: $(button).attr('data-filter'),
      icon: icon($(button).find('i').first()),
      label: clean($(button).text())
    })).get(),
    alt: clean($('.gallery-item-image img').attr('alt')).replace(/\{\{\s*index \+ 1\s*\}\}/, '{n}'),
    lightbox: {
      label: $('#lightbox').attr('aria-label') ?? '',
      close: $('.close-lightbox').attr('aria-label') ?? '',
      previous: $('.lightbox-prev').attr('aria-label') ?? '',
      next: $('.lightbox-next').attr('aria-label') ?? ''
    }
  };
  check(galleryPage.filters.length === 2 && galleryPage.alt.includes('{n}'), `${lang} gallery copy`);

  return { seo: seo[lang], home, origin, faith, prayer, videos: videosPage, testimonies, books: booksPage, gallery: galleryPage };
}

// ---------- Founder testimony (chosen) ----------
function chosen(lang) {
  const $ = html(`pages/chosen/chosen-${lang}.html`);
  const chapters = $('.chapter').map((_, chapter) => {
    const heading = $(chapter).find('.chapter-header h2').first();
    const blocks = $(chapter).find('.chapter-text').children().map((_, child) => {
      const node = $(child);
      if (node.hasClass('audio-container')) return { type: 'audio', src: attr(node, 'audioSource') };
      return { type: 'html', html: outerHtml($, child) };
    }).get();
    return { icon: icon(heading.find('i').first()), title: clean(heading.text()), blocks };
  }).get();
  const audio = chapters.flatMap(chapter => chapter.blocks).filter(block => block.type === 'audio');
  check(chapters.length === 36, `${lang} has 36 chapters (found ${chapters.length})`);
  check(audio.length === (lang === 'en' ? 81 : 0), `${lang} audio blocks (found ${audio.length})`);
  check(audio.every(block => /^\/src\/audio\/c\d+p\d+\.mp3$/.test(block.src)), `${lang} audio paths`);
  return {
    hero: { title: clean($('section.about .about-text h2').text()), text: clean($('section.about .about-text p').text()) },
    founderAlt: $('section.about .image-container img').attr('alt') ?? '',
    heading: clean($('section.testimony > h2').first().text()),
    chapters
  };
}

console.log('Writing src/content/generated:');
write('books.json', books);
write('gallery.json', gallery);
write('videos.json', videos);
for (const lang of ['en', 'te']) {
  write(`stories-${lang}.json`, stories[lang]);
  write(`chosen-${lang}.json`, chosen(lang));
  write(`pages-${lang}.json`, page(lang));
}
console.log('Done.');
