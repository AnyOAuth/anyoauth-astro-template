import type { APIRoute } from 'astro';
import { requireUser } from '../../../lib/api';
import { deleteProject, getProjectForOwner, listApiKeys, updateProject } from '../../../lib/db.mjs';
import { json } from '../../../lib/http.mjs';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const project = await getProjectForOwner(auth.env.DB, auth.userId, id);
  if (!project) return json({ error: 'not_found' }, 404);
  return json({ project, apiKeys: await listApiKeys(auth.env.DB, project.id) });
};

export const PATCH: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  try {
    const project = await updateProject(auth.env.DB, auth.userId, id, (body ?? {}) as { name?: string; description?: string });
    if (!project) return json({ error: 'not_found' }, 404);
    return json({ project });
  } catch (error) {
    return json(
      { error: 'validation_error', message: error instanceof Error ? error.message : 'Invalid project.' },
      400,
    );
  }
};

export const DELETE: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const deleted = await deleteProject(auth.env.DB, auth.userId, id);
  if (!deleted) return json({ error: 'not_found' }, 404);
  return json({ deleted: true });
};
