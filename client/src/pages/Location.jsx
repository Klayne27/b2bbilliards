import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import BookBand from '../components/ui/BookBand.jsx';
import Alert from '../components/ui/Alert.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import FindUs from '../components/location/FindUs.jsx';
import Hours from '../components/location/Hours.jsx';
import KnowBefore from '../components/location/KnowBefore.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Location() {
  usePageTitle('Location');
  const { data: config, isError } = useConfig();

  return (
    <PageShell>
      <PageHeader label="Visit" title="Location">
        Where to find us, when we are open, and what to know before you come.
      </PageHeader>

      <section className="border-b border-line py-16 md:py-24">
        <div className="container-page grid gap-12 md:grid-cols-2 md:gap-16">
          <FindUs config={config} />
          {isError ? <Alert>We could not load today's hours. Please refresh the page.</Alert> : <Hours config={config} />}
        </div>
      </section>

      {!isError && (
        <section className="py-16 md:py-24">
          <div className="container-page">
            <h2 className="label mb-6 text-muted">Know before you go</h2>
            {config ? <KnowBefore config={config} /> : <Skeleton className="h-56 w-full" />}
          </div>
        </section>
      )}

    </PageShell>
  );
}
