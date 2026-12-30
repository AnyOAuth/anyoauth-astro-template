import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeBookmark,
  normalizeDescription,
  normalizeKeyName,
  normalizeProjectName,
  slugify,
} from '../src/lib/validation.mjs';
import { createApiKeyMaterial, hashApiKey } from '../src/lib/keys.mjs';

test('normalizes a bookmark with an absolute http(s) URL', () => {
  assert.deepEqual(normalizeBookmark({ title: '  Astro   docs ', url: ' https://docs.astro.build/en/getting-started/ ', note: ' read ' }), {
    title: 'Astro docs',
    url: 'https://docs.astro.build/en/getting-started/',
    note: 'read',
  });
});

test('accepts site-relative paths and rejects protocol-relative URLs', () => {
  assert.equal(normalizeBookmark({ title: 'Guide', url: '/docs/authentication' }).url, '/docs/authentication');
  assert.throws(() => normalizeBookmark({ title: 'Bad', url: '//evil.example/path' }), /http\(s\) URL or a site path/);
});

test('validates required fields and bounds', () => {
  assert.throws(() => normalizeBookmark({ title: ' ', url: '/docs' }), /Title is required/);
  assert.throws(() => normalizeBookmark({ title: 'x'.repeat(121), url: '/docs' }), /120 characters/);
  assert.throws(() => normalizeBookmark({ title: 'Title', url: 'ftp://example.com' }), /http\(s\) URL or a site path/);
  assert.throws(() => normalizeBookmark({ title: 'Title', url: '/docs', note: 'x'.repeat(501) }), /500 characters/);
});

test('project slugs, names, descriptions and key names are normalized and bounded', () => {
  assert.equal(slugify('  Acme Website!! '), 'acme-website');
  assert.equal(slugify('Crème Brûlée'), 'creme-brulee');
  assert.equal(slugify('***'), 'project');
  assert.equal(slugify('a'.repeat(80)).length, 48);
  assert.equal(normalizeProjectName('  My   Project  '), 'My Project');
  assert.throws(() => normalizeProjectName('   '), /required/i);
  assert.throws(() => normalizeProjectName('x'.repeat(81)), /80 characters/);
  assert.equal(normalizeDescription('  hello  '), 'hello');
  assert.throws(() => normalizeDescription('x'.repeat(501)), /500 characters/);
  assert.equal(normalizeKeyName(''), 'Default key');
  assert.equal(normalizeKeyName('  Production  '), 'Production');
  assert.throws(() => normalizeKeyName('x'.repeat(61)), /60 characters/);
});

test('API key material returns a one-time secret, prefix and stable hash', async () => {
  const first = await createApiKeyMaterial();
  const second = await createApiKeyMaterial();
  assert.match(first.secret, /^ao_live_[0-9a-f]{48}$/);
  assert.equal(first.prefix, first.secret.slice(0, 16));
  assert.notEqual(first.secret, second.secret);
  assert.equal(first.hash, await hashApiKey(first.secret));
  assert.match(first.hash, /^[0-9a-f]{64}$/);
});
