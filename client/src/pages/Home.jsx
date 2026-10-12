import { useHealth } from '../hooks/useHealth.js';

// Slice 0 placeholder: proves the browser reaches the API through the /api proxy.
export default function Home() {
  const { data, isPending, isError, error, refetch, isFetching } = useHealth();

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-8 px-5 py-16">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Slice 0 · Pipeline check</p>
        <h1 className="mt-3 text-5xl font-black uppercase leading-none tracking-tight">
          B2B Billiards<span className="text-accent">.</span>
        </h1>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5" aria-live="polite">
        {isPending && <p className="text-muted">Checking the API…</p>}

        {isError && (
          <p className="text-danger">
            API unreachable: {error.message} ({error.status ?? 'network'})
          </p>
        )}

        {data && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-muted">API</dt>
            <dd className="text-ok">ok</dd>
            <dt className="text-muted">Database</dt>
            <dd className={data.db === 'connected' ? 'text-ok' : 'text-danger'}>{data.db}</dd>
            <dt className="text-muted">Server time (UTC)</dt>
            <dd>{data.time}</dd>
            <dt className="text-muted">Your IP as seen by the server</dt>
            <dd className="break-all">{data.ip}</dd>
            <dt className="text-muted">Forwarded for</dt>
            <dd className="break-all">{data.forwardedFor ?? 'none'}</dd>
          </dl>
        )}
      </section>

      <button
        type="button"
        onClick={() => refetch()}
        disabled={isFetching}
        className="min-h-11 self-start rounded-lg bg-accent px-5 font-semibold text-accent-ink disabled:opacity-60"
      >
        {isFetching ? 'Checking…' : 'Check again'}
      </button>
    </main>
  );
}
