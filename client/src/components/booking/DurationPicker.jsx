import { peso } from '../../lib/money.js';

// One chip per allowed length. A chip is disabled when the following hours on that
// table are not all free (or would run past closing), which `maxFree` already accounts for.
export default function DurationPicker({ maxHours, maxFree, value, ratePerHour, onChange }) {
  const options = Array.from({ length: maxHours }, (_, i) => i + 1);

  return (
    <div role="group" aria-label="How many hours?" className="flex flex-wrap gap-2">
      {options.map((hours) => {
        const selected = hours === value;

        return (
          <button
            key={hours}
            type="button"
            disabled={hours > maxFree}
            aria-pressed={selected}
            onClick={() => onChange(hours)}
            className={`min-h-12 flex-1 rounded-lg border px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              selected ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-muted'
            }`}
          >
            {hours} {hours === 1 ? 'hr' : 'hrs'}
            <span className="ml-2 font-mono font-medium opacity-80">{peso(hours * ratePerHour)}</span>
          </button>
        );
      })}
    </div>
  );
}
