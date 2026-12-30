import type { APIRoute } from 'astro';
import { requireUser } from '../../../../../lib/api';
import { getProjectForOwner, revokeApiKey } from '../../../../../lib/db.mjs';
import { json } from '../../../../../lib/http.mjs';

export const prerender = false;

export const DELETE: APIRoute = async (context) => {
  const auth = await requireUser(context);
  if (!auth.ok) return auth.response;
  const { id, keyId } = context.params;
  if (!id || !keyId) return json({ error: 'not_found' }, 404);
  const project = await getProjectForOwner(auth.env.DB, auth.userId, id);
  if (!project) return json({ error: 'not_found' }, 404);
  const revoked = await revokeApiKey(auth.env.DB, project.id, keyId);
  if (!revoked) return json({ error: 'not_found' }, 404);
  return json({ revoked: true });
};
