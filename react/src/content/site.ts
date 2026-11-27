import type { Lang, PageKey, ServiceKey } from './types';

// Interface copy that lived in the Angular templates and components. Telugu strings are
// checked against the Angular sources by scripts/check-copy.mjs so wording stays identical.

export type NavKey = 'home' | 'about' | 'chosen' | 'origin' | 'faith' | 'gallery' | 'videos' | 'books' | 'testimonies' | 'prayer-request';

export interface SiteCopy {
  langName: string;
  skip: string;
  shell: { loading: string; loadError: string; retry: string; dismiss: string; backToTop: string };
  header: { logoAlt: string; siteName: string; toggle: string; close: string; changeLanguage: string };
  nav: Record<NavKey, string>;
  footer: {
    contact: string;
    email: string;
    connect: string;
    youtube: string;
    location: string;
    mapTitle: string;
    directions: string;
  };
  audio: { play: string; pause: string; position: string; loading: string; retry: string; error: string };
  reader: { close: string; chapter: string; previous: string; next: string };
  readLess: string;
  playVideo: (title: string) => string;
  serviceTimes: Record<ServiceKey, string>;
}

export const site: Record<Lang, SiteCopy> = {
  en: {
    langName: 'English',
    skip: 'Skip to main content',
    shell: {
      loading: 'Loading page...',
      loadError: 'This page could not be loaded. Please try again.',
      retry: 'Try again',
      dismiss: 'Dismiss',
      backToTop: 'Back to top'
    },
    header: {
      logoAlt: 'Holy Army Fellowship Logo',
      siteName: 'Holy Army Fellowship',
      toggle: 'Toggle navigation',
      close: 'Close navigation',
      changeLanguage: 'Change Language'
    },
    nav: {
      home: 'Home',
      about: 'About Us',
      chosen: 'Chosen by God',
      origin: 'Origin of Work',
      faith: 'Statement of Faith',
      gallery: 'Gallery',
      videos: 'Videos',
      books: 'Books',
      testimonies: 'Testimonies',
      'prayer-request': 'Prayer Request'
    },
    footer: {
      contact: 'Contact Us',
      email: 'Email',
      connect: 'Connect With Us',
      youtube: 'Holy Army Fellowship on YouTube',
      location: 'Our Location',
      mapTitle: 'Map showing our location: H.A.F Church Mandavalli',
      directions: 'Get directions on Google Maps'
    },
    audio: {
      play: 'Play audio',
      pause: 'Pause audio',
      position: 'Audio position',
      loading: 'Loading audio…',
      retry: 'Retry audio',
      error: 'Audio could not be loaded. Press play to try again.'
    },
    reader: { close: 'Close reader', chapter: 'Chapter', previous: 'Previous Chapter', next: 'Next Chapter' },
    readLess: 'Read Less',
    playVideo: (title) => 'Play ' + title,
    serviceTimes: {
      sunday: '10:00 AM to 1:00 PM (IST)',
      'second-saturday': '9:30 AM to 2:30 PM (IST)'
    }
  },
  te: {
    langName: 'తెలుగు',
    skip: 'ప్రధాన కంటెంట్‌కు వెళ్ళండి',
    shell: {
      loading: 'పేజీ లోడ్ అవుతోంది...',
      loadError: 'ఈ పేజీ లోడ్ కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
      retry: 'మళ్లీ ప్రయత్నించండి',
      dismiss: 'మూసివేయండి',
      backToTop: 'పేజీ పైకి వెళ్ళండి'
    },
    header: {
      logoAlt: 'పరిశుద్ధ సైనిక సహవాసం లోగో',
      siteName: 'పరిశుద్ధ సైనిక సహవాసం',
      toggle: 'నావిగేషన్ టోగుల్',
      close: 'నావిగేషన్ మూసివేయి',
      changeLanguage: 'భాషను ఎంచుకోండి'
    },
    nav: {
      home: 'హోమ్',
      about: 'మా గురించి',
      chosen: 'దేవునిచే ఎంచుకోబడిన',
      origin: 'సహవాసం యొక్క మూలం',
      faith: 'విశ్వాస ప్రకటన',
      gallery: 'గ్యాలరీ',
      videos: 'వీడియోస్',
      books: 'పుస్తకాలు',
      testimonies: 'సాక్ష్యాలు',
      'prayer-request': 'ప్రార్థన అభ్యర్థన'
    },
    footer: {
      contact: 'సంప్రదించండి',
      email: 'ఇమెయిల్',
      connect: 'మమ్మల్ని అనుసరించండి',
      youtube: 'YouTubeలో పరిశుద్ధ సైనిక సహవాసం',
      location: 'మా స్థానం',
      mapTitle: 'మా చర్చి స్థానం: హెచ్.ఏ.ఎఫ్. చర్చి, మండవల్లి',
      directions: 'Google Mapsలో దారి చూడండి'
    },
    audio: {
      play: 'ఆడియో ప్లే చేయండి',
      pause: 'ఆడియో ఆపండి',
      position: 'ఆడియో స్థానం',
      loading: 'ఆడియో లోడ్ అవుతోంది…',
      retry: 'ఆడియోను మళ్లీ ప్రయత్నించండి',
      error: 'ఆడియో లోడ్ కాలేదు. మళ్లీ ప్రయత్నించడానికి ప్లే నొక్కండి.'
    },
    reader: { close: 'పుస్తకాన్ని మూసివేయండి', chapter: 'అధ్యాయం', previous: 'మునుపటి అధ్యాయం', next: 'తదుపరి అధ్యాయం' },
    readLess: 'తక్కువ చూపించు',
    playVideo: (title) => 'ప్లే చేయండి: ' + title,
    serviceTimes: {
      sunday: 'ఉదయం 10:00 నుండి మధ్యాహ్నం 1:00 వరకు (IST)',
      'second-saturday': 'ఉదయం 9:30 నుండి మధ్యాహ్నం 2:30 వరకు (IST)'
    }
  }
};

export const navIcons: Record<NavKey, string> = {
  home: 'fa-home',
  about: 'fa-scroll',
  chosen: 'fa-hand-holding-heart',
  origin: 'fa-history',
  faith: 'fa-cross',
  gallery: 'fa-images',
  videos: 'fa-video',
  books: 'fa-book-bible',
  testimonies: 'fa-dove',
  'prayer-request': 'fa-praying-hands'
};

/** The header shows About Us as a dropdown containing these pages. */
export const aboutPages: PageKey[] = ['chosen', 'origin', 'faith'];
export const primaryPages: PageKey[] = ['gallery', 'videos', 'books', 'testimonies', 'prayer-request'];

export const contact = {
  email: 'Haf@holyarmyfellowship.org',
  youtube: 'https://www.youtube.com/@holyarmyfellowship4726',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3825.2903131521607!2d81.15606487460877!3d16.511434927449184!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a361874a5c9d229%3A0xb56ba61ede1af540!2sH.A.F%20Church%20Mandavalli!5e0!3m2!1sen!2sin!4v1737304566845!5m2!1sen!2sin',
  directions: 'https://www.google.com/maps/search/?api=1&query=H.A.F%20Church%20Mandavalli',
  whatsapp: 'https://wa.me/918639067225'
};

export const neutral = {
  splash: 'Welcome to HOLY ARMY FELLOWSHIP',
  languageTitle: 'Holy Army Fellowship',
  languageSubtitle: 'Select your preferred language',
  english: 'English',
  telugu: 'Telugu',
  teluguNative: 'తెలుగు',
  splashTitle: 'Holy Army Fellowship - Loading',
  languagePageTitle: 'Welcome - Holy Army Fellowship'
};
