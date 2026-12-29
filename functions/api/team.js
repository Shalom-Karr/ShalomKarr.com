/**
 * POST /api/team: an admin adds a person. Creates the login if there is none and gives it a site_rbac_users row.
 * Changing and removing people goes straight to the table, under its own rules.
 *
 * Several websites share this database's logins. So this never lists them, never deletes one, and never changes the
 * password of one that exists.
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY as an encrypted Pages environment variable.
 */
import { SUPABASE_URL, db } from '../_lib/launcher.js';

const answer = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const PARTS = ['visitors', 'messages', 'blog', 'projects'];

async function isAdmin(env, request) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  if (!token) return false;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}` } });
  const user = res.ok ? await res.json() : null;
  if (!user?.id) return false;
  const row = await db(env, `site_rbac_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&is_admin=is.true&status=eq.active`);
  return row.ok && (await row.json()).length === 1;
}

async function findLogin(env, email) {
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?per_page=200&page=${page}`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` } });
    const users = res.ok ? (await res.json()).users || [] : [];
    const hit = users.find((u) => String(u.email || '').toLowerCase() === email);
    if (hit || users.length < 200) return hit?.id;
  }
  return undefined;
}

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return answer(503, { error: 'Adding people isn’t set up on this copy of the site.' });
  if (!(await isAdmin(env, request))) return answer(403, { error: 'Only an admin can add people.' });

  const body = await request.json().catch(() => null);
  const email = String(body?.email || '').trim().toLowerCase(), password = String(body?.password || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return answer(400, { error: 'That email address doesn’t look right.' });
  if (password.length < 10) return answer(400, { error: 'The password needs at least 10 characters.' });
  const permissions = Object.fromEntries(PARTS.map((p) => [p, body.permissions?.[p]]).filter(([, v]) => v === 'read' || v === 'edit'));

  const made = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const id = made.ok ? (await made.json()).id : await findLogin(env, email);
  if (!id) return answer(502, { error: 'The login couldn’t be made. Try a different password.' });

  const row = await db(env, 'site_rbac_users', {
    method: 'POST', headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ user_id: id, email, display_name: String(body.name || '').trim().slice(0, 100) || null, permissions, status: 'active' }),
  });
  if (row.status === 409) return answer(409, { error: 'This person is already on the team.' });
  if (!row.ok) return answer(502, { error: 'The login exists, but access couldn’t be saved. Try again.' });
  return answer(200, { ok: true, existing: !made.ok });
}
