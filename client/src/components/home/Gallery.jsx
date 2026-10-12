import SectionHeading from '../ui/SectionHeading.jsx';
import { content } from '../../lib/content.js';

function Tile({ photo, index }) {
  if (photo.src) {
    return <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />;
  }

  // Stand-in until real photos are supplied.
  return (
    <div className="flex h-full w-full flex-col justify-between bg-surface-2 p-4">
      <span className="font-mono text-sm text-muted">{String(index + 1).padStart(2, '0')}</span>
      <span className="text-muted">{photo.alt}</span>
    </div>
  );
}

// A swipeable row on phones (scroll-snap, no JavaScript), a 3 x 2 grid from tablet up.
export default function Gallery() {
  return (
    <section className="border-b border-line py-16 md:py-28">
      <div className="container-page">
        <SectionHeading label="The room" title="Gallery" />
      </div>

      <ul
        tabIndex={0}
        aria-label="Photos of the hall"
        className="mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-auto md:grid md:max-w-6xl md:grid-cols-3 md:overflow-visible md:px-8"
      >
        {content.gallery.map((photo, index) => (
          <li
            key={photo.alt}
            className="aspect-[4/3] w-[80%] shrink-0 snap-center overflow-hidden rounded-2xl border border-line md:w-auto"
          >
            <Tile photo={photo} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}
