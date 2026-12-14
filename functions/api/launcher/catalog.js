/**
 * Dashboard: apps added to the SK Launcher catalog (admin login for all calls).
 *
 * GET    /api/launcher/catalog                       -> { apps: [...] } (built-in + added)
 * POST   /api/launcher/catalog { name, package_name, version_code, apk_url, description? }
 * DELETE /api/launcher/catalog?pkg=<package>          -> removes an added app
 * PUT    /api/launcher/catalog?pkg=<package>&vc=<n>   body = the APK file
 *        -> stores it in the public launcher-apks bucket, returns { apk_url }
 */
import { adminEmail, db, json, SUPABASE_URL } from '../../_lib/launcher.js';
import { launcherCatalog } from '../../_lib/launcher-catalog.js';

const PKG = /^[A-Za-z]\w*(\.[A-Za-z_]\w*)+$/;

async function guard(env, request) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server not configured' }, 500);
  if (!(await adminEmail(env, request))) return json({ error: 'Not authorized' }, 401);
  return null;
}

export async function onRequestGet({ request, env }) {
  const bad = await guard(env, request); if (bad) return bad;
  return json({ apps: await launcherCatalog(env) });
}

export async function onRequestPost({ request, env }) {
  const bad = await guard(env, request); if (bad) return bad;
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const pkg = String(b?.package_name || '').trim();
  const name = String(b?.name || '').trim().slice(0, 60);
  const url = String(b?.apk_url || '').trim();
  const vc = Number.parseInt(b?.version_code, 10) || 0;
  if (!PKG.test(pkg) || pkg.length > 200) return json({ error: 'Package name looks wrong (e.g. com.example.app)' }, 400);
  if (!name) return json({ error: 'Name is required' }, 400);
  if (!/^https:\/\/\S+$/.test(url)) return json({ error: 'APK link must start with https://' }, 400);
  const r = await db(env, 'launcher_catalog?on_conflict=package_name', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      package_name: pkg, name, version_code: vc, apk_url: url,
      description: String(b?.description || '').slice(0, 200) || null,
    }),
  });
  if (!r.ok) {
    const t = await r.text();
    return json({ error: t.includes('launcher_catalog') ? 'Run supabase/add_launcher_catalog.sql first' : 'Could not save' }, 500);
  }
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const bad = await guard(env, request); if (bad) return bad;
  const pkg = new URL(request.url).searchParams.get('pkg') || '';
  if (!PKG.test(pkg)) return json({ error: 'Bad package' }, 400);
  const r = await db(env, `launcher_catalog?package_name=eq.${encodeURIComponent(pkg)}`, { method: 'DELETE' });
  if (!r.ok) return json({ error: 'Could not delete' }, 500);
  return json({ ok: true });
}

export async function onRequestPut({ request, env }) {
  const bad = await guard(env, request); if (bad) return bad;
  const url = new URL(request.url);
  const pkg = url.searchParams.get('pkg') || '';
  const vc = Number.parseInt(url.searchParams.get('vc'), 10) || 0;
  if (!PKG.test(pkg)) return json({ error: 'Bad package' }, 400);
  const path = `${pkg}-${vc}-${Date.now()}.apk`;
  const up = await fetch(`${SUPABASE_URL}/storage/v1/object/launcher-apks/${path}`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/vnd.android.package-archive',
      'x-upsert': 'true',
    },
    body: await request.arrayBuffer(),
  });
  if (!up.ok) {
    const t = await up.text();
    return json({ error: /bucket/i.test(t) ? 'Run supabase/add_launcher_catalog.sql first' : `Upload failed: ${t.slice(0, 160)}` }, 500);
  }
  return json({ apk_url: `${SUPABASE_URL}/storage/v1/object/public/launcher-apks/${path}` });
}
