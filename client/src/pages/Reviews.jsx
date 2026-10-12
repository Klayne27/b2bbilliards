import { ExternalLink, Phone, Star } from 'lucide-react';
import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import BookBand from '../components/ui/BookBand.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { content } from '../lib/content.js';
import { formatHourRange } from '../lib/time.js';
import { formatMobile } from '../lib/phone.js';
import { peso } from '../lib/money.js';

function buildReasons(config) {
  return [
    { title: `${config.tableCount} tables`, text: 'A small hall where you pick the exact table you want.' },
    { title: 'Open daily', text: `Every day of the week, ${formatHourRange(config.openHour, config.closeHour)}.` },
    { title: `${peso(config.ratePerHour)} an hour`, text: 'Per table, not per player. Split it however you like.' },
    { title: 'Book in a minute', text: 'Pick a time, pay by GCash, and show your code. No account needed.' },
  ];
}

export default function Reviews() {
  usePageTitle('Reviews');
  const { data: config } = useConfig();
  const siteNames = content.reviewSites.map((site) => site.name).join(' and ');

  return (
    <PageShell>
      <PageHeader label="Community" title="Reviews">
        Our reviews live on {siteNames}, where anyone can read them and add their own.
      </PageHeader>

      <section className="border-b border-line py-16 md:py-24">
        <div className="container-page grid gap-4 md:grid-cols-2">
          {content.reviewSites.map((site) => (
            <Card key={site.name} className="flex flex-col items-start gap-3">
              <Star className="h-6 w-6 text-accent" />
              <h2 className="text-xl font-bold">{site.name}</h2>
              <p className="text-muted">{site.text}</p>
              <Button href={site.url} target="_blank" rel="noreferrer" variant="ghost" className="mt-3">
                Read or write a review
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {config && (
        <section className="border-b border-line py-16 md:py-24">
          <div className="container-page">
            <h2 className="label mb-6 text-muted">Why people come back</h2>
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {buildReasons(config).map((reason) => (
                <li key={reason.title} className="bg-surface p-6">
                  <h3 className="text-xl font-bold">{reason.title}</h3>
                  <p className="mt-2 text-muted">{reason.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {config?.contactMobile && (
        <section className="py-16 md:py-24">
          <div className="container-page">
            <h2 className="label text-muted">Prefer to tell us directly?</h2>
            <p className="mt-3 max-w-xl text-lg">Something we should fix, or something we got right? Give us a call.</p>
            <Button href={`tel:${config.contactMobile}`} variant="ghost" className="mt-6">
              <Phone className="h-5 w-5" />
              Call {formatMobile(config.contactMobile)}
            </Button>
          </div>
        </section>
      )}

    </PageShell>
  );
}
