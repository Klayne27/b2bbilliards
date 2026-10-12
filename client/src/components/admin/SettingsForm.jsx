import { useState } from 'react';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import ClosedDatesEditor from './ClosedDatesEditor.jsx';
import QrUpload from './QrUpload.jsx';
import { useSaveSettings } from '../../hooks/useAdminQueries.js';
import { formatHour } from '../../lib/time.js';

// Number boxes, in the order they appear. min/max match the server's limits
// (server/src/validators/settingsValidators.js), which are what actually enforce them.
const RULES = [
  { name: 'depositPercent', label: 'Pay when booking (%)', min: 1, max: 100, hint: '100 means customers pay in full. Lower means a deposit, with the rest paid at the hall.' },
  { name: 'holdMinutes', label: 'Minutes to pay', min: 1, max: 120, hint: 'How long an unpaid booking holds its table.' },
  { name: 'maxHoursPerBooking', label: 'Most hours per booking', min: 1, max: 12 },
  { name: 'minLeadMinutes', label: 'Earliest online booking (minutes from now)', min: 0, max: 1440, hint: 'Gives you time to approve the payment.' },
  { name: 'maxAdvanceDays', label: 'Furthest ahead (days)', min: 0, max: 60 },
  { name: 'cancelCutoffHours', label: 'Free cancellation until (hours before)', min: 0, max: 72 },
  { name: 'noShowGraceMinutes', label: 'No-show grace (minutes)', min: 0, max: 120 },
];

const NUMBER_FIELDS = ['tableCount', 'ratePerHour', 'openHour', 'closeHour', ...RULES.map((rule) => rule.name)];
const select = 'mt-2 block h-12 w-full rounded-lg border border-line bg-surface-2 px-3 text-base text-text';

function Group({ title, children }) {
  return (
    <fieldset className="space-y-5 border-t border-line pt-6">
      <legend className="label float-left mb-5 w-full text-accent">{title}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

function HourSelect({ label, value, onChange, from, to }) {
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <label className="block flex-1">
      <span className="label text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={select}>
        {hours.map((hour) => (
          <option key={hour} value={hour}>
            {formatHour(hour)}
          </option>
        ))}
      </select>
    </label>
  );
}

// `config` is the saved settings. The form keeps its own copy as text while the owner types
// and turns the number fields back into numbers when saving.
export default function SettingsForm({ config }) {
  const [values, setValues] = useState(() => ({ ...config }));
  const save = useSaveSettings();

  const set = (name) => (valueOrEvent) => {
    const value = valueOrEvent?.target ? valueOrEvent.target.value : valueOrEvent;
    setValues((current) => ({ ...current, [name]: value }));
    save.reset(); // hide the last "Saved" or error once something is edited
  };

  function handleSubmit(event) {
    event.preventDefault();
    const { gcashQrUrl, ...body } = values; // the QR has its own upload
    for (const name of NUMBER_FIELDS) body[name] = Number(body[name]);
    save.mutate(body);
  }

  const number = (name, label, min, max, hint) => (
    <Field
      key={name}
      label={label}
      name={name}
      type="number"
      inputMode="numeric"
      required
      min={min}
      max={max}
      step={1}
      value={values[name]}
      onChange={set(name)}
      hint={hint}
    />
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-10 pb-28">
      <Group title="Hall">
        <Field label="Hall name" name="hallName" required maxLength={60} value={values.hallName} onChange={set('hallName')} />
        <Field label="Contact number" name="contactMobile" type="tel" inputMode="tel" required maxLength={20} value={values.contactMobile} onChange={set('contactMobile')} hint="Shown on the website for customers to call." />
      </Group>

      <Group title="Tables, rate, and hours">
        {number('tableCount', 'Number of tables', 1, 10)}
        {number('ratePerHour', 'Rate per table, per hour (₱)', 1, 5000, 'Changes apply to new bookings only. Existing bookings keep their price.')}
        <div className="flex gap-4">
          <HourSelect label="Opens" value={values.openHour} onChange={set('openHour')} from={0} to={23} />
          <HourSelect label="Closes" value={values.closeHour} onChange={set('closeHour')} from={1} to={24} />
        </div>
      </Group>

      <Group title="Booking rules">{RULES.map((rule) => number(rule.name, rule.label, rule.min, rule.max, rule.hint))}</Group>

      <Group title="GCash">
        <Field label="Account name" name="gcashName" required maxLength={60} value={values.gcashName} onChange={set('gcashName')} />
        <Field label="GCash number" name="gcashNumber" type="tel" inputMode="tel" required maxLength={20} value={values.gcashNumber} onChange={set('gcashNumber')} />
        <QrUpload currentUrl={config.gcashQrUrl} />
      </Group>

      <Group title="Closed dates">
        <ClosedDatesEditor value={values.closedDates} onChange={set('closedDates')} />
        <p className="text-sm text-muted">Customers cannot book a closed date. Bookings already made for it stay as they are.</p>
      </Group>

      <div className="fixed inset-x-0 bottom-14 z-10 border-t border-line bg-bg/95 px-5 py-3 backdrop-blur md:bottom-0 md:left-56 md:px-8">
        <div className="flex max-w-xl flex-col gap-3">
          {save.isError && <Alert>{save.error.message}</Alert>}
          {save.isSuccess && <Alert tone="ok">Saved.</Alert>}
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save settings'}
          </Button>
        </div>
      </div>
    </form>
  );
}
