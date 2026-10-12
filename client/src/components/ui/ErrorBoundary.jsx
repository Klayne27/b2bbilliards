import { Component } from 'react';

// Catches a crash anywhere in the page and shows a plain message instead of a blank screen.
// React only supports this through a class component.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="container-page flex min-h-dvh flex-col justify-center gap-6">
        <p className="label text-muted">Something went wrong</p>
        <h1 className="display text-[clamp(2.25rem,8vw,4.5rem)]">
          Please reload<span className="text-accent">.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted">
          The page hit a problem. Your booking, if you made one, is safe. Reload to carry on.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-12 self-start rounded-lg bg-accent px-6 font-semibold text-accent-ink"
        >
          Reload the page
        </button>
      </main>
    );
  }
}
