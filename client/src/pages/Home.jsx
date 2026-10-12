import { useEffect } from 'react';
import { useLocation } from 'react-router';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../components/home/Hero.jsx';
import LiveStatus from '../components/home/LiveStatus.jsx';
import Marquee from '../components/home/Marquee.jsx';
import StatStrip from '../components/home/StatStrip.jsx';
import Rates from '../components/home/Rates.jsx';
import Steps from '../components/home/Steps.jsx';
import Gallery from '../components/home/Gallery.jsx';
import Hours from '../components/home/Hours.jsx';
import Location from '../components/home/Location.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Alert from '../components/ui/Alert.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Home() {
  // `config` is undefined while loading; each section shows skeletons for its numbers until then.
  const { data: config, isError } = useConfig();
  usePageTitle();

  // Arriving at /#rates from another page: the browser tries to scroll before React
  // has rendered the section, so do it ourselves once the page is mounted.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, [hash]);

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        {/* If the settings cannot be loaded, say so once, and leave out the parts that are only numbers. */}
        {isError ? (
          <div className="container-page relative z-10 -mt-24">
            <Alert className="mx-auto max-w-2xl">
              We could not load today's hours and rates. Check your connection and refresh the page.
            </Alert>
          </div>
        ) : (
          <LiveStatus config={config} />
        )}
        <Marquee config={config} />
        {!isError && <StatStrip config={config} />}
        <Rates config={config} isError={isError} />
        <Steps />
        <Gallery />

        <section className="py-16 md:py-28">
          <div className="container-page grid gap-10 md:grid-cols-2 md:gap-16">
            <SectionHeading label="Visit" title="Come play" />
            <div className="space-y-12">
              <div id="hours" className="scroll-mt-24">
                {!isError && <Hours config={config} />}
              </div>
              <div id="location" className="scroll-mt-24">
                <Location config={config} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer config={config} />
    </>
  );
}
