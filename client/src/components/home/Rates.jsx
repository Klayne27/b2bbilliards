import SectionHeading from '../ui/SectionHeading.jsx';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import Alert from '../ui/Alert.jsx';
import { peso } from '../../lib/money.js';

function hours(n) {
  return `${n} ${n === 1 ? 'hour' : 'hours'}`;
}

function buildRules(config) {
  const payment =
    config.depositPercent >= 100
      ? 'Pay the full amount by GCash when you book.'
      : `Pay a ${config.depositPercent}% deposit by GCash when you book, and the rest at the hall.`;

  return [
    payment,
    `Your slot is held for ${config.holdMinutes} minutes while you pay.`,
    `Book up to ${hours(config.maxHoursPerBooking)} at a time, up to ${config.maxAdvanceDays} days ahead.`,
    `Cancel at least ${hours(config.cancelCutoffHours)} before your start time for a full refund.`,
    `Arrive within ${config.noShowGraceMinutes} minutes of your start time, or the table may be released without a refund.`,
  ];
}

export default function Rates({ config, isError }) {
  return (
    <section id="rates" className="scroll-mt-24 border-b border-line py-16 md:py-28">
      <div className="container-page grid gap-10 md:grid-cols-2 md:gap-16">
        <SectionHeading label="Pricing" title="Rates" />

        <div className="space-y-6">
          {isError && <Alert>We could not load the current rates. Please refresh the page.</Alert>}

          <Card>
            <p className="label text-muted">Any table</p>
            <p className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-6xl font-medium text-accent md:text-7xl">
                {config ? peso(config.ratePerHour) : <Skeleton className="h-14 w-40" />}
              </span>
              <span className="text-muted">per hour</span>
            </p>
            <p className="mt-3 text-lg">Per table, not per player. Bring the whole crew.</p>
            <Button to="/book" className="mt-6 w-full sm:w-auto">
              Book a table
            </Button>
          </Card>

          <div>
            <h3 className="label text-muted">Good to know</h3>
            {config ? (
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {buildRules(config).map((rule) => (
                  <li key={rule} className="py-3">
                    {rule}
                  </li>
                ))}
              </ul>
            ) : (
              <Skeleton className="mt-3 h-40 w-full" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
