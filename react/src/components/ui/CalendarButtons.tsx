import type { CalendarAction } from '../../content/types';
import { downloadIcs, openGoogleCalendar } from '../../lib/calendar';

export function CalendarButtons({ actions }: { actions: CalendarAction[] }) {
  if (actions.length === 0) return null;

  return (
    <div className="calendar-actions">
      {actions.map((action) => {
        const google = action.kind === 'google';
        return (
          <button
            key={`${action.kind}-${action.service}`}
            type="button"
            className={google ? 'btn btn-sm btn-gold' : 'btn btn-sm btn-ghost'}
            onClick={() => (google ? openGoogleCalendar(action.service) : downloadIcs(action.service))}
          >
            <i className={google ? 'fab fa-google' : 'fas fa-calendar-plus'} aria-hidden="true" />
            {action.label}
          </button>
        );
      })}
    </div>
  );
}
