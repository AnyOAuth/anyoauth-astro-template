import type { APIRoute } from 'astro';
import { createServerAuth, type RuntimeEnv } from '../../../lib/auth.mjs';
import { deleteBookmark, ensureUserId } from '../../../lib/db.mjs';
import { json } from '../../../lib/http.mjs';

export const prerender = false;

export const DELETE: APIRoute = async (context) => {
  const env = context.locals.runtime.env as unknown as RuntimeEnv;
  const auth = createServerAuth(env, context.url);
  const profile = await auth.getProfile(context.request);
  if (!profile) return json({ error: 'unauthorized' }, 401);
  const userId = await ensureUserId(env.DB, profile);
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const deleted = await deleteBookmark(env.DB, userId, id);
  if (!deleted) return json({ error: 'not_found' }, 404);
  return json({ deleted: true });
};
