import { useState } from 'react';
import { MapPin, Phone } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { content } from '../../lib/content.js';
import { formatMobile } from '../../lib/phone.js';

// The map is only fetched after a tap, so it costs no mobile data by default.
function MapEmbed() {
  const [shown, setShown] = useState(false);
  if (!content.mapEmbedUrl) return null;

  return (
    <div className="mt-6 aspect-video overflow-hidden rounded-2xl border border-line bg-surface">
      {shown ? (
        <iframe
          src={content.mapEmbedUrl}
          title={`Map showing ${content.hallName}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setShown(true)} className="label h-full w-full text-accent">
          Tap to load the map
        </button>
      )}
    </div>
  );
}

export default function FindUs({ config }) {
  return (
    <div>
      <h2 className="label text-muted">Find us</h2>
      <address className="mt-3 text-lg not-italic">
        {content.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button href={content.mapsUrl} target="_blank" rel="noreferrer">
          <MapPin className="h-5 w-5" />
          Open in Google Maps
        </Button>
        {config?.contactMobile && (
          <Button href={`tel:${config.contactMobile}`} variant="ghost">
            <Phone className="h-5 w-5" />
            Call {formatMobile(config.contactMobile)}
          </Button>
        )}
      </div>

      <MapEmbed />
    </div>
  );
}
