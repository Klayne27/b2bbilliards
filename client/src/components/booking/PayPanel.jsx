import { useState } from 'react';
import Skeleton from '../ui/Skeleton.jsx';
import { useConfig } from '../../hooks/useConfig.js';
import { formatMobile } from '../../lib/phone.js';
import { peso } from '../../lib/money.js';

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is blocked on some phones; the value is on screen to type by hand.
    }
  }

  return (
    <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="label min-h-11 px-2 text-accent hover:underline">
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function Line({ label, children, copyValue }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="flex items-center gap-1 whitespace-nowrap text-right font-mono font-medium">
        {children}
        {copyValue && <CopyButton value={copyValue} label={label} />}
      </dd>
    </div>
  );
}

// Where and how much to pay. The GCash details come from settings, so the owner can change them.
export default function PayPanel({ amountDue }) {
  const { data: config } = useConfig();
  if (!config) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <ol className="list-inside list-decimal space-y-1 text-muted">
        <li>Open GCash and send the exact amount below.</li>
        <li>Take a screenshot of the receipt.</li>
        <li>Upload it here before the timer ends.</li>
      </ol>

      {config.gcashQrUrl && (
        <figure className="mx-auto max-w-64">
          <img
            src={config.gcashQrUrl}
            alt={`GCash QR code for ${config.gcashName}`}
            className="w-full rounded-lg bg-text p-2"
          />
          <figcaption className="mt-2 text-center text-sm text-muted">
            On this phone? Press and hold the code to save it, then use Upload QR in GCash.
          </figcaption>
        </figure>
      )}

      <dl className="divide-y divide-line border-y border-line">
        <Line label="Amount" copyValue={String(amountDue)}>
          <span className="text-accent">{peso(amountDue)}</span>
        </Line>
        <Line label="GCash number" copyValue={config.gcashNumber}>
          {formatMobile(config.gcashNumber)}
        </Line>
        <Line label="Account name">{config.gcashName}</Line>
      </dl>
    </div>
  );
}
