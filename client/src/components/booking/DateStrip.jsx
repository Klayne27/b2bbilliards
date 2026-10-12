import { dateKeyParts } from '../../lib/time.js';

// A sideways-scrolling row of days. Closed dates are shown but cannot be picked.
export default function DateStrip({ dates, closedDates, value, onChange }) {
  return (
    <div role="group" aria-label="Choose a date" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8">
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
            aria-label={`${weekday} ${month} ${day}${closed ? ', closed' : ''}`}
            onClick={() => onChange(dateKey)}
            className={`flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-lg border transition-colors disabled:opacity-40 ${
              selected ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-muted'
            }`}
          >
            <span className="label text-[0.625rem]">{index === 0 ? 'Today' : weekday}</span>
            <span className="font-mono text-2xl font-medium leading-tight">{day}</span>
            <span className="label text-[0.625rem]">{closed ? 'Closed' : month}</span>
          </button>
        );
      })}
    </div>
  );
}
