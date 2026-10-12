import { useState } from 'react';
import Alert from '../../components/ui/Alert.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Timeline, { TIMELINE_STATUSES } from '../../components/admin/Timeline.jsx';
import BookingSheet from '../../components/admin/BookingSheet.jsx';
import { useConfig } from '../../hooks/useConfig.js';
import { useAdminBookings } from '../../hooks/useAdminQueries.js';
import { addDays, formatDateKey, manilaDateKey, manilaHour } from '../../lib/time.js';

const navButton = 'label flex min-h-11 items-center rounded-lg border border-line px-4 hover:bg-surface-2';

export default function Today() {
  const today = manilaDateKey();
  const [date, setDate] = useState(today);
  const [selectedId, setSelectedId] = useState(null);

  const { data: config } = useConfig();
  const { data, isPending, isError, error } = useAdminBookings({ date });

  const bookings = data?.items ?? [];
  const onGrid = bookings.filter((booking) => TIMELINE_STATUSES.includes(booking.status));
  // Looked up from the live list each time, so the open sheet updates when the data refreshes.
  const selected = bookings.find((booking) => booking.id === selectedId) ?? null;
  const isToday = date === today;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="label text-muted">{isToday ? 'Today' : 'Schedule'}</p>
        <h1 className="display mt-2 text-[clamp(2rem,6vw,3.5rem)]">
          {formatDateKey(date)}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-2 text-muted">
          {onGrid.length} {onGrid.length === 1 ? 'booking' : 'bookings'} on the tables
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={navButton} onClick={() => setDate(addDays(date, -1))}>
          ← Previous day
        </button>
        <button type="button" className={navButton} onClick={() => setDate(today)} disabled={isToday}>
          Today
        </button>
        <button type="button" className={navButton} onClick={() => setDate(addDays(date, 1))}>
          Next day →
        </button>
      </div>

      {isError && <Alert>{error.message}</Alert>}
      {(isPending || !config) && !isError && <Skeleton className="h-96 w-full" />}

      {data && config && (
        <Timeline
          bookings={bookings}
          tableCount={config.tableCount}
          openHour={config.openHour}
          closeHour={config.closeHour}
          currentHour={isToday ? manilaHour(new Date()) : null}
          onSelect={(booking) => setSelectedId(booking.id)}
        />
      )}

      <p className="text-sm text-muted">
        Tap a booking for details. Cancelled, expired, and rejected bookings are not on the grid.
      </p>

      <BookingSheet booking={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}
