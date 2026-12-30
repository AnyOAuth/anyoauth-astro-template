/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

type Runtime = import('@astrojs/cloudflare').Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {
    profile?: import('@anyoauth/node').Profile;
  }
}

interface Env {
  DB: D1Database;
  ANYOAUTH_CLIENT_ID: string;
  ANYOAUTH_CLIENT_SECRET: string;
  APP_ORIGIN?: string;
}
