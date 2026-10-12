import { useState } from 'react';
import Button from '../ui/Button.jsx';
import { formatDateKey, manilaDateKey } from '../../lib/time.js';

// A list of dates the hall is closed. `value` is an array of "YYYY-MM-DD" strings;
// onChange receives the new array. Dates already in the past are dropped when one is added.
export default function ClosedDatesEditor({ value, onChange }) {
  const [draft, setDraft] = useState('');
  const today = manilaDateKey();

  function add() {
    if (!draft || value.includes(draft)) return;
    onChange([...value.filter((date) => date >= today), draft].sort());
    setDraft('');
  }

  return (
    <div>
      <label className="block">
        <span className="label text-muted">Add a closed date</span>
        <span className="mt-2 flex gap-2">
          <input
            type="date"
            min={today}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-surface-2 px-3 text-base text-text"
          />
          <Button variant="ghost" onClick={add} disabled={!draft}>
            Add
          </Button>
        </span>
      </label>

      {value.length === 0 ? (
        <p className="mt-3 text-muted">No closed dates. The hall is open every day.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {value.map((date) => (
            <li key={date} className="flex items-center justify-between gap-4">
              <span className={date < today ? 'text-muted line-through' : ''}>{formatDateKey(date)}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((other) => other !== date))}
                aria-label={`Remove ${formatDateKey(date)}`}
                className="label min-h-11 px-2 text-danger hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
