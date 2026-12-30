import type { APIRoute } from 'astro';
import { requireUser } from '../../../lib/api';
import { deleteBookmark } from '../../../lib/db.mjs';
import { json } from '../../../lib/http.mjs';

export const prerender = false;

export const DELETE: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const deleted = await deleteBookmark(auth.env.DB, auth.userId, id);
  if (!deleted) return json({ error: 'not_found' }, 404);
  return json({ deleted: true });
};
