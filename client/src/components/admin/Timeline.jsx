import { formatHour, manilaHour } from '../../lib/time.js';
import { STATUS_INFO } from '../../lib/bookingStatus.js';

// Bookings that occupy (or occupied) a table. Cancelled, expired, rejected, and no-show
// bookings released their table, so they are left off the grid; find them in Bookings.
export const TIMELINE_STATUSES = ['pending_payment', 'payment_review', 'confirmed', 'completed'];

const blockStyles = {
  pending_payment: 'border-dashed border-muted bg-surface-2 text-muted',
  payment_review: 'border-info bg-info/15 text-info',
  confirmed: 'border-ok bg-ok/15 text-ok',
  completed: 'border-line bg-surface-2 text-muted',
};

// What to write on a block, and what to call its state.
export function bookingLabel(booking) {
  if (booking.type === 'block') return booking.note ?? 'Blocked';
  return booking.customerName ?? (booking.type === 'walkin' ? 'Walk-in' : 'Customer');
}

function stateLabel(booking) {
  if (booking.type === 'block') return 'Block';
  if (booking.type === 'walkin' && booking.status === 'confirmed') return 'Walk-in';
  return STATUS_INFO[booking.status].label;
}

// One day at a glance: hours down the side, one column per table, each booking drawn as a
// block as tall as its hours. `currentHour` (or null) marks the row for "now"; hours before
// `firstOpenHour` are over and cannot take a new walk-in.
export default function Timeline({ bookings, tableCount, openHour, closeHour, currentHour, firstOpenHour, onSelect, onPickEmpty }) {
  const hours = Array.from({ length: closeHour - openHour }, (_, i) => openHour + i);
  const tableNos = Array.from({ length: tableCount }, (_, i) => i + 1);
  const columns = `3.25rem repeat(${tableCount}, minmax(0, 1fr))`;

  const visible = bookings.filter((booking) => {
    const startHour = manilaHour(booking.startAt);
    return TIMELINE_STATUSES.includes(booking.status) && booking.tableNo <= tableCount && startHour >= openHour && startHour < closeHour;
  });

  return (
    <div>
      <div aria-hidden="true" className="grid gap-1 pb-2" style={{ gridTemplateColumns: columns }}>
        <span />
        {tableNos.map((tableNo) => (
          <span key={tableNo} className="label text-center text-muted">
            Table {tableNo}
          </span>
        ))}
      </div>

      <div className="grid gap-1" style={{ gridTemplateColumns: columns, gridTemplateRows: `repeat(${hours.length}, 3rem)` }}>
        {hours.map((hour, row) => (
          <span
            key={hour}
            style={{ gridColumn: 1, gridRow: row + 1 }}
            className={`flex items-start font-mono text-sm ${hour === currentHour ? 'text-accent' : 'text-muted'}`}
          >
            {formatHour(hour)}
          </span>
        ))}

        {/* Empty cells are drawn first; bookings are placed on top and cover the ones they use. */}
        {hours.flatMap((hour, row) =>
          tableNos.map((tableNo) => (
            <button
              key={`${hour}-${tableNo}`}
              type="button"
              disabled={hour < firstOpenHour}
              onClick={() => onPickEmpty(tableNo, hour)}
              style={{ gridColumn: tableNo + 1, gridRow: row + 1 }}
              aria-label={`Table ${tableNo}, ${formatHour(hour)}, empty. Add a walk-in or block.`}
              className={`rounded-lg border text-muted/0 hover:text-muted disabled:opacity-40 ${
                hour === currentHour ? 'border-accent/40' : 'border-line/60'
              } enabled:hover:border-muted`}
            >
              +
            </button>
          )),
        )}

        {visible.map((booking) => {
          const startHour = manilaHour(booking.startAt);
          const striped = booking.type === 'block' ? 'taken-stripes' : '';

          return (
            <button
              key={booking.id}
              type="button"
              onClick={() => onSelect(booking)}
              style={{ gridColumn: booking.tableNo + 1, gridRow: `${startHour - openHour + 1} / span ${booking.hours}` }}
              aria-label={`Table ${booking.tableNo}, ${formatHour(startHour)}, ${bookingLabel(booking)}, ${stateLabel(booking)}`}
              className={`z-[1] flex min-w-0 flex-col items-start justify-start overflow-hidden rounded-lg border px-2 py-1 text-left ${blockStyles[booking.status]} ${striped}`}
            >
              <span className="w-full truncate text-sm font-semibold text-text">{bookingLabel(booking)}</span>
              <span className="label w-full truncate text-[0.625rem]">{stateLabel(booking)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
