import type { AstroGlobal } from 'astro';
import type { Profile } from '@anyoauth/node';
import { createServerAuth, type RuntimeEnv } from './auth.mjs';
import { ensureUserId } from './db.mjs';

export interface DashboardSession {
  env: RuntimeEnv;
  profile: Profile;
  userId: string;
}

export async function requireDashboardUser(Astro: AstroGlobal): Promise<DashboardSession | null> {
  const env = Astro.locals.runtime.env as unknown as RuntimeEnv;
  const profile =
    Astro.locals.profile ?? (await createServerAuth(env, Astro.url).getProfile(Astro.request));
  if (!profile) return null;
  const userId = await ensureUserId(env.DB, profile);
  return { env, profile, userId };
}
