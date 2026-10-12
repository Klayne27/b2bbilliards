import Badge from '../ui/Badge.jsx';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Countdown from './Countdown.jsx';
import StatusTimeline from './StatusTimeline.jsx';
import PayPanel from './PayPanel.jsx';
import ProofUpload from './ProofUpload.jsx';
import CancelBooking from './CancelBooking.jsx';
import { useUploadProof } from '../../hooks/useBooking.js';
import { STATUS_INFO, canBookAgain } from '../../lib/bookingStatus.js';
import { formatBookingTime } from '../../lib/time.js';
import { peso } from '../../lib/money.js';

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

const REFUND_TEXT = {
  due: 'Refund on the way. We will send it by GCash within 24 hours.',
  done: 'Your payment has been refunded by GCash.',
};

// Everything the customer sees about one booking. `creds` ({ ref, mobile }) authorises the
// upload and cancel calls; `onHoldExpired` re-checks with the server.
export default function BookingView({ booking, creds, onHoldExpired }) {
  const upload = useUploadProof(creds);
  const info = STATUS_INFO[booking.status];
  const { dateLabel, timeLabel } = formatBookingTime(booking.startAt, booking.hours);

  return (
    <div className="space-y-8">
      <div>
        <Badge tone={info.tone}>{info.label}</Badge>
        <h1 className="display mt-4 text-[clamp(2.25rem,8vw,4.5rem)]">
          {info.title}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">{info.text}</p>
      </div>

      <StatusTimeline status={booking.status} />

      {booking.status === 'pending_payment' && booking.holdExpiresAt && (
        <Card className="space-y-6">
          <div>
            <p className="label text-muted">Time left to pay</p>
            <Countdown expiresAt={booking.holdExpiresAt} onExpire={onHoldExpired} />
          </div>
          <PayPanel amountDue={booking.amountDue} />
          <ProofUpload
            onSubmit={upload.mutate}
            isPending={upload.isPending}
            progress={upload.progress}
            error={upload.error?.message}
          />
        </Card>
      )}

      {booking.status === 'rejected' && booking.rejectReason && (
        <Card>
          <p className="label text-muted">Reason</p>
          <p className="mt-2">{booking.rejectReason}</p>
        </Card>
      )}

      <Card>
        <p className="label text-muted">Booking code</p>
        <p className="mt-2 font-mono text-4xl font-medium tracking-wide">{booking.ref}</p>

        <dl className="mt-6 divide-y divide-line border-t border-line">
          <Row label="Name">{booking.customerName}</Row>
          <Row label="Table">Table {booking.tableNo}</Row>
          <Row label="Date">{dateLabel}</Row>
          <Row label="Time">{timeLabel}</Row>
          <Row label="Total">
            <span className="font-mono">{peso(booking.totalAmount)}</span>
          </Row>
        </dl>
      </Card>

      {REFUND_TEXT[booking.refundStatus] && <Card>{REFUND_TEXT[booking.refundStatus]}</Card>}

      {booking.canCancel && <CancelBooking creds={creds} refundDue={booking.cancelRefundDue} />}

      {canBookAgain(booking.status) && <Button to="/book">Book a table</Button>}
    </div>
  );
}
