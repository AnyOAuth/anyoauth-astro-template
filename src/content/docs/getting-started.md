---
title: Getting started
description: Run the Astro template locally, connect AnyOAuth and set up the D1 schema.
order: 1
---

This template is an Astro content site with real authentication. The landing page, docs and guides
are prerendered static HTML; login, the dashboard and the bookmarks API run on demand on Cloudflare
Workers with D1.

## 1. Create an AnyOAuth project

Create a project at <https://app.anyoauth.com> and register the exact callback URL:

```text
http://localhost:4321/api/auth/callback
```

## 2. Configure local runtime variables

Copy `.dev.vars.example` to `.dev.vars` and fill in the project values:

```sh
APP_ORIGIN=http://localhost:4321
ANYOAUTH_CLIENT_ID=prj_...
ANYOAUTH_CLIENT_SECRET=...
```

The Cloudflare adapter exposes these through `Astro.locals.runtime.env`. Do not put the client
secret in a `PUBLIC_` variable or in client-side code.

## 3. Install, initialize D1 and run

```sh
npm install
npm run db:init
npm run dev
```

Open <http://localhost:4321>, continue with Google or GitHub, and save a docs page from its
**Save to reading list** button. The dashboard lists and removes your saved bookmarks.

## Scripts

```sh
npm run dev        # astro dev on http://localhost:4321
npm run build      # astro build
npm run typecheck  # astro check
npm test           # node:test auth and validation tests
npm run db:init    # apply migrations/0001_init.sql to the local D1 database
npm run deploy     # astro build && wrangler deploy
```
