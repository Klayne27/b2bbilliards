const STEPS = ['Reserved', 'Payment sent', 'Confirmed'];

// How many steps are done for each status on the normal path.
const DONE = { pending_payment: 1, payment_review: 2, confirmed: 3, completed: 3 };

// Shown only for bookings on the normal path; cancelled, expired, and similar states show a badge instead.
export default function StatusTimeline({ status }) {
  const done = DONE[status];
  if (!done) return null;

  return (
    <ol className="grid grid-cols-3 gap-2">
      {STEPS.map((step, index) => {
        const isDone = index < done;
        const isCurrent = index === done;

        return (
          <li key={step} aria-current={isCurrent ? 'step' : undefined}>
            <span aria-hidden="true" className={`block h-1 rounded-full ${isDone ? 'bg-accent' : 'bg-line'}`} />
            <span className={`label mt-2 block text-[0.6875rem] ${isDone || isCurrent ? 'text-text' : 'text-muted'}`}>
              {step}
              <span className="sr-only">{isDone ? ' (done)' : isCurrent ? ' (next)' : ''}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
