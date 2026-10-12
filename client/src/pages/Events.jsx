import { CalendarDays } from 'lucide-react';
import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Empty on purpose for now; events come in a later phase.
export default function Events() {
  usePageTitle('Events');

  return (
    <PageShell>
      <PageHeader label="Community" title="Events" />

      <section className="py-16 md:py-24">
        <div className="container-page">
          <Card className="flex flex-col items-center gap-3 py-16 text-center">
            <CalendarDays className="h-8 w-8 text-accent" />
            <p className="text-xl font-bold">No events yet</p>
            <p className="text-muted">Nothing is scheduled right now. Check back soon.</p>
          </Card>
        </div>
      </section>
    </PageShell>
  );
}
