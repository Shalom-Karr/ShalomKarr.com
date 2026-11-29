/**
 * POST /api/checkin
 * Called by SK-AppStore on launch. Records the device (phone number, model, version,
 * installed apps) for remote support and returns its allow-list.
 *
 * Supabase table (run once in SQL editor):
 *   create table devices (
 *     device_id text primary key,
 *     phone text,
 *     model text,
 *     app_version text,
 *     note text,
 *     installed jsonb,
 *     allowed_apps jsonb,            -- null = all apps allowed
 *     first_seen timestamptz default now(),
 *     last_seen timestamptz default now()
 *   );
 *   alter table devices enable row level security;
 *   create policy "anon all" on devices for all to anon using (true) with check (true);
 */
import { json } from '../_lib/launcher.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../_lib/supabase-config.js';

const H = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
};

export async function onRequestPost({ request }) {
  try {
    const b = await request.json();
    const device = String(b.device_id || '').slice(0, 64);
    if (!device) return json({ error: 'missing device_id' }, 400);

    // Read existing row so we never clobber the admin's allow-list / note.
    let existing = null;
    try {
      const r = await fetch(
        `${SUPABASE_URL}/rest/v1/devices?device_id=eq.${encodeURIComponent(device)}&select=allowed_apps,first_seen`,
        { headers: H }
      );
      const rows = await r.json();
      if (Array.isArray(rows) && rows[0]) existing = rows[0];
    } catch (_) {}

    const row = {
      device_id: device,
      phone: (b.phone || '').toString().slice(0, 40),
      model: (b.model || '').toString().slice(0, 80),
      app_version: (b.version || '').toString().slice(0, 40),
      installed: Array.isArray(b.installed) ? b.installed.slice(0, 500) : [],
      last_seen: new Date().toISOString(),
    };
    if (!existing) row.first_seen = row.last_seen;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/devices`, {
      method: 'POST',
      headers: { ...H, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(row),
    });
    if (!res.ok) return json({ error: await res.text() }, 500);

    const allowed = existing && Array.isArray(existing.allowed_apps) ? existing.allowed_apps : null;
    return json({ ok: true, allowed });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}
