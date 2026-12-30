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

export function slugify(value) {
  const slug = String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return slug || 'project';
}

export function normalizeProjectName(value) {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!name) throw new Error('Project name is required.');
  if (name.length > 80) throw new Error('Project name must be 80 characters or fewer.');
  return name;
}

export function normalizeDescription(value) {
  const description = String(value ?? '').trim();
  if (description.length > 500) throw new Error('Description must be 500 characters or fewer.');
  return description;
}

export function normalizeKeyName(value) {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return 'Default key';
  if (name.length > 60) throw new Error('Key name must be 60 characters or fewer.');
  return name;
}
