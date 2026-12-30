import { createAuth } from '@anyoauth/node/auth';
import { upsertUser } from './db.mjs';

export function createServerAuth(env, url) {
  if (!env.ANYOAUTH_CLIENT_ID || !env.ANYOAUTH_CLIENT_SECRET) {
    throw new Error('Set ANYOAUTH_CLIENT_ID and ANYOAUTH_CLIENT_SECRET in .dev.vars or Worker secrets.');
  }
  return createAuth({
    clientId: env.ANYOAUTH_CLIENT_ID,
    clientSecret: env.ANYOAUTH_CLIENT_SECRET,
    origin: env.APP_ORIGIN ?? url.origin,
    authPath: '/api/auth',
    returnTo: '/dashboard',
    onLogin: async (profile) => {
      await upsertUser(env.DB, profile);
    },
  });
}

export async function getSessionProfile(env, url, request) {
  return createServerAuth(env, url).getProfile(request);
}
