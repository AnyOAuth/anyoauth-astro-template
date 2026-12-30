import type { APIContext } from 'astro';
import type { Profile } from '@anyoauth/node';
import { createServerAuth, type RuntimeEnv } from './auth.mjs';
import { ensureUserId } from './db.mjs';
import { json } from './http.mjs';

export type ApiUserResult =
  | { ok: true; env: RuntimeEnv; profile: Profile; userId: string }
  | { ok: false; response: Response };

export async function requireUser(context: APIContext): Promise<ApiUserResult> {
  const env = context.locals.runtime.env as unknown as RuntimeEnv;
  const auth = createServerAuth(env, context.url);
  const profile = await auth.getProfile(context.request);
  if (!profile) return { ok: false, response: json({ error: 'unauthorized' }, 401) };
  const userId = await ensureUserId(env.DB, profile);
  return { ok: true, env, profile, userId };
}
