import type { ServiceKey } from '../content/types';
import { nextService } from './schedule';

const location = 'H.A.F Church Mandavalli';

function calendarDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[,;]/g, '\\$&');
}

export function openGoogleCalendar(key: ServiceKey): void {
  const service = nextService(key);
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', service.title);
  url.searchParams.set('details', service.description);
  url.searchParams.set('location', location);
  url.searchParams.set('dates', `${calendarDate(service.start)}/${calendarDate(service.end)}`);
  window.open(url.toString(), '_blank', 'noopener,noreferrer');
}

export function downloadIcs(key: ServiceKey): void {
  const service = nextService(key);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HAF//Church Services//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@holyarmyfellowship.org`,
    `DTSTAMP:${calendarDate(new Date())}`,
    `DTSTART:${calendarDate(service.start)}`,
    `DTEND:${calendarDate(service.end)}`,
    `SUMMARY:${escapeText(service.title)}`,
    `DESCRIPTION:${escapeText(service.description)}`,
    `LOCATION:${escapeText(location)}`,
    'URL:https://holyarmyfellowship.org',
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${service.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
