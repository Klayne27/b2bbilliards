import { dateKeyParts } from '../../lib/time.js';

// Every bookable day at once, in two rows, so nothing has to be scrolled sideways.
// Closed dates are shown but cannot be picked.
export default function DateStrip({ dates, closedDates, value, onChange }) {
  const columns = Math.ceil(dates.length / 2);

  return (
    <div
      role="group"
      aria-label="Choose a date"
      className="grid gap-1.5 sm:gap-2"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {dates.map((dateKey, index) => {
        const { weekday, day, month } = dateKeyParts(dateKey);
        const closed = closedDates.includes(dateKey);
        const selected = dateKey === value;

        return (
          <button
            key={dateKey}
            type="button"
            disabled={closed}
            aria-pressed={selected}
            onClick={() => onChange(dateKey)}
            className={`flex h-16 min-w-0 flex-col items-center justify-center rounded-lg border transition-colors disabled:opacity-40 sm:h-20 ${
              selected ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-muted'
            }`}
          >
            <span className={smallLabel}>{index === 0 ? 'Today' : weekday}</span>
            <span className="font-mono text-lg font-medium leading-tight sm:text-2xl">{day}</span>
            <span className={smallLabel}>{closed ? 'Closed' : month}</span>
          </button>
        );
      })}
    </div>
  );
}

// Tighter than the usual label so "Today" and "Closed" fit a narrow phone column.
const smallLabel = 'font-mono text-[0.5rem] font-medium uppercase tracking-normal sm:text-[0.625rem] sm:tracking-widest';
