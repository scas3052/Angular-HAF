export type Lang = 'en' | 'te';

export type PageKey =
  | 'home'
  | 'chosen'
  | 'origin'
  | 'faith'
  | 'gallery'
  | 'videos'
  | 'books'
  | 'testimonies'
  | 'prayer-request';

export interface Hero {
  title: string;
  text: string;
}

export interface SeoEntry {
  title: string;
  description: string;
}

export interface IconCard {
  icon: string;
  title: string;
  text: string;
}

export type ServiceKey = 'sunday' | 'second-saturday';

export interface CalendarAction {
  kind: 'google' | 'download';
  service: ServiceKey;
  label: string;
}

export interface EventCard {
  title: string;
  text: string;
  calendar: CalendarAction[];
}

export interface HomeCopy {
  hero: Hero & { cta: string; language: string };
  mission: { title: string; subtitle: string; cards: IconCard[] };
  events: { title: string; subtitle: string; cards: EventCard[] };
}

export interface TimelineEntry {
  date: string;
  title: string;
  text: string;
}

export interface OriginCopy {
  hero: Hero;
  timeline: TimelineEntry[];
}

export interface Belief extends IconCard {
  quote: string;
  cite: string;
}

export interface FaithCopy {
  hero: Hero;
  beliefs: Belief[];
  spotlight: Belief;
}

export interface FieldCopy {
  label: string;
  placeholder: string;
}

export interface Option {
  value: string;
  label: string;
}

export interface PrayerCopy {
  title: string;
  subtitle: string;
  verses: { ref: string; text: string }[];
  methods: { whatsapp: string; email: string };
  form: {
    fields: Record<'name' | 'place' | 'prayer-type' | 'prayer-request' | 'email', FieldCopy>;
    options: Option[];
    whatsappLabel: string;
    emailLabel: string;
    whatsappToast: string;
    successToast: string;
    errorToast: string;
    whatsappTemplate: string;
    accessKey: string;
  };
}

export type VideoSectionId = '0' | '1';

export interface VideoSectionCopy {
  id: VideoSectionId;
  title: string;
  icon: string;
  count: string;
  search: string;
  shuffle: string;
  categories: Option[];
}

export interface VideosCopy {
  hero: Hero;
  sections: VideoSectionCopy[];
}

export interface TestimoniesCopy {
  hero: Hero;
  search: string;
  shuffle: string;
  noResults: string[];
}

export type BookId = 'part1' | 'part2' | 'siluvalo';

export interface BookCard {
  id: BookId;
  alt: string;
  title: string;
  author: string;
  description: string;
  language: string;
  read: string;
  pdf: string;
  download: string;
}

export interface BooksCopy {
  hero: Hero;
  cards: BookCard[];
}

export interface GalleryCopy {
  hero: Hero;
  filters: { value: string; icon: string; label: string }[];
  alt: string;
  lightbox: { label: string; close: string; previous: string; next: string };
}

export interface PagesCopy {
  seo: Record<PageKey, SeoEntry>;
  home: HomeCopy;
  origin: OriginCopy;
  faith: FaithCopy;
  prayer: PrayerCopy;
  videos: VideosCopy;
  testimonies: TestimoniesCopy;
  books: BooksCopy;
  gallery: GalleryCopy;
}

export interface Book {
  title: string;
  chapters: { title: string; content: string }[];
}

export type Books = Record<BookId, Book>;

export interface GalleryImage {
  src: string;
  category: string;
  width: number;
  height: number;
}

export interface VideoCard {
  key: string;
  id: string;
  category: string;
  title: string;
  info: string;
}

export interface VideoSection {
  id: VideoSectionId;
  cards: VideoCard[];
}

export interface Story {
  id: number;
  name: string;
  role: string;
  button: string;
  content: string;
}

export type ChosenBlock = { type: 'html'; html: string } | { type: 'audio'; src: string };

export interface ChosenChapter {
  icon: string;
  title: string;
  blocks: ChosenBlock[];
}

export interface ChosenCopy {
  hero: Hero;
  founderAlt: string;
  heading: string;
  chapters: ChosenChapter[];
}
