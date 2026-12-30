import type { APIRoute } from 'astro';
import { requireUser } from '../../lib/api';
import { createBookmark, listBookmarks } from '../../lib/db.mjs';
import { json } from '../../lib/http.mjs';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  return json({ bookmarks: await listBookmarks(auth.env.DB, auth.userId) });
};

export const POST: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  try {
    const bookmark = await createBookmark(auth.env.DB, auth.userId, (body ?? {}) as { title?: string; url?: string; note?: string });
    return json({ bookmark }, 201);
  } catch (error) {
    return json(
      { error: 'validation_error', message: error instanceof Error ? error.message : 'Invalid bookmark.' },
      400,
    );
  }
};
