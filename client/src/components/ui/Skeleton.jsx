// Placeholder block shown while a value loads. Size it with width/height classes.
export default function Skeleton({ className = 'h-[1em] w-16' }) {
  return <span aria-hidden="true" className={`inline-block animate-pulse rounded bg-surface-2 align-middle ${className}`} />;
}
