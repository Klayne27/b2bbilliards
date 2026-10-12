// Stand-in for admin pages that are built in later slices (see BLUEPRINT.md section 8).
export default function Placeholder({ title, slice }) {
  return (
    <div>
      <h1 className="display text-[clamp(2rem,6vw,3.5rem)]">
        {title}
        <span className="text-accent">.</span>
      </h1>
      <p className="mt-4 text-muted">This page is built in Slice {slice}.</p>
    </div>
  );
}
