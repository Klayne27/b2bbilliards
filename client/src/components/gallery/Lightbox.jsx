import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';

const barButton = 'flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-text hover:bg-surface-2';
const arrowButton =
  'absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/80 text-text hover:bg-surface-2';

// Full-screen photo viewer. `index` is the photo on show, or null when closed.
// Built on the browser's own <dialog>, like Sheet: it traps focus and closes on Escape.
export default function Lightbox({ photos, index, onChange, onClose }) {
  const ref = useRef(null);
  const activeThumb = useRef(null);
  const open = index !== null;
  const photo = open ? photos[index] : null;

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Keep the current thumbnail in view as the photo changes.
  useEffect(() => {
    activeThumb.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [index]);

  // Going past either end wraps around to the other.
  const step = (by) => onChange((index + by + photos.length) % photos.length);

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label="Photo viewer"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg text-text"
    >
      {photo && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <p className="label px-2 text-muted">
              {index + 1} / {photos.length}
            </p>
            <div className="flex items-center gap-1">
              <a href={photo.src} download className={`label ${barButton}`}>
                <Download className="h-5 w-5" />
                Download
              </a>
              <button type="button" onClick={onClose} aria-label="Close" className={`w-11 ${barButton}`}>
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            {/* A tap on the empty space around the photo closes the viewer. */}
            <div className="flex h-full items-center justify-center px-3" onClick={(event) => event.target === event.currentTarget && onClose()}>
              <img src={photo.src} alt={photo.alt} className="max-h-full max-w-full rounded-lg object-contain" />
            </div>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`left-3 ${arrowButton}`}>
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`right-3 ${arrowButton}`}>
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <p className="px-5 pt-3 text-center text-muted">{photo.alt}</p>

          <ul className="mx-auto flex max-w-full gap-2 overflow-x-auto px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {photos.map((thumb, i) => (
              <li key={thumb.src} className="shrink-0">
                <button
                  type="button"
                  ref={i === index ? activeThumb : null}
                  onClick={() => onChange(i)}
                  aria-label={`Show photo ${i + 1}: ${thumb.alt}`}
                  aria-current={i === index}
                  className={`block h-14 w-20 overflow-hidden rounded-lg border-2 ${
                    i === index ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={thumb.src} alt="" className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}
