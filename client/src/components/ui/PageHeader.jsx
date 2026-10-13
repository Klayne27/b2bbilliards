import SectionHeading from './SectionHeading.jsx';

// The top of a content page: mono label, big headline, and an optional one-line intro.
// Pass narrow to line it up with a page whose content sits in a centred column (Rates).
export default function PageHeader({ label, title, narrow = false, children }) {
  return (
    <section className="border-b border-line">
      <div className="container-page py-12 md:py-20">
        <div className={narrow ? 'mx-auto max-w-3xl' : ''}>
          <SectionHeading as="h1" label={label} title={title} />
          {children && <p className="mt-6 max-w-xl text-lg text-muted">{children}</p>}
        </div>
      </div>
    </section>
  );
}
