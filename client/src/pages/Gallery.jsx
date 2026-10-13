import { useState } from 'react';
import { Expand, Image } from 'lucide-react';
import PageShell from '../components/layout/PageShell.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Lightbox from '../components/gallery/Lightbox.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { content } from '../lib/content.js';

// Only real photos open in the viewer; entries without a file stay as grey stand-ins.
const photos = content.gallery.filter((photo) => photo.src);

function Tile({ photo, onOpen }) {
  if (photo.src) {
    return (
      <button type="button" onClick={onOpen} aria-label={`Open photo: ${photo.alt}`} className="group relative block h-full w-full cursor-zoom-in">
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-bg/80 text-text opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
      </button>
    );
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
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <PageShell>
      <PageHeader label="The room" title="Gallery">
        A look around the hall. Tap a photo to view it full size or download it.
      </PageHeader>

      <section className="py-16 md:py-24">
        <ul className="container-page grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {content.gallery.map((photo) => (
            <li key={photo.alt} className="aspect-4/3 overflow-hidden rounded-2xl border border-line">
              <Tile photo={photo} onOpen={() => setOpenIndex(photos.indexOf(photo))} />
            </li>
          ))}
        </ul>
      </section>

      <Lightbox photos={photos} index={openIndex} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </PageShell>
  );
}
