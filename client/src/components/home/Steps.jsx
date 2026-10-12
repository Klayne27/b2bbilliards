import SectionHeading from '../ui/SectionHeading.jsx';
import { content } from '../../lib/content.js';

export default function Steps() {
  return (
    <section className="border-b border-line py-16 md:py-28">
      <div className="container-page">
        <SectionHeading label="How it works" title="Four steps" />

        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {content.steps.map((step, index) => (
            <li key={step.title} className="bg-surface p-6">
              <p aria-hidden="true" className="font-mono text-4xl font-medium text-accent">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-6 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
