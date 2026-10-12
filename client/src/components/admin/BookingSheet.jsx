import Sheet from '../ui/Sheet.jsx';
import Badge from '../ui/Badge.jsx';
import BookingFacts from './BookingFacts.jsx';
import ProofImage from './ProofImage.jsx';
import ReviewActions from './ReviewActions.jsx';
import BookingActions from './BookingActions.jsx';
import { STATUS_INFO } from '../../lib/bookingStatus.js';

const TYPE_LABEL = { online: 'Online booking', walkin: 'Walk-in', block: 'Block' };
const REFUND_LABEL = { due: 'Refund owed', done: 'Refunded' };

// Details and actions for one booking. Pass booking={null} to keep it closed.
export default function BookingSheet({ booking, onClose }) {
  return (
    <Sheet open={Boolean(booking)} onClose={onClose} title={booking ? TYPE_LABEL[booking.type] : 'Booking'}>
      {booking && (
        // The key resets the half-finished cancel or reject step when a different booking is opened.
        <div key={booking.id} className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge tone={STATUS_INFO[booking.status].tone}>{STATUS_INFO[booking.status].label}</Badge>
            {REFUND_LABEL[booking.refundStatus] && (
              <Badge tone={booking.refundStatus === 'due' ? 'accent' : 'muted'}>{REFUND_LABEL[booking.refundStatus]}</Badge>
            )}
          </div>
          <BookingFacts booking={booking} />
          <ProofImage url={booking.proofUrl} />
          {booking.status === 'payment_review' && <ReviewActions booking={booking} onDone={onClose} />}
          <BookingActions booking={booking} onDone={onClose} />
        </div>
      )}
    </Sheet>
  );
}
