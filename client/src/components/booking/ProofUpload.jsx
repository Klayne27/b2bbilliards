import { useEffect, useState } from 'react';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Quick checks so the customer does not wait for a doomed upload. The server checks again, properly.
function fileProblem(file) {
  if (!ALLOWED_TYPES.includes(file.type)) return 'Please choose a JPG, PNG, or WebP image.';
  if (file.size > MAX_BYTES) return 'That image is too big. The limit is 5 MB.';
  return null;
}

// Pick a screenshot, see it, optionally add the GCash reference number, and send.
// `progress` is 0 to 1 while uploading; `error` is the server's message if it failed.
export default function ProofUpload({ onSubmit, isPending, progress, error }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [problem, setProblem] = useState(null);
  const [gcashRefNo, setGcashRefNo] = useState('');

  // The preview is a temporary local URL; free it when the file changes or the page closes.
  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(event) {
    const chosen = event.target.files?.[0];
    if (!chosen) return;

    const found = fileProblem(chosen);
    setProblem(found);
    setFile(found ? null : chosen);
    if (found) setPreviewUrl(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!file) return setProblem('Choose your payment screenshot first.');
    onSubmit({ file, gcashRefNo: gcashRefNo.trim() });
  }

  const percent = Math.round(progress * 100);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-dashed border-line bg-surface-2 px-4 text-center font-semibold hover:border-muted has-focus-visible:outline-2 has-focus-visible:outline-accent">
          {file ? 'Choose a different screenshot' : 'Choose payment screenshot'}
          <input
            type="file"
            name="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFile}
            disabled={isPending}
            className="sr-only"
          />
        </label>
        <p className="mt-2 text-sm text-muted">JPG, PNG, or WebP, up to 5 MB.</p>
      </div>

      {previewUrl && (
        <img src={previewUrl} alt="Your payment screenshot" className="mx-auto max-h-80 rounded-lg border border-line" />
      )}

      <Field
        label="GCash reference number (optional)"
        name="gcashRefNo"
        inputMode="numeric"
        autoComplete="off"
        maxLength={24}
        value={gcashRefNo}
        onChange={(event) => setGcashRefNo(event.target.value)}
        hint="The Ref. No. on your receipt. It helps us match your payment faster."
      />

      {(problem || error) && <Alert>{problem || error}</Alert>}

      {isPending && (
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Upload progress">
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-accent transition-[width]" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? `Uploading… ${percent}%` : 'Send payment proof'}
      </Button>
    </form>
  );
}
