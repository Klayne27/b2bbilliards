import { Image } from 'lucide-react';
import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import BookBand from '../components/ui/BookBand.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { content } from '../lib/content.js';

function Tile({ photo }) {
  if (photo.src) {
    return <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />;
  }

  // Stand-in until real photos are supplied.
  return (
    <div className="flex h-full w-full flex-col justify-between bg-surface-2 p-4 text-muted">
      <Image className="h-6 w-6" />
      <span>{photo.alt}</span>
    </div>
  );
}

export default function Gallery() {
  usePageTitle('Gallery');

  return (
    <PageShell>
      <PageHeader label="The room" title="Gallery">
        A look around the hall.
      </PageHeader>

      <section className="py-16 md:py-24">
        <ul className="container-page grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {content.gallery.map((photo) => (
            <li key={photo.alt} className="aspect-[4/3] overflow-hidden rounded-2xl border border-line">
              <Tile photo={photo} />
            </li>
          ))}
        </ul>
      </section>

    </PageShell>
  );
}
