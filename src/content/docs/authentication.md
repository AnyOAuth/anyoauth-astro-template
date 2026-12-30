---
title: Authentication in Astro
description: How AnyOAuth adds server sessions and protected pages to an otherwise static Astro site.
order: 2
---

Astro does not ship an account system. This template adds one without turning the whole site into a
single-page app: content stays static, while only the auth and dashboard routes run on demand.

## The auth endpoint

`src/pages/api/auth/[...anyoauth].ts` mounts the AnyOAuth managed handler at `/api/auth`:

```ts
const auth = createServerAuth(env, context.url);
return auth.handle(context.request);
```

The handler owns `/api/auth/login/:provider`, `/api/auth/callback`, `/api/auth/profile` and
`/api/auth/logout`. Sessions are encrypted HttpOnly cookies derived from the project secret, so
there is no session table and no JavaScript session client to ship.

On a successful callback, `onLogin(profile)` upserts the `users` row in D1 keyed by
`profile.subject`. Never merge identities by email; email is display data, not an account key.

## Protected pages

`src/middleware.ts` guards `/dashboard`. It calls `auth.getProfile(request)` and redirects signed-out
visitors to `/login?error=login_required`:

```ts
const profile = await createServerAuth(env, context.url).getProfile(context.request);
if (!profile) return context.redirect('/login?error=login_required');
context.locals.profile = profile;
```

The protected page reads `Astro.locals.profile`, then loads the user's rows from D1. Each API route
repeats the `getProfile(request)` check and scopes every query by the authenticated user id.

## Client helpers

Static pages use `@anyoauth/client` from an Astro `<script>` tag:

- `startLogin('google', '/api/auth')` redirects to your backend's login route.
- `getProfile('/api/auth')` reads the session for UI state only.
- `logout('/api/auth')` posts to logout and returns.

Browser helpers are for display. Permission checks happen in middleware and API routes against the
server-side session.
