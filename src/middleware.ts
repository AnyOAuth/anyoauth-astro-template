import { defineMiddleware } from 'astro:middleware';
import { createServerAuth, type RuntimeEnv } from './lib/auth.mjs';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    const env = context.locals.runtime.env as unknown as RuntimeEnv;
    const profile = await createServerAuth(env, context.url).getProfile(context.request);
    if (!profile) return context.redirect('/login?error=login_required');
    context.locals.profile = profile;
  }
  return next();
});
