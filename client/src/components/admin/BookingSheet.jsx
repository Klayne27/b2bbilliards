import Sheet from '../ui/Sheet.jsx';
import Badge from '../ui/Badge.jsx';
import BookingFacts from './BookingFacts.jsx';
import ProofImage from './ProofImage.jsx';
import ReviewActions from './ReviewActions.jsx';
import { STATUS_INFO } from '../../lib/bookingStatus.js';

// Details of one booking, opened from the timeline. Pass booking={null} to keep it closed.
// Cancel, no-show, and complete actions are added here in Slice 7.
export default function BookingSheet({ booking, onClose }) {
  return (
    <Sheet open={Boolean(booking)} onClose={onClose} title="Booking">
      {booking && (
        <div className="space-y-5">
          <Badge tone={STATUS_INFO[booking.status].tone}>{STATUS_INFO[booking.status].label}</Badge>
          <BookingFacts booking={booking} />
          <ProofImage url={booking.proofUrl} />
          {booking.status === 'payment_review' && <ReviewActions booking={booking} onDone={onClose} />}
        </div>
      )}
    </Sheet>
  );
}
