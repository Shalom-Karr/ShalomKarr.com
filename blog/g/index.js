import { $, $$, esc, day, loadList, pick, tally, postURL, still, topic, plural, track } from '../shared/core.js';
import { collections, collectionOf, cover, paint, paintSet, castOf, obj, tagLink } from './cover.js';
import { dressPage, meta, rows, refresh, oops, nap } from './kit.js';
import { game } from './game.js';

const AIMS = [['', 'Just looking', 'cursor'], ['bots', 'Build a chat bot', 'robot'], ['online', 'Put a site online', 'rocket'], ['ai', 'Use AI at work', 'sparkle'], ['safe', 'Stay safe', 'lock'], ['built', 'See my work', 'browser']];
let all, by = {}, aim = '', tab = 'bots';
const form = $('[data-filters]'), f = form.elements, box = $('[data-list]'), status = $('[data-status]');

const level = p => { const t = `${p.title} ${p.tags.join(' ')}`.toLowerCase(), hit = r => r.test(t) ? 1 : 0; return hit(/beginner|first|introduc|what is|step.by.step/) * -4 - hit(/tutorial|how to|guide|free/) * 1.500 + hit(/architecture|engineering|engine\b/) * 2.500 + hit(/audit|reverse|decompil|anatomy|web-workers|minimax|algorithms/) * 3 + ((p.content_md || '').match(/```/g) || []).length / 5 + Math.min(2, p.minutes / 6); };
// Four posts, from the easiest to the deepest, spread evenly between them.
function trail(k) { const l = [...by[k]].sort((a, b) => level(a) - level(b)); if (l.length < 5) return l; return [0, 1, 2, 3].map(i => l[Math.round(i * (l.length - 1) / 3)]); }

function swap(change) { if (still || !document.startViewTransition) return change(); document.startViewTransition(change); }
function feature(p) {
    const a = $('[data-feat]'); a.href = postURL(p.slug); a.dataset.post = p.id; a.style.cssText = paint(p) + ';view-transition-name:feat';
    a.innerHTML = `${cover(p, { size: 'l', eager: true })}<div class="t">${meta(p)}<strong>${esc(p.name)}</strong></div>`;
}
function lucky(skip) {
    const pool = (aim ? by[aim] : all).filter(p => p !== skip && p.href !== $('[data-feat]').getAttribute('href')), p = pool[Math.random() * pool.length | 0], a = $('[data-lucky]');
    a.href = postURL(p.slug); a.style.cssText = paint(p); a.innerHTML = `${cover(p, { few: 1 })}<strong>${esc(p.name)}</strong>`;
    $('.lucky').classList.remove('roll'); void a.offsetWidth; $('.lucky').classList.add('roll'); lucky.last = p;
}
const STEPS = ['Start here', 'Then', 'Next', 'Go deep'];
function path(k) {
    tab = k; const c = collections[k], l = trail(k);
    $$('[data-tabs] button').forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const box = $('[data-path]'); box.style.cssText = paintSet(k); box.setAttribute('aria-labelledby', 'tab-' + k);
    box.innerHTML = `<div class="pathtop"><div><h3>${c.name}</h3><p>${c.line}</p></div><button type="button" class="pill" data-see="${k}">See all ${by[k].length}</button></div>
<div class="steps"><svg class="way" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 62C100 62 100 48 150 48S200 36 250 36 300 20 350 20" vector-effect="non-scaling-stroke"/></svg>${l.map((p, i) => `<a data-live style="--i:${i}" href="${postURL(p.slug)}">${cover(p, { few: 2 })}<b>${i === l.length - 1 && i ? STEPS[3] : STEPS[i]}${p.minutes ? `, ${p.minutes} min` : ''}</b><strong>${esc(p.name)}</strong></a>`).join('')}</div>`;
}
function choose(k) {
    aim = k; const p = k ? trail(k)[0] : all[0];
    swap(() => {
        $$('[data-ask] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
        feature(p); lucky(); if (k) path(k); apply();
    });
}

function build(posts) {
    all = posts; Object.keys(collections).forEach(k => { by[k] = all.filter(p => collectionOf(p) === k); });
    $('[data-total]').textContent = plural(all.length, 'post');
    $('[data-ask]').innerHTML = AIMS.map(([k, t, o]) => `<button type="button" data-k="${k}" aria-pressed="${!k}" style="${k ? paintSet(k) : ''}">${obj(o)}${t}</button>`).join('');
    $('[data-ask]').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); });
    const tabs = $('[data-tabs]'), keys = Object.keys(collections).filter(k => by[k].length);
    tabs.innerHTML = keys.map(k => `<button type="button" role="tab" id="tab-${k}" data-k="${k}" style="${paintSet(k)}">${obj(collections[k].art, 's', 'loading="lazy"')}<span>${collections[k].name}</span></button>`).join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) path(b.dataset.k); });
    tabs.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = keys[(keys.indexOf(tab) + d + keys.length) % keys.length]; path(k); $('#tab-' + k).focus(); });
    $('[data-path]').addEventListener('click', e => { const b = e.target.closest('[data-see]'); if (!b) return; form.reset(); f.set.value = b.dataset.see; apply(); $('#all').scrollIntoView(); });
    $('[data-roll]').addEventListener('click', () => lucky(lucky.last));
    feature(all[0]); lucky(); path('bots');
    const q = $('[data-quick]'), i = q.elements.quick, b = $('button', q);
    const found = () => pick(all, { q: i.value }).length;
    i.addEventListener('input', () => { b.textContent = i.value.trim() ? `Show ${found()}` : 'Search'; });
    q.addEventListener('submit', e => { e.preventDefault(); form.reset(); f.q.value = i.value; apply(); $('#all').scrollIntoView(); f.q.focus({ preventScroll: true }); });
}

