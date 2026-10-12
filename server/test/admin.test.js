import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/b2b_test';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.CLOUDINARY_CLOUD_NAME = 'test';
process.env.CLOUDINARY_API_KEY = 'test';
process.env.CLOUDINARY_API_SECRET = 'test';

const { createApp } = await import('../src/app.js');

let server;
let api;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  api = `http://127.0.0.1:${server.address().port}/api/admin`;
});

after(() => {
  server.close();
  server.closeAllConnections();
});

const post = (path, body, headers = {}) =>
  fetch(api + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

const codeOf = async (res) => (await res.json()).error?.code;

test('admin routes need a session', async () => {
  const res = await fetch(`${api}/me`);
  assert.equal(res.status, 401);
  assert.equal(await codeOf(res), 'UNAUTHENTICATED');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('set-cookie'), null); // no cookie is handed out before login
});

test('a forged session cookie is not accepted', async () => {
  const res = await fetch(`${api}/me`, { headers: { Cookie: 'b2b.sid=s%3Afake.signature' } });
  assert.equal(res.status, 401);
});

test('state-changing requests from another site are refused before anything else', async () => {
  const body = { username: 'owner', password: 'whatever-password' };

  const noOrigin = await post('/login', body);
  assert.equal(noOrigin.status, 403);
  assert.equal(await codeOf(noOrigin), 'BAD_ORIGIN');

  const otherSite = await post('/login', body, { Origin: 'https://evil.example' });
  assert.equal(otherSite.status, 403);

  const logout = await post('/logout', {}, { Origin: 'https://evil.example' });
  assert.equal(logout.status, 403);
});

test('logout without a session is 401, not a crash', async () => {
  const res = await post('/logout', {}, { Origin: 'http://localhost:5173' });
  assert.equal(res.status, 401);
});

test('login input is validated', async () => {
  const origin = { Origin: 'http://localhost:5173' };

  for (const body of [{}, { username: 'owner' }, { username: '', password: 'x' }, { username: { $ne: null }, password: { $ne: null } }, { username: 'owner', password: 'x'.repeat(73) }]) {
    const res = await post('/login', body, origin);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(await codeOf(res), 'VALIDATION');
  }
});

test('booking routes are closed without a session', async () => {
  const origin = { Origin: 'http://localhost:5173' };
  const id = 'a'.repeat(24);

  for (const path of ['/summary', '/bookings', `/bookings/${id}`]) {
    assert.equal((await fetch(api + path)).status, 401, path);
  }
  assert.equal((await post(`/bookings/${id}/approve`, {}, origin)).status, 401);
  assert.equal((await post(`/bookings/${id}/reject`, { reason: 'No payment received' }, origin)).status, 401);
});

test('admin list filters and reject reasons are validated', async () => {
  const { listBookingsSchema, rejectSchema, bookingIdSchema } = await import('../src/validators/adminValidators.js');
  const id = '65f1c0ffee65f1c0ffee65f1';

  assert.deepEqual(listBookingsSchema.parse({}), { page: 1 });
  assert.deepEqual(listBookingsSchema.parse({ date: '2026-10-17', status: 'payment_review', page: '2' }), {
    date: '2026-10-17',
    status: 'payment_review',
    page: 2,
  });
  for (const query of [{ date: '17/10/2026' }, { status: 'paid' }, { type: 'vip' }, { page: '0' }, { q: { $regex: '.*' } }, { status: ['confirmed', 'expired'] }]) {
    assert.equal(listBookingsSchema.safeParse(query).success, false, JSON.stringify(query));
  }

  assert.equal(rejectSchema.parse({ id, reason: '  No payment   received ' }).reason, 'No payment received');
  assert.equal(rejectSchema.safeParse({ id, reason: 'x' }).success, false);
  assert.equal(rejectSchema.safeParse({ id, reason: 'x'.repeat(201) }).success, false);
  assert.equal(bookingIdSchema.safeParse({ id: '123' }).success, false);
  assert.equal(bookingIdSchema.safeParse({ id: { $ne: null } }).success, false);
});
