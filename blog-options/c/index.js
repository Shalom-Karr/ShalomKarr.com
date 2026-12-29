import { $, day, esc, figures, listPage, postURL, sections, still } from '../a/core.js';
import { say, tally, xray } from './parts.js';

const parts = p => p.sections ??= sections(p);
const weight = p => parts(p).reduce((n, s) => n + s.size, 0);
const link = (p, s) => postURL(p.slug) + (s.id ? '#' + s.id : '');

// One sheet of paper per section, with a small drawing of what is on it.
function sheet(s) {
    const room = 11, total = s.size; let used = 0;
    return s.blocks.map((b, i) => {
        if (used >= room) return '';
        const n = Math.max(1, Math.min(room - used, Math.round(b.size / total * room)));
        const line = (k, c = '') => `<i class="${c}" style="width:${k === n - 1 && n > 1 ? 55 : 88 + (i * 7 + k * 5) % 12}%"></i>`;
        used += b.kind === 'pic' ? 4 : b.kind === 'code' ? n + 2 : n;
        if (b.kind === 'pic') return '<i class="in-pic"></i>';
        if (b.kind === 'code') return `<span class="in-code">${Array.from({ length: Math.min(6, Math.max(3, n)) }, (_, k) => `<i style="width:${[52, 70, 44, 80, 36, 60][k]}%"></i>`).join('')}</span>`;
        return Array.from({ length: n }, (_, k) => b.kind === 'list' ? `<i class="in-list" style="width:${64 + k * 9 % 24}%"></i>` : line(k)).join('');
    }).join('');
}
const stack = $('.stack'), slide = $('.pull input');
const open = v => { slide.value = v; stack.style.setProperty('--open', v / 100); stack.classList.toggle('shut', v < 60); };
slide.addEventListener('input', () => { cancelAnimationFrame(open.f); open(+slide.value); });
function spread() {
    cancelAnimationFrame(open.f); if (still) return open(100);
    const t0 = performance.now(), go = t => { const k = Math.min(1, Math.max(0, (t - t0 - 250) / 1100)); open(Math.round(100 * (1 - (1 - k) ** 3))); if (k < 1) open.f = requestAnimationFrame(go); };
    open(0); open.f = requestAnimationFrame(go);
}
let bench = [], on = 0;
function show(p) {
    const all = parts(p), secs = all.length > 7 ? [...all.slice(0, 6), { name: `${all.length - 6} more sections`, id: all[6].id, size: all.slice(6).reduce((n, s) => n + s.size, 0), blocks: all.slice(6).flatMap(s => s.blocks) }] : all;
    $('.on-bench').innerHTML = `On the bench: <a href="${postURL(p.slug)}">${esc(p.name)}</a>`;
    stack.style.setProperty('--n', secs.length);
    stack.innerHTML = secs.map((s, i) => `<li style="--i:${i}"><div class="sheet" data-href="${link(p, s)}" aria-hidden="true">${sheet(s)}</div><div class="tell"><a href="${link(p, s)}" title="${esc(s.name)}"><span>${esc(s.name)}</span></a></div></li>`).join('');
    spread();
}
stack.addEventListener('click', e => { const s = e.target.closest('[data-href]'); if (s) location.href = s.dataset.href; });
$('[data-next]').addEventListener('click', () => { on = (on + 1) % bench.length; show(bench[on]); });

let longest = 0;
const row = p => { const s = parts(p); return `<article class="row"><div><h3><a href="${postURL(p.slug)}" data-post>${esc(p.name)}</a></h3><p class="blurb">${esc(p.blurb)}</p><div class="meta"><span>${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span>${p.minutes} min read</span>${figures(p)}</div></div>
<details><summary>${xray(s, Math.max(12, Math.round(100 * weight(p) / longest)))}<span>${say(s).map(x => `<span>${x}</span>`).join('')}<b>Look inside</b></span></summary><ol class="parts">${s.map(x => `<li><a href="${link(p, x)}">${esc(x.name)}${xray([x], Math.max(8, Math.round(100 * x.size / Math.max(...s.map(y => y.size)))))}</a></li>`).join('')}</ol></details></article>`; };

listPage((posts, s, all) => {
    if (!longest) {
        longest = Math.max(...all.map(weight));
        // The bench starts with the newest post that has more than plain text in it.
        bench = all.filter(p => { const n = parts(p).length; return n > 4 && n < 9 && tally(p.sections).code + tally(p.sections).pic; });
        if (bench.length) show(bench[0]); else $('.bench').hidden = true;
    }
    $('[data-list]').innerHTML = posts.map(row).join('');
}, { has: (p, v) => v === 'quick' ? p.minutes <= 3 : tally(parts(p))[v] > 0 });
