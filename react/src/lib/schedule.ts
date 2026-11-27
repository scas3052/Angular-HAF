import type { ServiceKey } from '../content/types';

// Services run on India Standard Time, which has no daylight saving, so a fixed offset lets
// UTC getters read IST wall-clock values regardless of the visitor's own time zone.
const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;

interface ServiceDefinition {
  /** Minutes after IST midnight. */
  start: number;
  end: number;
  title: string;
  description: string;
}

const services: Record<ServiceKey, ServiceDefinition> = {
  sunday: {
    start: 600,
    end: 780,
    title: 'Sunday Service',
    description: 'Weekly Sunday Service at Holy Army Fellowship'
  },
  'second-saturday': {
    start: 570,
    end: 870,
    title: 'Second Saturday Service',
    description: 'Monthly Second Saturday Service at Holy Army Fellowship'
  }
};

export interface ServiceOccurrence {
  start: Date;
  end: Date;
  title: string;
  description: string;
}

function secondSaturday(year: number, month: number): Date {
  const date = new Date(Date.UTC(year, month, 1));
  date.setUTCDate(8 + ((6 - date.getUTCDay() + 7) % 7));
  return date;
}

function at(day: Date, minutes: number): Date {
  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, minutes) - IST_OFFSET_MS);
}

/** This week's Sunday or this month's second Saturday, in IST. */
function currentDay(key: ServiceKey, now: Date): Date {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  return key === 'sunday'
    ? new Date(Date.UTC(year, month, ist.getUTCDate() + ((7 - ist.getUTCDay()) % 7)))
    : secondSaturday(year, month);
}

/** The next service that has not started yet. */
export function nextService(key: ServiceKey, now = new Date()): ServiceOccurrence {
  const definition = services[key];
  let day = currentDay(key, now);
  if (at(day, definition.start) < now) {
    const ist = new Date(now.getTime() + IST_OFFSET_MS);
    day =
      key === 'sunday'
        ? new Date(day.getTime() + 7 * DAY_MS)
        : secondSaturday(ist.getUTCFullYear(), ist.getUTCMonth() + 1);
  }
  return {
    start: at(day, definition.start),
    end: at(day, definition.end),
    title: definition.title,
    description: definition.description
  };
}

/** Whether the service is happening right now. */
export function isLive(key: ServiceKey, now = new Date()): boolean {
  const definition = services[key];
  const day = currentDay(key, now);
  return at(day, definition.start) <= now && now < at(day, definition.end);
}
