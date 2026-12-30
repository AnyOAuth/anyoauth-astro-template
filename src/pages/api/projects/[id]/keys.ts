import type { APIRoute } from 'astro';
import { requireUser } from '../../../../lib/api';
import { createApiKey, getProjectForOwner, listApiKeys } from '../../../../lib/db.mjs';
import { json } from '../../../../lib/http.mjs';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const project = await getProjectForOwner(auth.env.DB, auth.userId, id);
  if (!project) return json({ error: 'not_found' }, 404);
  return json({ apiKeys: await listApiKeys(auth.env.DB, project.id) });
};

export const POST: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const id = context.params.id;
  if (!id) return json({ error: 'not_found' }, 404);
  const project = await getProjectForOwner(auth.env.DB, auth.userId, id);
  if (!project) return json({ error: 'not_found' }, 404);

  let body: { name?: string } = {};
  try {
    body = (await context.request.json()) as { name?: string };
  } catch {
    body = {};
  }

  try {
    const result = await createApiKey(auth.env.DB, project.id, body?.name);
    return json(result, 201);
  } catch (error) {
    return json(
      { error: 'validation_error', message: error instanceof Error ? error.message : 'Invalid key.' },
      400,
    );
  }
};
