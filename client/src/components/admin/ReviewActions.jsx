import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Alert from '../ui/Alert.jsx';
import { useApprovePayment, useRejectPayment } from '../../hooks/useAdminQueries.js';
import { peso } from '../../lib/money.js';

// Approve or reject one payment. Approving is the only way a customer booking gets confirmed,
// so the reminder to check GCash sits right above the button.
export default function ReviewActions({ booking, onDone }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const approve = useApprovePayment();
  const reject = useRejectPayment();

  const busy = approve.isPending || reject.isPending;
  const error = approve.error ?? reject.error;

  function handleReject(event) {
    event.preventDefault();
    reject.mutate({ id: booking.id, reason }, { onSuccess: onDone });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Open your GCash app and confirm you received <span className="font-mono text-text">{peso(booking.amountDue)}</span>
        {booking.gcashRefNo && (
          <>
            {' '}
            with Ref. No. <span className="font-mono text-text">{booking.gcashRefNo}</span>
          </>
        )}
        . A screenshot alone can be faked.
      </p>

      {error && <Alert>{error.message}</Alert>}

      {!rejecting ? (
        <div className="flex gap-3">
          <Button className="flex-1" disabled={busy} onClick={() => approve.mutate(booking.id, { onSuccess: onDone })}>
            {approve.isPending ? 'Approving…' : 'Approve'}
          </Button>
          <Button variant="ghost" className="flex-1" disabled={busy} onClick={() => setRejecting(true)}>
            Reject
          </Button>
        </div>
      ) : (
        <form onSubmit={handleReject} className="space-y-4">
          <Field
            label="Reason (the customer will see this)"
            name="reason"
            maxLength={200}
            required
            minLength={3}
            placeholder="No payment received"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            hint="Rejecting releases the table for other customers."
          />
          <div className="flex gap-3">
            <Button type="submit" variant="danger" className="flex-1" disabled={busy}>
              {reject.isPending ? 'Rejecting…' : 'Reject payment'}
            </Button>
            <Button variant="ghost" className="flex-1" disabled={busy} onClick={() => setRejecting(false)}>
              Back
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
