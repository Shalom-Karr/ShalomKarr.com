/**
 * GET /api/apps[?device=<id>]
 * Returns the apps available to this device. If the device has an allow-list set
 * (via /api/devices), only those apps are returned; otherwise all apps are returned.
 */
import { json } from '../_lib/launcher.js';
import { APPS } from '../_lib/app-catalog.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../_lib/supabase-config.js';

export async function onRequestGet({ request }) {
  const device = new URL(request.url).searchParams.get('device');
  let allowed = null;
  if (device) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/devices?device_id=eq.${encodeURIComponent(device)}&select=allowed_apps`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      );
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && Array.isArray(rows[0].allowed_apps)) {
        allowed = rows[0].allowed_apps;
      }
    } catch (_) { /* fall through to all apps */ }
  }
  // Shalom Karr itself is always available so the app keeps its self-update path.
  const apps = allowed
    ? APPS.filter(a => a.package_name === 'com.shalomkarr.appstore' || allowed.includes(a.package_name))
    : APPS;
  return json({ apps });
}
