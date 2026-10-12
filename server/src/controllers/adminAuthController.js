import { verifyLogin } from '../services/authService.js';
import { SESSION_COOKIE, SESSION_COOKIE_PATH } from '../config/session.js';
import { AppError } from '../lib/errors.js';

// express-session uses callbacks; these two wrappers let the controllers use await.
const regenerate = (req) => new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
const destroy = (req) => new Promise((resolve, reject) => req.session.destroy((err) => (err ? reject(err) : resolve())));

export async function login(req, res) {
  const { username, password } = req.valid;

  const admin = await verifyLogin(username, password);
  if (!admin) {
    // One message for both cases, so the response does not reveal whether the username exists.
    throw new AppError(401, 'INVALID_LOGIN', 'Wrong username or password.');
  }

  // Start a brand-new session ID at login, so an ID planted or seen before login is useless
  // afterwards (this prevents "session fixation").
  await regenerate(req);
  req.session.adminId = String(admin._id);
  req.session.username = admin.username;

  res.json({ username: admin.username });
}

export async function logout(req, res) {
  await destroy(req);
  res.clearCookie(SESSION_COOKIE, { path: SESSION_COOKIE_PATH });
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ username: req.session.username });
}
