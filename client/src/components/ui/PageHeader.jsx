import SectionHeading from './SectionHeading.jsx';

// The top of a content page: mono label, big headline, and an optional one-line intro.
export default function PageHeader({ label, title, children }) {
  return (
    <section className="border-b border-line">
      <div className="container-page py-12 md:py-20">
        <SectionHeading as="h1" label={label} title={title} />
        {children && <p className="mt-6 max-w-xl text-lg text-muted">{children}</p>}
      </div>
    </section>
  );
}
