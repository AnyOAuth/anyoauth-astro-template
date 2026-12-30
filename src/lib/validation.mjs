export function normalizeBookmark(input) {
  const title = String(input?.title ?? '').trim().replace(/\s+/g, ' ');
  const rawUrl = String(input?.url ?? '').trim();
  const note = String(input?.note ?? '').trim();

  if (!title) throw new Error('Title is required.');
  if (title.length > 120) throw new Error('Title must be 120 characters or fewer.');
  if (!rawUrl) throw new Error('URL is required.');
  if (rawUrl.length > 500) throw new Error('URL must be 500 characters or fewer.');
  if (note.length > 500) throw new Error('Note must be 500 characters or fewer.');

  let url = rawUrl;
  if (rawUrl.startsWith('/')) {
    if (rawUrl.startsWith('//')) throw new Error('URL must be an http(s) URL or a site path.');
  } else {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new Error('URL must be an http(s) URL or a site path.');
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('URL must be an http(s) URL or a site path.');
    }
    url = parsed.toString();
  }

  return { title, url, note };
}
