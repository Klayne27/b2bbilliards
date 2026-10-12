import { formatHour } from '../../lib/time.js';

const cellStyles = {
  free: 'border-line text-text hover:border-accent',
  taken: 'taken-stripes border-transparent text-muted',
  unavailable: 'border-transparent text-muted/50',
  selected: 'border-accent bg-accent text-accent-ink',
};

const cellText = { free: 'Free', taken: 'Taken', unavailable: '—', selected: '✓' };

// Rows are hours, columns are tables. Each free cell is a button with a 48 px tap target.
// `selection` is { tableNo, startHour, hours } or null.
export default function SlotGrid({ rows, tableCount, selection, onPick }) {
  const tableNos = Array.from({ length: tableCount }, (_, i) => i + 1);
  const columns = { gridTemplateColumns: `3.25rem repeat(${tableCount}, minmax(0, 1fr))` };

  const isSelected = (tableNo, hour) =>
    selection?.tableNo === tableNo && hour >= selection.startHour && hour < selection.startHour + selection.hours;

  return (
    <div role="group" aria-label="Choose a table and start time">
      <div aria-hidden="true" className="sticky top-22 z-10 grid gap-2 bg-bg py-2" style={columns}>
        <span />
        {tableNos.map((tableNo) => (
          <span key={tableNo} className="label text-center text-muted">
            Table {tableNo}
          </span>
        ))}
      </div>

      <div className="grid gap-2" style={columns}>
        {rows.map((row) => (
          <div key={row.hour} className="contents">
            <span className="flex h-12 items-center font-mono text-sm text-muted">{formatHour(row.hour)}</span>

            {tableNos.map((tableNo) => {
              const state = isSelected(tableNo, row.hour) ? 'selected' : row.tables[tableNo - 1];

              return (
                <button
                  key={tableNo}
                  type="button"
                  disabled={state === 'taken' || state === 'unavailable'}
                  aria-pressed={state === 'selected'}
                  aria-label={`Table ${tableNo}, ${formatHour(row.hour)}, ${state}`}
                  onClick={() => onPick(tableNo, row.hour)}
                  className={`label h-12 rounded-lg border text-[0.6875rem] transition-colors disabled:cursor-not-allowed ${cellStyles[state]}`}
                >
                  {cellText[state]}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
