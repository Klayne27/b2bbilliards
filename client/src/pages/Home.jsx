import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../components/home/Hero.jsx';
import LiveStatus from '../components/home/LiveStatus.jsx';
import Marquee from '../components/home/Marquee.jsx';
import StatStrip from '../components/home/StatStrip.jsx';
import Steps from '../components/home/Steps.jsx';
import BookBand from '../components/ui/BookBand.jsx';
import Alert from '../components/ui/Alert.jsx';
import { useConfig } from '../hooks/useConfig.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Home() {
  // `config` is undefined while loading; each section shows skeletons for its numbers until then.
  const { data: config, isError } = useConfig();
  usePageTitle();

  return (
    <>
      {/* No Book button up here: the bar at the bottom of the page does that job. */}
      <Navbar bookButton={false} />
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
        {/* <Steps /> */}
        {!isError && <StatStrip config={config} />}
        <BookBand />
      </main>
      {/* <Footer config={config} /> */}
    </>
  );
}
