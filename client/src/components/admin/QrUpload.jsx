import Alert from '../ui/Alert.jsx';
import { useUploadGcashQr } from '../../hooks/useAdminQueries.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Shows the current GCash QR and replaces it as soon as a new image is chosen.
// It is saved straight away, separately from the Save button of the form around it.
export default function QrUpload({ currentUrl }) {
  const uploadQr = useUploadGcashQr();

  function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // so choosing the same file again still triggers a change
    if (file) uploadQr.mutate(file);
  }

  return (
    <div className="space-y-3">
      <p className="label text-muted">GCash QR code</p>

      {currentUrl ? (
        <img src={currentUrl} alt="Current GCash QR code" className="max-w-48 rounded-lg bg-text p-2" />
      ) : (
        <p className="text-muted">No QR uploaded yet. Customers see only the GCash number.</p>
      )}

      <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-dashed border-line bg-surface-2 px-4 text-center font-semibold hover:border-muted has-focus-visible:outline-2 has-focus-visible:outline-accent">
        {uploadQr.isPending ? 'Uploading…' : currentUrl ? 'Replace QR image' : 'Upload QR image'}
        <input type="file" accept={ALLOWED_TYPES.join(',')} onChange={handleFile} disabled={uploadQr.isPending} className="sr-only" />
      </label>
      <p className="text-sm text-muted">
        In GCash: tap QR, then Generate QR, save the image, and upload it here. JPG, PNG, or WebP, up to 5 MB.
      </p>

      {uploadQr.isError && <Alert>{uploadQr.error.message}</Alert>}
      {uploadQr.isSuccess && <Alert tone="ok">QR updated. Customers see the new one now.</Alert>}
    </div>
  );
}
