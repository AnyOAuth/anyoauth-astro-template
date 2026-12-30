import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBookmark } from '../src/lib/validation.mjs';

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
