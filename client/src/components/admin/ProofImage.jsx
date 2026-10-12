import { cloudinaryUrl } from '../../lib/cloudinary.js';

// The customer's payment screenshot. A compressed copy is shown; tapping opens the
// original in a new tab, where the phone's own pinch-zoom works.
export default function ProofImage({ url, className = '' }) {
  if (!url) return null;

  return (
    <a href={url} target="_blank" rel="noreferrer" className={`block ${className}`}>
      <img
        src={cloudinaryUrl(url, 'c_limit,w_600,f_auto,q_auto')}
        alt="Payment screenshot. Opens full size in a new tab."
        loading="lazy"
        className="mx-auto max-h-96 rounded-lg border border-line"
      />
      <span className="label mt-2 block text-center text-accent">Tap to open full size</span>
    </a>
  );
}
