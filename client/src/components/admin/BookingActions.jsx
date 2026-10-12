import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { useConfig } from '../../hooks/useConfig.js';
import { useCancelAsAdmin, useMarkComplete, useMarkNoShow, useMarkRefunded } from '../../hooks/useAdminQueries.js';
import { peso } from '../../lib/money.js';

const HOLDING = ['pending_payment', 'payment_review', 'confirmed'];

// The buttons the owner gets for one booking, chosen from its current state. These only decide
// what to SHOW; the server checks every action again and refuses anything out of turn.
export default function BookingActions({ booking, onDone }) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  // A refund can only be owed where the customer may have sent money.
  const mayHavePaid = booking.type === 'online' && booking.status !== 'pending_payment';
  const [refundDue, setRefundDue] = useState(mayHavePaid);

  const { data: config } = useConfig();
  const cancel = useCancelAsAdmin();
  const noShow = useMarkNoShow();
  const complete = useMarkComplete();
  const refunded = useMarkRefunded();

  const now = Date.now();
  const start = new Date(booking.startAt).getTime();
  const graceOver = config && now >= start + config.noShowGraceMinutes * 60_000;

  const canCancel = HOLDING.includes(booking.status);
  const canComplete = booking.status === 'confirmed' && now >= start;
  const canNoShow = booking.type !== 'block' && ['confirmed', 'completed'].includes(booking.status) && graceOver;
  const canMarkRefunded = booking.refundStatus === 'due';

  const busy = cancel.isPending || noShow.isPending || complete.isPending || refunded.isPending;
  const error = cancel.error ?? noShow.error ?? complete.error ?? refunded.error;

  if (!canCancel && !canComplete && !canNoShow && !canMarkRefunded) return null;

  if (confirmingCancel) {
    return (
      <div className="space-y-4 rounded-2xl border border-danger/40 p-4">
        <p className="font-semibold">Cancel this {booking.type === 'block' ? 'block' : 'booking'}?</p>
        <p className="text-sm text-muted">The table is released straight away.</p>

        {mayHavePaid && (
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={refundDue} onChange={(event) => setRefundDue(event.target.checked)} className="h-5 w-5 accent-accent" />
            <span>
              A refund of <span className="font-mono">{peso(booking.amountDue)}</span> is owed
            </span>
          </label>
        )}

        {error && <Alert>{error.message}</Alert>}

        <div className="flex gap-3">
          <Button variant="danger" className="flex-1" disabled={busy} onClick={() => cancel.mutate({ id: booking.id, refundDue: mayHavePaid && refundDue }, { onSuccess: onDone })}>
            {cancel.isPending ? 'Cancelling…' : 'Yes, cancel'}
          </Button>
          <Button variant="ghost" className="flex-1" disabled={busy} onClick={() => setConfirmingCancel(false)}>
            Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Alert>{error.message}</Alert>}

      {canMarkRefunded && (
        <Button className="w-full" disabled={busy} onClick={() => refunded.mutate(booking.id, { onSuccess: onDone })}>
          {refunded.isPending ? 'Saving…' : `Refund of ${peso(booking.amountDue)} sent`}
        </Button>
      )}
      {canComplete && (
        <Button className="w-full" disabled={busy} onClick={() => complete.mutate(booking.id, { onSuccess: onDone })}>
          {complete.isPending ? 'Saving…' : 'Finished playing'}
        </Button>
      )}
      {canNoShow && (
        <Button variant="ghost" className="w-full" disabled={busy} onClick={() => noShow.mutate(booking.id, { onSuccess: onDone })}>
          {noShow.isPending ? 'Saving…' : 'No-show (release table, keep payment)'}
        </Button>
      )}
      {canCancel && (
        <button type="button" disabled={busy} onClick={() => setConfirmingCancel(true)} className="label min-h-11 w-full text-danger hover:underline">
          Cancel {booking.type === 'block' ? 'block' : 'booking'}
        </button>
      )}
    </div>
  );
}
