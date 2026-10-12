import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';

// A full-width accent bar that links to the booking page. On hover it brightens and the arrow slides.
export default function BookBand() {
  return (
    <Link to="/book" className="group block transition-colors hover:bg-accent">
      <span className="flex w-full min-h-24 items-center justify-end px-8 gap-4 md:min-h-28">
        <span className="">Book a table</span>
        <ArrowRight
          strokeWidth={2}
          className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-2 md:h-6 md:w-6"
        />
      </span>
    </Link>
  );
}
