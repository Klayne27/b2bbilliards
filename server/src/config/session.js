import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import { env } from './env.js';

export const SESSION_COOKIE = 'b2b.sid';
export const SESSION_COOKIE_PATH = '/api/admin';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// Sessions live in MongoDB (collection "sessions"), so they survive server restarts and
// can be revoked by deleting them. Without a database connection (tests, or dev with a
// bad MONGODB_URI) they fall back to memory so the server can still start.
function createStore() {
  if (mongoose.connection.readyState !== 1) {
    if (env.NODE_ENV !== 'test') console.warn('No database connection: admin sessions are kept in memory.');
    return undefined;
  }
  return MongoStore.create({ client: mongoose.connection.getClient(), ttl: SEVEN_DAYS_MS / 1000 });
}

// The browser only ever holds a random session ID, in a cookie that:
// - httpOnly: page scripts cannot read, so a script-injection bug cannot steal it
// - secure:   is sent over HTTPS only (in production)
// - sameSite: is not sent on requests started by other websites
// - path:     is sent to the admin API only, never to public endpoints
export function createSessionMiddleware() {
  return session({
    name: SESSION_COOKIE,
    secret: env.SESSION_SECRET,
    store: createStore(),
    resave: false,
    saveUninitialized: false, // no cookie and no database row until someone actually logs in
    rolling: true, // each request pushes the 7-day expiry forward
    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: SESSION_COOKIE_PATH,
      maxAge: SEVEN_DAYS_MS,
    },
  });
}
