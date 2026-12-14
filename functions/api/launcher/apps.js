/**
 * SK Launcher remote apps.
 *
 * GET  /api/launcher/apps?device=<id>&model=<m>   (phone, no login)
 *      -> { apps: [{ package_name, name, version_code, apk_url }] } chosen for this phone.
 *         Read-only, so it needs no login; it also records the phone so the admin page lists it.
 * GET  /api/launcher/apps?device=<id>&admin=1     (admin login)
 *      -> { catalog: [{ package_name, name }], apps: [pkg...] }
 * POST /api/launcher/apps  { device, apps?, blocked?, uninstall? } (pkg lists; admin login) -> saves.
 *      blocked = apps hidden on the phone; the phone applies it on its next sync.
 *
 * Apps come only from the server-side catalog (_lib/app-catalog.js).
 */
import { adminEmail, cleanDevice, db, json } from '../../_lib/launcher.js';
import { launcherCatalog } from '../../_lib/launcher-catalog.js';


async function row(env, device, cols) {
  const r = await db(env, `launcher_devices?select=${cols}&device_id=eq.${device}&limit=1`);
  return r.ok ? ((await r.json())[0] || {}) : {};
}
async function chosen(env, device) {
  const r = await row(env, device, 'apps');
  return Array.isArray(r.apps) ? r.apps : [];
}

export async function onRequestGet({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  const url = new URL(request.url);
  const device = cleanDevice(url.searchParams.get('device'));
  if (!device) return json({ error: 'Bad device id' }, 400);

  if (url.searchParams.get('admin')) {
    if (!(await adminEmail(env, request))) return json({ error: 'Not authorized' }, 401);
    let r = await row(env, device, 'apps,blocked,installed,phone,uninstall,details,layout');
    if (!Object.keys(r).length) r = await row(env, device, 'apps,blocked,installed,phone,uninstall,details');
    const CATALOG = await launcherCatalog(env);
    return json({
      catalog: CATALOG.map(a => ({ package_name: a.package_name, name: a.name })),
      apps: Array.isArray(r.apps) ? r.apps : [],
      blocked: Array.isArray(r.blocked) ? r.blocked : [],
      installed: Array.isArray(r.installed) ? r.installed : [],
      phone: r.phone || null,
      uninstall: Array.isArray(r.uninstall) ? r.uninstall : [],
      details: r.details || {},
      layout: r.layout || null,
    });
  }

  const model = (url.searchParams.get('model') || '').slice(0, 60) || null;
  await db(env, 'launcher_devices?on_conflict=device_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ device_id: device, model, last_seen: new Date().toISOString() }),
  });
  const want = new Set(await chosen(env, device));
  const CATALOG = await launcherCatalog(env);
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
  if (!device || (!Array.isArray(body?.apps) && !Array.isArray(body?.blocked) && !Array.isArray(body?.uninstall) && !Array.isArray(body?.menu))) return json({ error: 'Bad request' }, 400);
  const patch = {};
  if (Array.isArray(body.apps)) {
    const known = new Set((await launcherCatalog(env)).map(a => a.package_name));
    patch.apps = [...new Set(body.apps.filter(p => known.has(p)))];
  }
  if (Array.isArray(body.blocked)) {
    patch.blocked = [...new Set(body.blocked.filter(p => typeof p === 'string' && /^[\w.]{2,200}$/.test(p)))];
  }
  // Home menu + "All apps" page. Shortcuts are #call_history / #messages / #contacts.
  if (Array.isArray(body.menu) && Array.isArray(body.all)) {
    const ok = p => typeof p === 'string' && /^#?[\w.]{2,200}$/.test(p);
    patch.layout = { menu: [...new Set(body.menu.filter(ok))], all: [...new Set(body.all.filter(ok))], v: Date.now() };
  }
  if (Array.isArray(body.uninstall)) {
    patch.uninstall = [...new Set(body.uninstall.filter(p => typeof p === 'string' && /^[\w.]{2,200}$/.test(p)))];
  }
  const r = await db(env, `launcher_devices?device_id=eq.${device}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(patch),
  });
  if (!r.ok) return json({ error: await r.text() }, 500);
  return json({ ok: true, ...patch });
}
