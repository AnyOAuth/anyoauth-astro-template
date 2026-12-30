import type { D1Database } from '@cloudflare/workers-types';
import type { Profile } from '@anyoauth/node';
import type { ManagedAuth } from '@anyoauth/node/auth';

export interface RuntimeEnv {
  DB: D1Database;
  ANYOAUTH_CLIENT_ID: string;
  ANYOAUTH_CLIENT_SECRET: string;
  APP_ORIGIN?: string;
}

export function createServerAuth(env: RuntimeEnv, url: URL): ManagedAuth;
export function getSessionProfile(env: RuntimeEnv, url: URL, request: Request): Promise<Profile | null>;
