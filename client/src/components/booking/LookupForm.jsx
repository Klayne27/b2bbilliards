import { useState } from 'react';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import { normalizeMobile } from '../../lib/phone.js';

// Finds a booking by its code and the mobile number used to make it. Both are required.
export default function LookupForm({ defaultRef = '', isPending, onSubmit, children }) {
  const [values, setValues] = useState({ ref: defaultRef, mobile: '' });
  const [errors, setErrors] = useState({});

  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    const mobile = normalizeMobile(values.mobile);
    const found = {};
    if (values.ref.trim().length < 6) found.ref = 'Enter your booking code, for example BB-7K3QXM.';
    if (!mobile) found.mobile = 'Enter the mobile number you booked with.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({ ref: values.ref.trim().toUpperCase(), mobile });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field
        label="Booking code"
        name="ref"
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        placeholder="BB-7K3QXM"
        maxLength={12}
        value={values.ref}
        onChange={set('ref')}
        error={errors.ref}
        className="[&_input]:font-mono [&_input]:uppercase"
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
      />

      {children}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Looking…' : 'Find my booking'}
      </Button>
    </form>
  );
}
