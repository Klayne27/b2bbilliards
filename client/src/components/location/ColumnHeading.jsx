// Icon in a square, a mono label, and a big headline: the top of each column on the Location page.
export default function ColumnHeading({ icon: Icon, label, title }) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line text-accent">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="label text-muted">{label}</p>
        <h2 className="display mt-2 text-[clamp(2rem,6vw,3.5rem)]">{title}</h2>
      </div>
    </div>
  );
}
