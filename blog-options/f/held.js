// Puts the object the visitor just picked up on the desk before the first paint, so it can travel here from the table.
import { MATS, thing } from './objects.js';
export function lay(p) {
    const t = thing(p), m = MATS[t.mat];
    document.body.style.setProperty('--m', m.c); document.body.style.setProperty('--i', m.ink);
    document.querySelectorAll('[data-held],[data-dock] .ob').forEach(el => { if (el.dataset.slug !== p.slug) { el.dataset.slug = p.slug; el.dataset.step = 0; el.innerHTML = t.svg(); } });
    return t;
}
try { const p = JSON.parse(sessionStorage.held || 'null'); if (p && p.slug === new URLSearchParams(location.search).get('slug')) lay(p); } catch { /* private window */ }
