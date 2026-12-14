/**
 * SK Launcher remote apps.
 *
 * GET  /api/launcher/apps?device=<id>&model=<m>   (phone, no login)
 *      -> { apps: [{ package_name, name, version_code, apk_url }] } chosen for this phone.
 *         Read-only, so it needs no login; it also records the phone so the admin page lists it.
 * GET  /api/launcher/apps?device=<id>&admin=1     (admin login)
 *      -> { catalog: [{ package_name, name }], apps: [pkg...] }
 * POST /api/launcher/apps  { device, apps: [pkg...] }   (admin login) -> saves the choice.
 *
 * Apps come only from the server-side catalog (_lib/app-catalog.js).
 */
import { adminEmail, cleanDevice, db, json } from '../../_lib/launcher.js';
import { APPS } from '../../_lib/app-catalog.js';

// The F30 store app is not for the launcher.
const CATALOG = APPS.filter(a => a.package_name !== 'com.shalomkarr.appstore');

async function chosen(env, device) {
  const r = await db(env, `launcher_devices?select=apps&device_id=eq.${device}&limit=1`);
  if (!r.ok) return [];
  const rows = await r.json();
  return Array.isArray(rows[0]?.apps) ? rows[0].apps : [];
}

export async function onRequestGet({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  const url = new URL(request.url);
  const device = cleanDevice(url.searchParams.get('device'));
  if (!device) return json({ error: 'Bad device id' }, 400);

  if (url.searchParams.get('admin')) {
    if (!(await adminEmail(env, request))) return json({ error: 'Not authorized' }, 401);
    return json({
      catalog: CATALOG.map(a => ({ package_name: a.package_name, name: a.name })),
      apps: await chosen(env, device),
    });
  }

  const model = (url.searchParams.get('model') || '').slice(0, 60) || null;
  await db(env, 'launcher_devices?on_conflict=device_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ device_id: device, model, last_seen: new Date().toISOString() }),
  });
  const want = new Set(await chosen(env, device));
  const apps = CATALOG.filter(a => want.has(a.package_name)).map(a => ({
    package_name: a.package_name, name: a.name, version_code: a.version_code, apk_url: a.apk_url,
  }));
  return json({ apps });
}

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  if (!(await adminEmail(env, request))) return json({ error: 'Not authorized' }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const device = cleanDevice(body?.device);
  if (!device || !Array.isArray(body?.apps)) return json({ error: 'Bad request' }, 400);
  const known = new Set(CATALOG.map(a => a.package_name));
  const apps = [...new Set(body.apps.filter(p => known.has(p)))];
  const r = await db(env, `launcher_devices?device_id=eq.${device}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ apps }),
  });
  if (!r.ok) return json({ error: await r.text() }, 500);
  return json({ ok: true, apps });
}
