/**
 * POST /api/launcher/sync   (phone, no login)
 * { device, model, phone, version, installed: [{p, n}], user_blocked?: [pkg], blocked_set?: [pkg] }
 * -> { apps: [...App store apps for this phone], blocked: [pkg...], uninstall: [pkg...] }
 * Also stores `details` (IMEI, serial, battery…) for the dashboard.
 *
 * Blocks: users can block on the phone (user_blocked is ADDED to the list here); only an
 * admin unblocks - on the website, or on the phone with the online code (blocked_set replaces).
 * NB blocked_set comes from the phone's Admin screen, which needs the online unlock code.
 */
import { cleanDevice, db, json } from '../../_lib/launcher.js';
import { launcherCatalog } from '../../_lib/launcher-catalog.js';

const pkgList = v => Array.isArray(v) ? v.filter(p => typeof p === 'string' && /^[\w.]{2,200}$/.test(p)) : null;

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const device = cleanDevice(b?.device);
  if (!device) return json({ error: 'Bad device id' }, 400);

  // Falls back to the older columns until add_launcher_uninstall_details.sql has been run.
  let r = await db(env, `launcher_devices?select=apps,blocked,uninstall,layout&device_id=eq.${device}&limit=1`);
  if (!r.ok) r = await db(env, `launcher_devices?select=apps,blocked,uninstall&device_id=eq.${device}&limit=1`);
  if (!r.ok) r = await db(env, `launcher_devices?select=apps,blocked&device_id=eq.${device}&limit=1`);
  const row = r.ok ? (await r.json())[0] : null;
  let blocked = Array.isArray(row?.blocked) ? row.blocked : [];
  const set = pkgList(b.blocked_set);
  const add = pkgList(b.user_blocked) || [];
  blocked = set ? [...new Set(set)] : [...new Set([...blocked, ...add])];

  const installed = Array.isArray(b.installed)
    ? b.installed.slice(0, 400).filter(x => x && typeof x.p === 'string')
        .map(x => ({ p: x.p.slice(0, 200), n: String(x.n || '').slice(0, 80), s: !!x.s, m: !!x.m, a: !!x.a, u: !!x.u }))
    : [];
  // Uninstall requests stay until the phone no longer reports the app.
  const have = new Set(installed.map(x => x.p));
  const uninstall = (Array.isArray(row?.uninstall) ? row.uninstall : []).filter(p => have.has(p));
  const details = {};
  if (b.details && typeof b.details === 'object') {
    for (const [k, v] of Object.entries(b.details).slice(0, 40)) details[String(k).slice(0, 40)] = String(v).slice(0, 120);
  }
  // The phone's main menu, in order (shown on the dashboard).
  if (Array.isArray(b.menu)) details['Main menu'] = b.menu.slice(0, 40).map(x => String(x).slice(0, 40)).join(' · ').slice(0, 600);
  const base = {
    device_id: device,
    model: String(b.model || '').slice(0, 60) || null,
    phone: String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20) || null,
    installed, blocked,
    last_seen: new Date().toISOString(),
  };
  const upsert = (rowData) => db(env, 'launcher_devices?on_conflict=device_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(rowData),
  });
  let up = await upsert({ ...base, uninstall, details });
  if (!up.ok) up = await upsert(base);
  if (!up.ok) return json({ error: 'Could not save' }, 500);

  const want = new Set(Array.isArray(row?.apps) ? row.apps : []);
  const CATALOG = await launcherCatalog(env);
  const apps = CATALOG.filter(a => want.has(a.package_name)).map(a => ({
    package_name: a.package_name, name: a.name, version_code: a.version_code, apk_url: a.apk_url,
  }));
  // layout = home menu + "All apps" set on the dashboard; the phone applies it once per version.
  return json({ apps, blocked, uninstall, layout: row?.layout || null });
}