// What he shipped last, from GitHub’s public list. If GitHub doesn’t answer, the tile simply links to his profile.
async function shipped() {
    const a = $('[data-ship]'), put = (name, text, o) => { a.innerHTML = `<div class="cover disc" aria-hidden="true"><i class="shape"></i><span class="ob" data-o="${o}" style="--x:0;--y:0;--s:1.250;--r:4deg">${obj(o)}</span></div><span class="t"><small>Last shipped on GitHub</small><strong>${esc(name)}</strong><span>${esc(text)}</span></span>`; };
    try {
        const r = await fetch('https://api.github.com/users/Shalom-Karr/repos?sort=pushed&per_page=5', { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0;
        const x = (await r.json()).find(i => !i.fork && !i.archived && i.name !== i.owner.login), mins = (Date.now() - new Date(x.pushed_at)) / 6e4;
        const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(...(mins < 90 ? [-Math.max(1, Math.round(mins)), 'minute'] : mins < 2160 ? [-Math.round(mins / 60), 'hour'] : [-Math.round(mins / 1440), 'day']));
        a.href = 'https://github.com/Shalom-Karr/' + encodeURIComponent(x.name);
        const fake = { title: x.name, slug: x.name.toLowerCase(), tags: [], excerpt: x.description || '' };
        put(x.name.replace(/[-_]/g, ' '), `Updated ${ago}${x.description ? '. ' + x.description : ''}`, castOf(fake)[0]);
    } catch { put('Open-source tools', 'See the code behind the posts', 'branch'); }
}

// --- Search, filters and order. They live in the address, so a filtered list can be shared. ---
const FIELDS = ['q', 'tag', 'date', 'sort', 'set'], toList = location.hash === '#all', month = m => day(m + '-01', { month: 'long', year: 'numeric' });
let laid = '', at = -1;
function apply() {
    const s = Object.fromEntries(FIELDS.map(n => [n, f[n].value.trim()])), on = Boolean(s.q || s.tag || s.date || s.set || s.sort !== 'recent');
    let list = pick(all, s).filter(p => !s.set || collectionOf(p) === s.set);
    const keep = new URLSearchParams(FIELDS.map(n => [n, s[n]]).filter(([n, v]) => v && !(n === 'sort' && v === 'recent'))), look = new URLSearchParams(location.search).get('look'); if (look) keep.set('look', look);
    history.replaceState(null, '', location.pathname + (String(keep) ? '?' + keep : ''));
    const about = [s.set && 'in ' + collections[s.set].name, s.tag && 'about ' + topic(s.tag), s.date && 'from ' + month(s.date), s.q && `with “${s.q}”`].filter(Boolean).join(' ');
    let said = plural(list.length, 'post') + (about ? ' ' + about : '');
    if (aim && !on) { list = [...list].sort((a, b) => (collectionOf(b) === aim) - (collectionOf(a) === aim)); said += `, ${collections[aim].name.replace(/^(?!AI)./, c => c.toLowerCase())} first`; }
    if (status.textContent !== said) status.textContent = said;
    $$('[data-clear]', form).forEach(b => { b.hidden = !on; }); at = -1;
    const now = list.map(p => p.id).join(); if (now === laid && now) return; laid = now;
    box.innerHTML = list.length ? rows(list) : `<div class="note"><h3>No posts match</h3><p>Try a shorter word, or pick one of these topics.</p><p class="tags">${tally(all).tags.slice(0, 6).map(t => tagLink(t[0])).join('')}</p><p><button type="button" class="btn" data-clear>Show every post</button></p></div>`;
}
form.addEventListener('submit', e => e.preventDefault()); form.addEventListener('input', () => { if (all) apply(); });
document.addEventListener('click', e => {
    const t = e.target.closest('[data-tag]'), c = e.target.closest('[data-clear]');
    if (!all || e.ctrlKey || e.metaKey || !(t || c)) return;
    e.preventDefault(); form.reset(); if (t) f.tag.value = t.dataset.tag; apply(); if (c) f.q.focus({ preventScroll: true });
    if (t || form.getBoundingClientRect().top < 0) form.scrollIntoView();
});
const step = d => { const l = $$('.card', box); if (!l.length) return; const now = l.indexOf(document.activeElement); at = Math.min(l.length - 1, Math.max(0, (now < 0 ? at : now) + d)); l[at].focus({ preventScroll: true }); l[at].scrollIntoView({ block: 'center' }); };

dressPage([['/', 'Search'], ['j', 'Next post'], ['k', 'Previous post'], ['Enter', 'Open the post']], { '/': () => { f.q.focus({ preventScroll: true }); f.q.scrollIntoView({ block: 'center' }); }, j: () => step(1), k: () => step(-1) });
f.set.insertAdjacentHTML('beforeend', Object.entries(collections).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join(''));
$('[data-game-link]').href = postURL('building-classic-games-vanilla-js'); game($('[data-game]')); shipped(); nap($$('.feat')); track();
try {
    await loadList(posts => {
        const { tags, months } = tally(posts), url = new URLSearchParams(location.search);
        f.tag.insertAdjacentHTML('beforeend', tags.map(([t, n]) => `<option value="${esc(t)}">${esc(topic(t))} (${n})</option>`).join(''));
        f.date.insertAdjacentHTML('beforeend', months.map(([m, n]) => `<option value="${m}">${month(m)} (${n})</option>`).join(''));
        FIELDS.forEach(n => { const v = url.get(n); if (v) f[n].value = n === 'tag' ? v.toLowerCase() : v; if (f[n].selectedIndex === -1) f[n].selectedIndex = 0; });
        build(posts); if (f.set.value) path(f.set.value); apply();
        if (toList) requestAnimationFrame(() => $('#all').scrollIntoView({ behavior: 'instant' }));
    }, what => { refresh(all); if (what === 'text') path(tab); if (f.q.value || f.sort.value !== 'recent') apply(); });
} catch (e) { console.warn(e); document.documentElement.classList.add('failed'); form.hidden = true; status.textContent = ''; box.innerHTML = oops('The posts didn’t load'); }
