import { Link } from 'react-router';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-5">
      <h1 className="text-5xl font-black uppercase leading-none tracking-tight">
        Page not found<span className="text-accent">.</span>
      </h1>
      <Link to="/" className="text-accent underline underline-offset-4">
        Back to home
      </Link>
    </main>
  );
}
