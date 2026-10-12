import { Link } from 'react-router';
import Card from '../ui/Card.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { formatHourRange, manilaWeekday } from '../../lib/time.js';
import { peso } from '../../lib/money.js';

// Slice 1 shows today's hours and the rate. The "Open now" badge and the
// free-table count are added in Slice 9, when they can be computed from real bookings.
export default function LiveStatus({ config }) {
  return (
    <div className="container-page relative z-10 -mt-24">
      <Card className="mx-auto grid max-w-2xl gap-6 bg-surface/95 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="label text-muted">Today's hours</p>
          <p className="mt-2 text-2xl font-bold">
            {manilaWeekday()} ·{' '}
            {config ? (
              <span className="whitespace-nowrap">{formatHourRange(config.openHour, config.closeHour)}</span>
            ) : (
              <Skeleton className="h-6 w-36" />
            )}
          </p>
          <p className="mt-1 text-muted">
            {config ? `${config.tableCount} tables · ${peso(config.ratePerHour)} per table, per hour` : <Skeleton className="h-4 w-48" />}
          </p>
        </div>

        <Link to="/book" className="label flex min-h-11 items-center text-accent hover:underline">
          Rates &amp; booking →
        </Link>
      </Card>
    </div>
  );
}
