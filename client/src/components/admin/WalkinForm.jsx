import { useState } from 'react';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { useCreateAdminBooking } from '../../hooks/useAdminQueries.js';
import { formatDateKey, formatHourRange } from '../../lib/time.js';
import { peso } from '../../lib/money.js';

const typeButton = (active) =>
  `min-h-12 flex-1 rounded-lg border font-semibold ${active ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface-2'}`;

// Adds a walk-in or a block for the cell that was tapped: { date, tableNo, startHour }.
// Hours can run up to closing time. The server refuses it if any of those hours is taken.
export default function WalkinForm({ slot, closeHour, ratePerHour, onDone }) {
  const [type, setType] = useState('walkin');
  const [hours, setHours] = useState(1);
  const [values, setValues] = useState({ name: '', mobile: '', note: '' });
  const create = useCreateAdminBooking();

  const maxHours = closeHour - slot.startHour;
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    create.mutate({ type, ...slot, hours, ...values }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="font-semibold">
        Table {slot.tableNo} · {formatDateKey(slot.date)}
        <span className="block font-mono text-sm font-normal text-muted">
          {formatHourRange(slot.startHour, slot.startHour + hours)}
          {type === 'walkin' && ` · ${peso(hours * ratePerHour)} at the hall`}
        </span>
      </p>

      <div role="group" aria-label="What is this?" className="flex gap-2">
        <button type="button" aria-pressed={type === 'walkin'} onClick={() => setType('walkin')} className={typeButton(type === 'walkin')}>
          Walk-in
        </button>
        <button type="button" aria-pressed={type === 'block'} onClick={() => setType('block')} className={typeButton(type === 'block')}>
          Block table
        </button>
      </div>

      <div>
        <p className="label text-muted">Hours</p>
        <div className="mt-2 flex items-center gap-3">
          <Button variant="ghost" aria-label="One hour less" disabled={hours <= 1} onClick={() => setHours(hours - 1)}>
            −
          </Button>
          <span aria-live="polite" className="min-w-16 text-center font-mono text-2xl font-medium">
            {hours}
          </span>
          <Button variant="ghost" aria-label="One hour more" disabled={hours >= maxHours} onClick={() => setHours(hours + 1)}>
            +
          </Button>
          <button type="button" onClick={() => setHours(maxHours)} className="label min-h-11 px-2 text-accent hover:underline">
            Until closing
          </button>
        </div>
      </div>

      {type === 'walkin' && (
        <>
          <Field label="Name (optional)" name="name" maxLength={60} value={values.name} onChange={set('name')} />
          <Field label="Mobile (optional)" name="mobile" type="tel" inputMode="tel" maxLength={20} value={values.mobile} onChange={set('mobile')} />
        </>
      )}
      <Field
        label={type === 'block' ? 'Reason (optional)' : 'Note (optional)'}
        name="note"
        maxLength={200}
        placeholder={type === 'block' ? 'Cloth repair' : ''}
        value={values.note}
        onChange={set('note')}
      />

      {create.isError && <Alert>{create.error.message}</Alert>}

      <Button type="submit" disabled={create.isPending} className="w-full">
        {create.isPending ? 'Saving…' : type === 'walkin' ? 'Add walk-in' : 'Block table'}
      </Button>
    </form>
  );
}
