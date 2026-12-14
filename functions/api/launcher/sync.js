/**
 * POST /api/launcher/sync   (phone, no login)
 * { device, model, phone, version, installed: [{p, n}], user_blocked?: [pkg], blocked_set?: [pkg] }
 * -> { apps: [...App store apps for this phone], blocked: [pkg...] }
 *
 * Blocks: users can block on the phone (user_blocked is ADDED to the list here); only an
 * admin unblocks - on the website, or on the phone with the online code (blocked_set replaces).
 * NB blocked_set comes from the phone's Admin screen, which needs the online unlock code.
 */
import { cleanDevice, db, json } from '../../_lib/launcher.js';
import { APPS } from '../../_lib/app-catalog.js';

const CATALOG = APPS.filter(a => a.package_name !== 'com.shalomkarr.appstore');
const pkgList = v => Array.isArray(v) ? v.filter(p => typeof p === 'string' && /^[\w.]{2,200}$/.test(p)) : null;

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const device = cleanDevice(b?.device);
  if (!device) return json({ error: 'Bad device id' }, 400);

  const r = await db(env, `launcher_devices?select=apps,blocked&device_id=eq.${device}&limit=1`);
  const row = r.ok ? (await r.json())[0] : null;
  let blocked = Array.isArray(row?.blocked) ? row.blocked : [];
  const set = pkgList(b.blocked_set);
  const add = pkgList(b.user_blocked) || [];
  blocked = set ? [...new Set(set)] : [...new Set([...blocked, ...add])];

  const installed = Array.isArray(b.installed)
    ? b.installed.slice(0, 400).filter(x => x && typeof x.p === 'string')
        .map(x => ({ p: x.p.slice(0, 200), n: String(x.n || '').slice(0, 80) }))
    : [];
  const up = await db(env, 'launcher_devices?on_conflict=device_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      device_id: device,
      model: String(b.model || '').slice(0, 60) || null,
      phone: String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20) || null,
      installed, blocked,
      last_seen: new Date().toISOString(),
    }),
  });
  if (!up.ok) return json({ error: 'Could not save' }, 500);

  const want = new Set(Array.isArray(row?.apps) ? row.apps : []);
  const apps = CATALOG.filter(a => want.has(a.package_name)).map(a => ({
    package_name: a.package_name, name: a.name, version_code: a.version_code, apk_url: a.apk_url,
  }));
  return json({ apps, blocked });
}
