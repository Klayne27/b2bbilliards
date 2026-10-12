import Navbar from '../components/layout/Navbar.jsx';
import Button from '../components/ui/Button.jsx';

// Stand-in for /book and /booking until Slice 3 builds them, so Home's buttons lead somewhere.
export default function ComingSoon({ title }) {
  return (
    <>
      <Navbar />
      <main className="container-page flex min-h-[70svh] flex-col justify-center gap-6 py-16">
        <p className="label text-muted">Coming soon</p>
        <h1 className="display text-[clamp(2.25rem,8vw,4.5rem)]">
          {title}
          <span className="text-accent">.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted">Online booking is being set up. For now, walk in or give us a call.</p>
        <Button to="/" variant="ghost" className="self-start">
          Back to home
        </Button>
      </main>
    </>
  );
}
