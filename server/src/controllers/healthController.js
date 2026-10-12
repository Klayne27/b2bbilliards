import { dbStatus } from '../config/db.js';

export function getHealth(req, res) {
  res.json({
    ok: true,
    db: dbStatus(),
    time: new Date().toISOString(),
  });
}
