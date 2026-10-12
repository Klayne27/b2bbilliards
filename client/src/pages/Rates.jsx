import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import BookBand from '../components/ui/BookBand.jsx';
import Card from '../components/ui/Card.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import Alert from '../components/ui/Alert.jsx';
import Faq from '../components/rates/Faq.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatHourRange } from '../lib/time.js';
import { peso } from '../lib/money.js';

export default function Rates() {
  usePageTitle('Rates');
  const { data: config, isError } = useConfig();

  return (
    <PageShell>
      <PageHeader label="Pricing" title="Rates">
        One simple price for every table, every day.
      </PageHeader>

      <section className="border-b border-line py-16 md:py-24">
        <div className="container-page grid gap-10 md:grid-cols-2 md:gap-16">
          <h2 className="label text-muted">Current rate</h2>

          <div className="space-y-6">
            {isError && <Alert>We could not load the current rates. Please refresh the page.</Alert>}

            <Card>
              <p className="label text-muted">Any table</p>
              <p className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-6xl font-medium text-accent md:text-7xl">
                  {config ? peso(config.ratePerHour) : isError ? '—' : <Skeleton className="h-14 w-40" />}
                </span>
                <span className="text-muted">per hour</span>
              </p>
              <p className="mt-3 text-lg">Per table, not per player. Bring the whole crew.</p>
              {config && (
                <p className="mt-1 text-muted">Open daily, {formatHourRange(config.openHour, config.closeHour)}.</p>
              )}
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-page grid gap-10 md:grid-cols-2 md:gap-16">
          <h2 className="label text-muted">Questions</h2>

          {config ? (
            <Faq config={config} />
          ) : isError ? (
            <p className="text-muted">Booking rules will show here once the page can reach us.</p>
          ) : (
            <Skeleton className="h-80 w-full" />
          )}
        </div>
      </section>

    </PageShell>
  );
}
