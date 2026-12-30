# AnyOAuth Astro template

Repository: <https://github.com/AnyOAuth/anyoauth-astro-template>
Live demo: <https://astro-template.anyoauth.com>

An Astro 5 content site starter with real AnyOAuth authentication. Static landing and docs pages
stay static; login, a protected dashboard and a D1-backed reading list run on demand on Cloudflare
Workers.

Astro has no built-in account system. This template adds one without turning the site into a SPA:

- **AnyOAuth login** — `/api/auth/[...anyoauth].ts` mounts the `@anyoauth/node` managed handler
  for login, callback, profile and logout. Sessions are encrypted HttpOnly cookies; no session table.
- **Protected dashboard** — `src/middleware.ts` guards `/dashboard/*` and attaches the verified
  profile to `Astro.locals`; every page and API route checks it server-side.
- **Full dashboard** — sidebar layout with Overview stats, Users, Projects (create/edit/delete),
  Project API keys (create once-shown secret, hash-only storage, revoke), Reading list and Settings.
- **D1 storage** — users keyed by `profile.subject` (never by email), projects, API keys and a
  bookmarks table fed by a **Save to reading list** button on every docs page.
- **Content collection** — docs live as markdown in `src/content/docs` and build to static pages.
- **Cloudflare adapter** — `@astrojs/cloudflare` on Workers with a D1 binding and `APP_ORIGIN`.

## Quick start

1. Create an AnyOAuth project at <https://app.anyoauth.com> and register:

   ```
   http://localhost:4321/api/auth/callback
   ```

2. Copy `.dev.vars.example` to `.dev.vars` and fill in:

   ```sh
   APP_ORIGIN=http://localhost:4321
   ANYOAUTH_CLIENT_ID=prj_...
   ANYOAUTH_CLIENT_SECRET=...
   ```

3. Clone the repository, install, initialize local D1 and run:

   ```sh
   git clone https://github.com/AnyOAuth/anyoauth-astro-template.git
   cd anyoauth-astro-template
   npm install
   npm run db:init
   npm run dev
   ```

4. Open <http://localhost:4321>, sign in with Google or GitHub, save a docs page and view it on
   `/dashboard`.

## Scripts

```sh
npm run dev        # astro dev on http://localhost:4321
npm run build      # astro build
npm run typecheck  # astro check
npm test           # node:test auth and validation tests
npm run db:init    # apply migrations/0001_init.sql to the local D1 database
npm run deploy     # astro build && wrangler deploy
```

## Deploy

1. `npx wrangler d1 create anyoauth-astro-template` and paste the id into `wrangler.jsonc`.
2. `npx wrangler d1 execute DB --remote --file=./migrations/0001_init.sql`
3. Set `vars.APP_ORIGIN` in `wrangler.jsonc` to the Worker origin and register
   `${APP_ORIGIN}/api/auth/callback` in the AnyOAuth project.
4. `npx wrangler secret put ANYOAUTH_CLIENT_ID` and `... ANYOAUTH_CLIENT_SECRET`.
5. `npm run deploy`.

## Structure

```text
src/
  content.config.ts            # docs collection schema
  content/docs/*.md            # markdown docs
  middleware.ts                # protects /dashboard/*
  layouts/BaseLayout.astro     # public page shell + nav
  layouts/DashboardLayout.astro
  pages/index.astro            # static landing
  pages/login.astro            # sign-in page
  pages/docs/[...slug].astro   # static docs pages
  pages/dashboard.astro        # overview stats + recent users/projects/bookmarks
  pages/dashboard/users.astro
  pages/dashboard/projects/index.astro
  pages/dashboard/projects/[id].astro
  pages/dashboard/bookmarks.astro
  pages/dashboard/settings.astro
  pages/api/auth/[...anyoauth].ts
  pages/api/projects.ts        # GET / POST projects
  pages/api/projects/[id].ts   # GET / PATCH / DELETE project
  pages/api/projects/[id]/keys.ts
  pages/api/projects/[id]/keys/[keyId].ts
  pages/api/bookmarks.ts       # GET / POST bookmarks
  pages/api/bookmarks/[id].ts  # DELETE bookmark
  components/                  # nav, auth buttons, save button, sign-out, dashboard panels
  lib/auth.mjs                 # createAuth with onLogin -> D1
  lib/db.mjs                   # D1 users, bookmarks, projects and api_keys
  lib/validation.mjs           # bookmark, project and key validation
  lib/keys.mjs                 # API key generation + SHA-256 hashing
  styles/global.css
migrations/0001_init.sql
migrations/0002_projects.sql
wrangler.jsonc
```

## Security notes

- The client secret lives in Worker secrets / `.dev.vars`, read from `Astro.locals.runtime.env`; never
  expose it as a `PUBLIC_` variable.
- Match users by `profile.subject`, not by email. Add an explicit linking flow if you need one.
- Browser helpers only drive UI state; every protected page and API route verifies the session
  server-side.
- Keep `/api/auth/*`, `/dashboard` and `/api/bookmarks*` dynamic (`prerender = false`).
