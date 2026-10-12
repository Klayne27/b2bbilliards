import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { useCancelBooking } from '../../hooks/useBooking.js';

// Two taps on purpose: the first asks, the second cancels. No browser confirm() dialog.
export default function CancelBooking({ creds, refundDue }) {
  const [asking, setAsking] = useState(false);
  const cancel = useCancelBooking(creds);

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="label min-h-11 text-danger hover:underline">
        Cancel this booking
      </button>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-danger/40 bg-surface p-6">
      <p className="font-semibold">Cancel this booking?</p>
      <p className="text-muted">
        {refundDue
          ? 'Your table will be released and we will refund your payment by GCash within 24 hours.'
          : 'Your table will be released. You have not been charged.'}
      </p>

      {cancel.isError && <Alert>{cancel.error.message}</Alert>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="danger" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
          {cancel.isPending ? 'Cancelling…' : 'Yes, cancel it'}
        </Button>
        <Button variant="ghost" disabled={cancel.isPending} onClick={() => setAsking(false)}>
          Keep my booking
        </Button>
      </div>
    </div>
  );
}
