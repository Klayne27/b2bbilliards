// Mono label above a big headline that ends in an accent full stop.
export default function SectionHeading({ label, title, className = '' }) {
  return (
    <div className={className}>
      <p className="label text-muted">{label}</p>
      <h2 className="display mt-3 text-[clamp(2.25rem,8vw,4.5rem)]">
        {title}
        <span className="text-accent">.</span>
      </h2>
    </div>
  );
}
