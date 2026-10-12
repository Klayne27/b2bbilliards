import { useState } from 'react';
import Alert from '../../components/ui/Alert.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import BookingSheet from '../../components/admin/BookingSheet.jsx';
import { bookingLabel } from '../../components/admin/Timeline.jsx';
import { useAdminBookings } from '../../hooks/useAdminQueries.js';
import { STATUS_INFO } from '../../lib/bookingStatus.js';
import { formatBookingTime } from '../../lib/time.js';
import { peso } from '../../lib/money.js';

const TYPES = { online: 'Online', walkin: 'Walk-in', block: 'Block' };
const noFilters = { q: '', date: '', status: '', type: '' };
const control = 'h-12 w-full rounded-lg border border-line bg-surface-2 px-3 text-base text-text';

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="label text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={`mt-2 ${control}`}>
        <option value="">All</option>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function BookingRow({ booking, onOpen }) {
  const { dateLabel, timeLabel } = formatBookingTime(booking.startAt, booking.hours);
  const info = STATUS_INFO[booking.status];

  return (
    <li>
      <button type="button" onClick={onOpen} className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 text-left hover:bg-surface">
        <span className="min-w-0">
          <span className="block truncate font-semibold">{bookingLabel(booking)}</span>
          <span className="block text-sm text-muted">
            {dateLabel} · {timeLabel} · Table {booking.tableNo}
          </span>
          <span className="block font-mono text-sm text-muted">
            {booking.ref} · {TYPES[booking.type]}
            {booking.type !== 'block' && ` · ${peso(booking.totalAmount)}`}
          </span>
        </span>
        <span className="flex flex-wrap gap-2">
          <Badge tone={info.tone}>{info.label}</Badge>
          {booking.refundStatus === 'due' && <Badge tone="accent">Refund owed</Badge>}
        </span>
      </button>
    </li>
  );
}

export default function Bookings() {
  const [draft, setDraft] = useState(noFilters); // what is typed in the form
  const [filters, setFilters] = useState(noFilters); // what was last applied
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  const { data, isPending, isError, error, isPlaceholderData } = useAdminBookings({ ...filters, page });
  const bookings = data?.items ?? [];
  const selected = bookings.find((booking) => booking.id === selectedId) ?? null;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const setField = (field) => (value) => setDraft((current) => ({ ...current, [field]: value }));

  function apply(next) {
    setFilters(next);
    setPage(1);
  }

  function handleSubmit(event) {
    event.preventDefault();
    apply({ ...draft, q: draft.q.trim() });
  }

  const statusOptions = Object.fromEntries(Object.entries(STATUS_INFO).map(([key, info]) => [key, info.label]));

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="label text-muted">Every booking</p>
        <h1 className="display mt-2 text-[clamp(2rem,6vw,3.5rem)]">
          Bookings<span className="text-accent">.</span>
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <label className="col-span-2 block md:col-span-4">
          <span className="label text-muted">Search name, mobile, or code</span>
          <input type="search" value={draft.q} maxLength={40} onChange={(event) => setField('q')(event.target.value)} className={`mt-2 ${control}`} />
        </label>
        <label className="block">
          <span className="label text-muted">Date</span>
          <input type="date" value={draft.date} onChange={(event) => setField('date')(event.target.value)} className={`mt-2 ${control}`} />
        </label>
        <Select label="Status" value={draft.status} onChange={setField('status')} options={statusOptions} />
        <Select label="Type" value={draft.type} onChange={setField('type')} options={TYPES} />
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1 px-3">
            Apply
          </Button>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(noFilters);
            apply(noFilters);
          }}
          className="label col-span-2 min-h-11 justify-self-start text-muted hover:text-text md:col-span-4"
        >
          Clear filters
        </button>
      </form>

      {isError && <Alert>{error.message}</Alert>}
      {isPending && <Skeleton className="h-96 w-full" />}

      {data && (
        <>
          <p className="text-muted">
            {data.total} {data.total === 1 ? 'booking' : 'bookings'}, newest first
          </p>
          <ul className={`divide-y divide-line border-y border-line ${isPlaceholderData ? 'opacity-60' : ''}`}>
            {bookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} onOpen={() => setSelectedId(booking.id)} />
            ))}
          </ul>
          {data.total === 0 && <p className="text-muted">Nothing matches those filters.</p>}

          {lastPage > 1 && (
            <div className="flex items-center justify-between gap-4">
              <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ← Newer
              </Button>
              <span className="label text-muted">
                Page {page} of {lastPage}
              </span>
              <Button variant="ghost" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
                Older →
              </Button>
            </div>
          )}
        </>
      )}

      <BookingSheet booking={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}
