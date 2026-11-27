import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Lang, ServiceKey } from '../../content/types';
import { isLive, nextService } from '../../lib/schedule';

const units = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000]
] as const;

type Unit = (typeof units)[number][0];

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** Live countdown to the next service. Every label comes from Intl so it is localised for free. */
export function Countdown({ service, lang }: { service: ServiceKey; lang: Lang }) {
  const locale = lang === 'te' ? 'te-IN' : 'en-IN';
  const now = useNow();

  const format = useMemo(() => {
    const unitFormats = Object.fromEntries(
      units.map(([unit]) => [unit, new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' })])
    ) as Record<Unit, Intl.NumberFormat>;
    return {
      unit: (unit: Unit, value: number) =>
        unitFormats[unit].formatToParts(value).find((part) => part.type === 'unit')?.value ?? unit,
      date: new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata'
      }),
      live: new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(0, 'second')
    };
  }, [locale]);

  if (isLive(service, now)) {
    return (
      <div className="countdown is-live">
        <span className="live-dot" aria-hidden="true" />
        <span className="live-label">{format.live}</span>
      </div>
    );
  }

  const next = nextService(service, now);
  let remaining = Math.max(0, next.start.getTime() - now.getTime());
  const values = units.map(([unit, size]) => {
    const value = Math.floor(remaining / size);
    remaining -= value * size;
    return { unit, value };
  });

  return (
    <div className="countdown">
      <time className="countdown-date" dateTime={next.start.toISOString()}>
        <i className="far fa-calendar-alt" aria-hidden="true" /> {format.date.format(next.start)}
      </time>
      <div className="countdown-grid" aria-hidden="true">
        {values.map(({ unit, value }) => (
          <div key={unit} className="countdown-cell">
            <span className="countdown-value">
              <AnimatePresence>
                <motion.span
                  key={value}
                  initial={{ y: '-70%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '70%', opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
                >
                  {value.toString().padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="countdown-unit">{format.unit(unit, value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
