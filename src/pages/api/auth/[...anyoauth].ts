import type { APIRoute } from 'astro';
import { createServerAuth, type RuntimeEnv } from '../../../lib/auth.mjs';

export const prerender = false;

const handler: APIRoute = (context) => {
  const env = context.locals.runtime.env as unknown as RuntimeEnv;
  const auth = createServerAuth(env, context.url);
  return auth.handle(context.request);
};

export const GET = handler;
export const POST = handler;
