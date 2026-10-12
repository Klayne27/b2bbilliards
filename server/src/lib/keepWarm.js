// Render's free tier sleeps after 15 minutes without inbound traffic.
// Pinging our own public URL every 14 minutes counts as traffic and keeps it awake.
// Remove KEEP_WARM_URL once the service is on a paid instance.
const INTERVAL_MS = 14 * 60 * 1000;

export function startKeepWarm(url) {
  if (!url) return;

  const timer = setInterval(() => {
    fetch(`${url}/api/health`).catch((err) => {
      console.warn('Keep-warm ping failed:', err.message);
    });
  }, INTERVAL_MS);

  timer.unref();
  console.log(`Keep-warm ping every 14 minutes -> ${url}/api/health`);
}
