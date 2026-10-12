import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// env.js reads process.env on import, so set what it needs first.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/b2b_test';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.CLOUDINARY_CLOUD_NAME = 'test';
process.env.CLOUDINARY_API_KEY = 'test';
process.env.CLOUDINARY_API_SECRET = 'test';

const { createApp } = await import('../src/app.js');

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  // fetch keeps connections alive; drop them so the test run ends at once.
  server.closeAllConnections();
});

test('GET /api/health reports ok and the database state', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.db, 'disconnected');
});

test('unknown routes return the standard error shape', async () => {
  const res = await fetch(`${baseUrl}/api/nope`);
  const body = await res.json();

  assert.equal(res.status, 404);
  assert.deepEqual(body, { error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

test('malformed JSON returns 400, not 500', async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{not json',
  });

  assert.equal(res.status, 400);
});
