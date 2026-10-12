import { useState } from 'react';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import { normalizeMobile } from '../../lib/phone.js';
import { peso } from '../../lib/money.js';

function validate({ name, mobile }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Enter your name.';
  if (!normalizeMobile(mobile)) errors.mobile = 'Enter a valid PH mobile number, for example 0917 123 4567.';
  return errors;
}

// Name and mobile only. These checks are for quick feedback; the server validates again.
export default function DetailsForm({ amountDue, holdMinutes, isPending, onSubmit, children }) {
  const [values, setValues] = useState({ name: '', mobile: '' });
  const [errors, setErrors] = useState({});

  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({ name: values.name.trim(), mobile: normalizeMobile(values.mobile) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field
        label="Your name"
        name="name"
        autoComplete="name"
        maxLength={60}
        value={values.name}
        onChange={set('name')}
        error={errors.name}
      />
      <Field
        label="Mobile number"
        name="mobile"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0917 123 4567"
        maxLength={20}
        value={values.mobile}
        onChange={set('mobile')}
        error={errors.mobile}
        hint="You will need this number to check or cancel your booking."
      />

      {children}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Reserving…' : `Reserve & pay ${peso(amountDue)}`}
      </Button>

      <p className="text-sm text-muted">
        We hold your table for {holdMinutes} {holdMinutes === 1 ? 'minute' : 'minutes'} while you pay by GCash. By reserving you agree to our cancellation
        and no-show rules, and to us using your name and number to manage this booking.
      </p>
    </form>
  );
}
