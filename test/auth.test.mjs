import test from 'node:test';
import assert from 'node:assert/strict';
import { createServerAuth } from '../src/lib/auth.mjs';

const env = {
  ANYOAUTH_CLIENT_ID: 'prj_test',
  ANYOAUTH_CLIENT_SECRET: 'test_secret_that_is_long_enough_for_derivation',
  APP_ORIGIN: 'http://localhost:4321',
};
const url = new URL('http://localhost:4321');
const auth = createServerAuth(env, url);
const request = (path, init) => new Request(`http://localhost:4321${path}`, init);

test('returns 401 for an anonymous profile read', async () => {
  const response = await auth.handle(request('/api/auth/profile'));
  assert.equal(response.status, 401);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});

test('rejects logout without the configured origin', async () => {
  const response = await auth.handle(request('/api/auth/logout', { method: 'POST' }));
  assert.equal(response.status, 403);
});

test('rejects unsupported login providers', async () => {
  const response = await auth.handle(request('/api/auth/login/email'));
  assert.equal(response.status, 400);
});

test('returns 404 outside the auth mount', async () => {
  const response = await auth.handle(request('/not-auth'));
  assert.equal(response.status, 404);
});
