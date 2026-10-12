// Mono label above a big headline that ends in an accent full stop.
// Pass as="h1" when it is the page's main heading.
export default function SectionHeading({ label, title, as: Tag = 'h2', className = '' }) {
  return (
    <div className={className}>
      <p className="label text-muted">{label}</p>
      <Tag className="display mt-3 text-[clamp(2.25rem,8vw,4.5rem)]">
        {title}
        <span className="text-accent">.</span>
      </Tag>
    </div>
  );
}
