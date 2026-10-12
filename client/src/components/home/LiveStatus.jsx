import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useStatus } from '../../hooks/useStatus.js';
import { addDays, formatDateKey, formatHour, formatHourRange, manilaDateKey, manilaHour, manilaWeekday } from '../../lib/time.js';

// "Opens today at 10 AM", "Opens tomorrow at 10 AM", "Opens Tue, Oct 20 at 10 AM"
function opensLabel(opensAt) {
  const today = manilaDateKey();
  const date = manilaDateKey(new Date(opensAt));
  let day = formatDateKey(date);
  if (date === today) day = 'today';
  else if (date === addDays(today, 1)) day = 'tomorrow';
  return `Opens ${day} at ${formatHour(manilaHour(opensAt))}`;
}

function LiveDot() {
  return (
    <span aria-hidden="true" className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
    </span>
  );
}

// The card that overlaps the bottom of the hero: today's hours, whether the hall is open
// right now, and how many tables are free. The numbers come from real bookings on the server
// (GET /api/public/status) and refresh every minute.
export default function LiveStatus({ config }) {
  const { data: status } = useStatus();

  return (
    <div className="container-page relative z-10 -mt-24">
      <Card className="mx-auto grid max-w-2xl gap-6 bg-surface/95 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="label text-muted">Today's hours</p>
            {status && <Badge tone={status.isOpen ? 'ok' : 'danger'}>{status.isOpen ? 'Open now' : 'Closed'}</Badge>}
          </div>
          <p className="mt-2 text-2xl font-bold">
            {manilaWeekday()} ·{' '}
            {config ? (
              <span className="whitespace-nowrap">{formatHourRange(config.openHour, config.closeHour)}</span>
            ) : (
              <Skeleton className="h-6 w-36" />
            )}
          </p>
          {status && !status.isOpen && <p className="mt-1 text-muted">{opensLabel(status.opensAt)}</p>}
          <Link to="/book" className="label mt-2 flex min-h-11 items-center gap-2 text-accent hover:underline">
            Book a table <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {status?.isOpen && (
          <div aria-live="polite" className="border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="label flex items-center gap-2 text-ok">
              <LiveDot /> Live
            </p>
            <p className="mt-1 font-mono text-5xl font-medium">
              {status.freeTables}
              <span className="text-2xl text-muted"> / {status.totalTables}</span>
            </p>
            <p className="label mt-1 text-muted">{status.freeTables === 0 ? 'All tables in use' : 'Tables free'}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
