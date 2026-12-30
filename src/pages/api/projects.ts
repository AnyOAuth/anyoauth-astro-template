import type { APIRoute } from 'astro';
import { requireUser } from '../../lib/api';
import { createProject, listProjectsByOwner } from '../../lib/db.mjs';
import { json } from '../../lib/http.mjs';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  return json({ projects: await listProjectsByOwner(auth.env.DB, auth.userId) });
};

export const POST: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  try {
    const project = await createProject(auth.env.DB, auth.userId, (body ?? {}) as { name?: string; description?: string });
    return json({ project }, 201);
  } catch (error) {
    return json(
      { error: 'validation_error', message: error instanceof Error ? error.message : 'Invalid project.' },
      400,
    );
  }
};
