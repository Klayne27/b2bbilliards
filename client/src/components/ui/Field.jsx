import { useId } from 'react';

// A labelled text input with an optional hint and error. Extra props go to the <input>.
export default function Field({ label, hint, error, className = '', ...inputProps }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="label text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-2 block h-12 w-full rounded-lg border bg-surface-2 px-4 text-base text-text placeholder:text-muted/60 ${
          error ? 'border-danger' : 'border-line'
        }`}
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
