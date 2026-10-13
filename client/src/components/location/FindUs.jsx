import { MapPin, Navigation, Phone } from 'lucide-react';
import Button from '../ui/Button.jsx';
import ColumnHeading from './ColumnHeading.jsx';
import { content } from '../../lib/content.js';
import { formatMobile } from '../../lib/phone.js';

export default function FindUs({ config }) {
  return (
    <div>
      <ColumnHeading icon={MapPin} label="Location" title="Find us" />

      {/* Google's own embeddable map. loading="lazy" holds it back until it is near the screen. */}
      <div className="mt-10 aspect-4/3 overflow-hidden rounded-2xl border border-line bg-surface">
        <iframe
          src={content.mapEmbedUrl}
          title={`Map showing ${content.hallName}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <p className="mt-6 text-xl font-bold uppercase tracking-tight">{content.hallName}</p>
      <address className="mt-2 not-italic text-muted">
        {content.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button href={content.mapsUrl} target="_blank" rel="noreferrer">
          <Navigation className="h-5 w-5" />
          Open in Google Maps
        </Button>
        {config?.contactMobile && (
          <Button href={`tel:${config.contactMobile}`} variant="ghost">
            <Phone className="h-5 w-5" />
            Call {formatMobile(config.contactMobile)}
          </Button>
        )}
      </div>
    </div>
  );
}
