/**
 * GET  /api/devices  -> admin page: every phone that has checked in, with its number,
 *                       model, installed apps, and checkboxes to set which store apps it may see.
 * POST /api/devices  -> { device_id, allowed: [pkg...] | null, note } saves the allow-list.
 *
 * allowed = null (or "all" checked) means the phone sees every app.
 */
import { json } from '../_lib/launcher.js';
import { APPS } from '../_lib/app-catalog.js';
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
    const patch = {
      allowed_apps: Array.isArray(b.allowed) ? b.allowed : null,
      note: (b.note || '').toString().slice(0, 120),
    };
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/devices?device_id=eq.${encodeURIComponent(device)}`,
      { method: 'PATCH', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify(patch) }
    );
    if (!res.ok) return json({ error: await res.text() }, 500);
    return json({ ok: true });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

export async function onRequestGet() {
  let rows = [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/devices?select=device_id,phone,model,app_version,note,installed,allowed_apps,last_seen&order=last_seen.desc`,
      { headers: H }
    );
    rows = await res.json();
    if (!Array.isArray(rows)) rows = [];
  } catch (_) { rows = []; }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const catalog = JSON.stringify(APPS.map(a => ({ p: a.package_name, n: a.name })));

  const cards = rows.map(r => {
    const allowed = Array.isArray(r.allowed_apps) ? r.allowed_apps : null;
    const all = allowed === null;
    const boxes = APPS.map(a => {
      const on = all || allowed.includes(a.package_name);
      return `<label class=app><input type=checkbox data-pkg="${esc(a.package_name)}" ${on ? 'checked' : ''}> ${esc(a.name)}</label>`;
    }).join('');
    const inst = Array.isArray(r.installed) ? r.installed : [];
    return `<div class=card data-id="${esc(r.device_id)}">
      <div class=top><b>${esc(r.phone || '(no number)')}</b> <span class=model>${esc(r.model)}</span></div>
      <div class=meta>v${esc(r.app_version)} · seen ${esc((r.last_seen || '').replace('T', ' ').slice(0, 16))} · id ${esc(r.device_id).slice(0, 12)}…</div>
      <input class=note placeholder="Label this phone (e.g. Dad's phone)" value="${esc(r.note || '')}">
      <label class=allrow><input type=checkbox class=allbox ${all ? 'checked' : ''}> All apps</label>
      <div class=apps>${boxes}</div>
      <details><summary>${inst.length} installed</summary><div class=inst>${inst.map(esc).join(', ')}</div></details>
      <button class=save>Save</button> <span class=status></span>
    </div>`;
  }).join('');

  const html = `<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>SK Devices</title><style>
body{font-family:system-ui,sans-serif;margin:0;background:#0f1420;color:#e8eef7}
h1{padding:16px;margin:0;font-size:20px;background:#1b2a4a}
.card{background:#182033;margin:12px;padding:14px;border-radius:10px;border:1px solid #2a3550}
.top{font-size:18px}.model{color:#8aa0c6;font-size:13px}
.meta{color:#6f84a8;font-size:12px;margin:4px 0 10px}
.note{width:100%;box-sizing:border-box;padding:8px;margin-bottom:10px;background:#0f1420;border:1px solid #2a3550;border-radius:6px;color:#e8eef7}
.allrow{display:block;margin-bottom:8px;font-weight:bold}
.apps{display:flex;flex-wrap:wrap;gap:8px}
.app{background:#0f1420;padding:6px 10px;border-radius:6px;border:1px solid #2a3550;font-size:14px}
details{margin:10px 0;color:#8aa0c6;font-size:12px}.inst{word-break:break-all;margin-top:6px}
button.save{background:#01875f;color:#fff;border:0;padding:9px 18px;border-radius:6px;font-size:15px;cursor:pointer}
.status{margin-left:10px;font-size:13px}
</style></head><body>
<h1>SK-AppStore Devices (${rows.length})</h1>
${cards || '<p style="padding:16px">No devices have checked in yet.</p>'}
<script>
const CATALOG = ${catalog};
document.querySelectorAll('.card').forEach(card => {
  const allBox = card.querySelector('.allbox');
  const boxes = [...card.querySelectorAll('.app input')];
  allBox.addEventListener('change', () => { if (allBox.checked) boxes.forEach(b => b.checked = true); });
  boxes.forEach(b => b.addEventListener('change', () => { if (!b.checked) allBox.checked = false; }));
  card.querySelector('.save').addEventListener('click', async () => {
    const status = card.querySelector('.status');
    status.textContent = 'Saving…';
    const allowed = allBox.checked ? null : boxes.filter(b => b.checked).map(b => b.dataset.pkg);
    const body = { device_id: card.dataset.id, allowed, note: card.querySelector('.note').value };
    try {
      const r = await fetch('/api/devices', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
      status.textContent = r.ok ? 'Saved ✓' : 'Failed';
    } catch(e) { status.textContent = 'Error'; }
    setTimeout(() => status.textContent = '', 2500);
  });
});
</script></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' } });
}
