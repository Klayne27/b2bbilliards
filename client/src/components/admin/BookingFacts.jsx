import { formatBookingTime } from '../../lib/time.js';
import { formatMobile } from '../../lib/phone.js';
import { peso } from '../../lib/money.js';

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium">{children}</dd>
    </div>
  );
}

// The who / when / how much of a booking, as the owner sees it.
export default function BookingFacts({ booking }) {
  const { dateLabel, timeLabel } = formatBookingTime(booking.startAt, booking.hours);

  return (
    <dl className="divide-y divide-line">
      <Row label="Code">
        <span className="font-mono">{booking.ref}</span>
      </Row>
      {booking.customerName && <Row label="Customer">{booking.customerName}</Row>}
      {booking.mobile && (
        <Row label="Mobile">
          <a href={`tel:${booking.mobile}`} className="font-mono underline underline-offset-4">
            {formatMobile(booking.mobile)}
          </a>
        </Row>
      )}
      <Row label="Table">Table {booking.tableNo}</Row>
      <Row label="When">
        {dateLabel} · {timeLabel}
      </Row>
      <Row label="Amount">
        <span className="font-mono">{peso(booking.amountDue)}</span>
      </Row>
      {booking.gcashRefNo && (
        <Row label="GCash Ref. No.">
          <span className="font-mono">{booking.gcashRefNo}</span>
        </Row>
      )}
      {booking.rejectReason && <Row label="Reject reason">{booking.rejectReason}</Row>}
      {booking.note && <Row label="Note">{booking.note}</Row>}
    </dl>
  );
}
