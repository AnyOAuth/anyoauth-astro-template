---
title: Deploy to Cloudflare Workers
description: Create the D1 database, set secrets and deploy the Astro template with the Cloudflare adapter.
order: 3
---

The template uses `@astrojs/cloudflare` with D1. Static pages are served as assets; the auth,
dashboard and bookmarks routes run in the Worker.

## 1. Create the database

```sh
npx wrangler d1 create anyoauth-astro-template
```

Copy the returned database id into `wrangler.jsonc` under `d1_databases[0].database_id`, then apply
the schema:

```sh
npx wrangler d1 execute DB --remote --file=./migrations/0001_init.sql
```

## 2. Register the production callback

Set `vars.APP_ORIGIN` in `wrangler.jsonc` to the public Worker origin, then register this callback in
the AnyOAuth project:

```text
https://<your-worker-origin>/api/auth/callback
```

The origin in `APP_ORIGIN` must match the browser origin exactly; the SDK rejects other origins.

## 3. Store secrets and deploy

```sh
npx wrangler secret put ANYOAUTH_CLIENT_ID
npx wrangler secret put ANYOAUTH_CLIENT_SECRET
npm run deploy
```

`npm run deploy` runs `astro build` and then `wrangler deploy`. Build output goes to `dist/`, and
`wrangler.jsonc` points the Worker at `./dist/_worker.js/index.js`.
