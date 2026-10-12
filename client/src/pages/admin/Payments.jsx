import Alert from '../../components/ui/Alert.jsx';
import Card from '../../components/ui/Card.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import PaymentCard from '../../components/admin/PaymentCard.jsx';
import { useAdminBookings } from '../../hooks/useAdminQueries.js';
import { formatBookingTime } from '../../lib/time.js';
import { formatMobile } from '../../lib/phone.js';
import { peso } from '../../lib/money.js';

function RefundRow({ booking }) {
  const { dateLabel, timeLabel } = formatBookingTime(booking.startAt, booking.hours);

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <span>
        <span className="font-semibold">{booking.customerName}</span>{' '}
        <a href={`tel:${booking.mobile}`} className="font-mono text-sm text-muted underline underline-offset-4">
          {formatMobile(booking.mobile)}
        </a>
        <span className="block text-sm text-muted">
          {booking.ref} · {dateLabel} · {timeLabel}
        </span>
      </span>
      <span className="font-mono font-medium text-accent">{peso(booking.amountDue)}</span>
    </li>
  );
}

export default function Payments() {
  const queue = useAdminBookings({ status: 'payment_review' });
  const refunds = useAdminBookings({ refund: 'due' });

  const waiting = queue.data?.items ?? [];
  const owed = refunds.data?.items ?? [];

  return (
    <div className="max-w-xl space-y-10">
      <section className="space-y-6">
        <div>
          <p className="label text-muted">Waiting for you</p>
          <h1 className="display mt-2 text-[clamp(2rem,6vw,3.5rem)]">
            Payments<span className="text-accent">.</span>
          </h1>
        </div>

        {queue.isError && <Alert>{queue.error.message}</Alert>}
        {queue.isPending && <Skeleton className="h-96 w-full" />}
        {queue.data && waiting.length === 0 && <Card className="text-muted">Nothing to review. New payments appear here by themselves.</Card>}

        <ul className="space-y-6">
          {waiting.map((booking) => (
            <PaymentCard key={booking.id} booking={booking} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="label text-muted">Refunds to send by GCash</h2>
        {refunds.isError && <Alert className="mt-3">{refunds.error.message}</Alert>}
        {refunds.data && owed.length === 0 && <p className="mt-3 text-muted">No refunds owed.</p>}
        {owed.length > 0 && (
          <>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {owed.map((booking) => (
                <RefundRow key={booking.id} booking={booking} />
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">Marking a refund as sent is added in Slice 7.</p>
          </>
        )}
      </section>
    </div>
  );
}
