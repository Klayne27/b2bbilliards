import Button from '../ui/Button.jsx';

// Sticks to the bottom of the screen once a slot is chosen, so the next step is always one tap away.
export default function SummaryBar({ title, detail, onContinue }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="container-page flex items-center justify-between gap-4 py-3">
        <p aria-live="polite" className="min-w-0">
          <span className="block truncate font-semibold">{title}</span>
          <span className="block truncate font-mono text-sm text-muted">{detail}</span>
        </p>
        <Button onClick={onContinue} className="shrink-0">
          Continue
        </Button>
      </div>
    </div>
  );
}
