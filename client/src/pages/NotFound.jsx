import Button from '../components/ui/Button.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Page not found');

  return (
    <main className="container-page flex min-h-dvh flex-col justify-center gap-6">
      <p className="label text-muted">Error 404</p>
      <h1 className="display text-[clamp(2.25rem,8vw,4.5rem)]">
        Page not found<span className="text-accent">.</span>
      </h1>
      <Button to="/" variant="ghost" className="self-start">
        Back to home
      </Button>
    </main>
  );
}
