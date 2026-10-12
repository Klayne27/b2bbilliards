import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import BookingFacts from './BookingFacts.jsx';
import ProofImage from './ProofImage.jsx';
import ReviewActions from './ReviewActions.jsx';
import { timeSince } from '../../lib/time.js';

// One payment waiting for the owner's decision.
export default function PaymentCard({ booking }) {
  const alreadyStarted = new Date(booking.startAt).getTime() < Date.now();

  return (
    <Card as="li" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="info">Waiting {timeSince(booking.proofUploadedAt)}</Badge>
        {/* Not auto-resolved: money may have changed hands, so the owner decides. */}
        {alreadyStarted && <Badge tone="danger">Start time has passed</Badge>}
      </div>

      <ProofImage url={booking.proofUrl} />
      <BookingFacts booking={booking} />
      <ReviewActions booking={booking} />
    </Card>
  );
}
