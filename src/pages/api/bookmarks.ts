import type { APIContext, APIRoute } from 'astro';
import { createServerAuth, type RuntimeEnv } from '../../lib/auth.mjs';
import { createBookmark, ensureUserId, listBookmarks } from '../../lib/db.mjs';
import { json } from '../../lib/http.mjs';

export const prerender = false;

type AuthResult =
  | { ok: true; env: RuntimeEnv; userId: string }
  | { ok: false; response: Response };

async function authenticate(context: APIContext): Promise<AuthResult> {
  const env = context.locals.runtime.env as unknown as RuntimeEnv;
  const auth = createServerAuth(env, context.url);
  const profile = await auth.getProfile(context.request);
  if (!profile) return { ok: false, response: json({ error: 'unauthorized' }, 401) };
  const userId = await ensureUserId(env.DB, profile);
  return { ok: true, env, userId };
}

export const GET: APIRoute = async (context) => {
  const auth = await authenticate(context);
  if (!auth.ok) return auth.response;
  return json({ bookmarks: await listBookmarks(auth.env.DB, auth.userId) });
};

export const POST: APIRoute = async (context) => {
  const auth = await authenticate(context);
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
