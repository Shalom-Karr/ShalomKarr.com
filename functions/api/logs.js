/**
 * POST /api/logs
 * Receives logcat from SK-AppStore and stores in Supabase app_logs table.
 *
 * Required Supabase table (run once in SQL editor):
 *   create table app_logs (
 *     id bigserial primary key,
 *     created_at timestamptz default now(),
 *     device text,
 *     version text,
 *     log text
 *   );
 *   alter table app_logs enable row level security;
 *   create policy "anon insert" on app_logs for insert to anon with check (true);
 *   create policy "anon select" on app_logs for select to anon using (true);
 */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../_lib/supabase-config.js';

export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const { device, version, log } = body;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/app_logs`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({ device, version, log }),
    });

    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: err }), { status: 500 });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
}

export async function onRequestGet() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/app_logs?select=id,created_at,device,version,log&order=created_at.desc&limit=20`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  const rows = await res.json();
  const html = `<!doctype html><html><head><meta charset=utf-8><title>App Logs</title>
<style>body{font-family:monospace;padding:16px;background:#111;color:#eee}
.entry{border:1px solid #444;margin:12px 0;padding:12px;border-radius:4px}
pre{white-space:pre-wrap;word-break:break-all;font-size:12px;color:#9f9;margin:8px 0 0}</style></head><body>
<h2>SK-AppStore Logs</h2>
${Array.isArray(rows) ? rows.map(r => `
<div class=entry>
  <b>${r.device || '?'}</b> &nbsp; v${r.version || '?'} &nbsp; <small>${r.created_at}</small>
  <pre>${(r.log || '').replace(/</g,'&lt;')}</pre>
</div>`).join('') : '<p>No logs or table not created yet.</p>'}
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html' } });
}
