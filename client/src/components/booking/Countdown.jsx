import { useEffect, useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');

// Counts down to `expiresAt` using the phone's clock, and calls onExpire once at zero.
// The server decides when a hold really ends; this is only a guide for the customer.
export default function Countdown({ expiresAt, onExpire }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const secondsLeft = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
  const finished = secondsLeft === 0;

  useEffect(() => {
    if (finished) onExpire?.();
    // onExpire is left out of the dependencies on purpose: fire once when the timer ends, not on every re-render.
  }, [finished]);

  return (
    <span role="timer" className="font-mono text-5xl font-medium tabular-nums">
      {pad(Math.floor(secondsLeft / 60))}:{pad(secondsLeft % 60)}
    </span>
  );
}
