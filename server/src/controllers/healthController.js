import { dbStatus } from '../config/db.js';

export function getHealth(req, res) {
  res.json({
    ok: true,
    db: dbStatus(),
    time: new Date().toISOString(),
    // Slice 0 only: used to check TRUST_PROXY through Netlify and Render. Remove in Slice 9.
    ip: req.ip,
    forwardedFor: req.get('x-forwarded-for') ?? null,
  });
}
