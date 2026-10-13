import { CalendarCheck, Search } from 'lucide-react';
import Button from '../ui/Button.jsx';
import FadeIn from '../ui/FadeIn.jsx';
import { content } from '../../lib/content.js';

export default function Hero() {
  return (
    <section className="relative -mt-19 overflow-hidden">
      {/* Backdrop: the hall photo when there is one, otherwise a lamp-glow gradient. */}
      <div aria-hidden="true" className="absolute inset-0">
        {content.heroImage ? (
          <img src={content.heroImage} alt="" className="h-full w-full object-cover opacity-40" />
        ) : (
          <div className="lamp-glow h-full w-full" />
        )}
        <div className="absolute inset-0 bg-linear-to-b from-bg/20 via-bg/60 to-bg" />
      </div>

      <div className="container-page relative flex min-h-[min(88svh,52rem)] flex-col justify-center pb-32 pt-36">
        <FadeIn className="flex items-center gap-2">

        <img src="/photos/b2blogo.png" className='size-12'/>
        <p className="label text-accent">Back2Billiards · {content.city}</p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h1 className="display mt-4 text-[clamp(2rem,17vw,7rem)]">
            {content.heroHeadline}
            <span className="text-accent">.</span>
          </h1>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="mt-6 max-w-xl text-lg text-muted md:text-xl">{content.heroText}</p>
        </FadeIn>

        <FadeIn delay={0.3} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button to="/book">
            <CalendarCheck className="h-5 w-5" />
            Book a table
          </Button>
          <Button to="/booking" variant="ghost">
            <Search className="h-5 w-5" />
            Check a booking
          </Button>
        </FadeIn>
      </div>
    </section>
  );
}
