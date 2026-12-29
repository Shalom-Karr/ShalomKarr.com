import { $, $$, day, esc, kept, load, plural, postURL, still, topic } from './core.js';
import { compose, paint, picture, PAL } from './scenes.js';
import { facts, lazy, lean, long, slide, tile, watch } from './film.js';

const root = document.documentElement, stage = $('[data-stage]'), deck = $('[data-deck]'), road = $('[data-road]'), wheel = $('input', road), car = $('svg', road), all = $('#all'), form = $('[data-find]'), f = form.elements, grid = $('[data-grid]');
const btnNew = $('[data-newer]'), btnOld = $('[data-older]');
let posts = [], pos = 0, goal = 0, speed = 0, pull = 0, held = null, near = -1, raf = 0, before = 0, face = 1, rest = 0;
const mounted = new Map(), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const at = new URLSearchParams(location.search);
const SIZE = [1, .78, 1.12, .88, 1.04, .72, .96], DROP = [0, .07, -.03, -.08, .05, .02, -.06];

// --- The drive: scenes stand side by side; the camera steps back to move and closes in to stop. -----
function mount(i) {
    const p = posts[i], el = document.createElement('article');
    el.className = 'scene'; el.style.cssText = paint(p.pal); el.setAttribute('aria-roledescription', 'slide'); el.setAttribute('aria-label', `${i + 1} of ${posts.length}`);
    el.innerHTML = `${picture(p)}<div class="words">${facts(p)}<h2${long(p.name)}><a href="${postURL(p.slug)}" data-post draggable="false">${esc(p.name)}</a></h2><p class="blurb">${esc(p.blurb)}</p><a class="btn" href="${postURL(p.slug)}" data-post draggable="false" aria-label="Read ${esc(p.name)}">Read it</a></div>`;
    stage.append(el); mounted.set(i, el); watch(el, false);
    return el;
}
function place() {
    const w = innerWidth, h = innerHeight, tall = h > w, base = tall ? .7 : .58, gap = w * mix(1.02, tall ? .8 : .68, pull), mid = Math.round(pos), want = pull > .02 ? 2 : 1;
    for (const [i, el] of mounted) if (Math.abs(i - mid) > want + 1) { el.remove(); mounted.delete(i); }
    for (let i = Math.max(0, mid - want); i <= Math.min(posts.length - 1, mid + want); i++) {
        const el = mounted.get(i) || mount(i), off = i - pos, far = SIZE[i % 7];
        const s = mix(1, base * mix(far, 1.06, clamp(1 - Math.abs(off), 0, 1)), pull);
        el.style.transform = `translate3d(${off * gap}px,${DROP[i % 7] * h * pull}px,0) scale(${s})`;
        el.style.zIndex = far > 1 ? 2 : 1; el.style.setProperty('--pull', pull.toFixed(3));
        slide($('.pic', el), -off * w * .07, 0);
    }
    const n = posts.length - 1 || 1, W = road.clientWidth, m = innerWidth > 860 ? 44 : 36;
    car.style.transform = `translate3d(${m + clamp(pos / n, 0, 1) * (W - m * 2)}px,0,0) scaleX(${face})`;
    if (mid !== near && posts[mid]) arrive(mid);
}
function arrive(i) {
    near = i; const p = posts[i];
    for (const [k, el] of mounted) { el.classList.toggle('now', k === i); el.inert = k !== i; }
    stage.style.backgroundColor = PAL[p.pal][7]; $('.bar').style.setProperty('--i', PAL[p.pal][4]); deck.style.setProperty('--i', PAL[p.pal][4]);
    wheel.value = i; wheel.setAttribute('aria-valuetext', `${p.name}, ${day(p.created_at)}`);
    btnNew.disabled = i === 0; btnOld.disabled = i === posts.length - 1;
    clearTimeout(arrive.t); arrive.t = setTimeout(() => { $('[data-now]').textContent = `${p.name}. ${i + 1} of ${posts.length}`; try { sessionStorage.setItem('gallery-at', p.slug); } catch { /* private window */ } }, 500);
}
function frame(now) {
    const dt = Math.min(.04, (now - before) / 1000 || .016); before = now;
    if (!held) { const k = 46; speed += ((goal - pos) * k - speed * 2 * Math.sqrt(k)) * dt; pos += speed * dt; }
    const away = Math.abs(goal - pos), out = held?.moved || away > .16 || Math.abs(speed) > 1.200 || now < rest ? 1 : 0;
    pull += (out - pull) * (1 - Math.exp(-dt * (out ? 11 : 7)));
    if (Math.abs(speed) > .15) face = speed > 0 ? 1 : -1;
    const done = !held && !out && away < .0008 && pull < .002;
    if (done) { pos = goal; pull = 0; speed = 0; }
    place();
    const el = mounted.get(near); if (el) $('.pic', el).classList.toggle('live', pull < .02 && !still);
    raf = done || document.hidden ? 0 : requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { before = performance.now(); raf = requestAnimationFrame(frame); } };
function go(i) {
    goal = clamp(Math.round(i), 0, posts.length - 1);
    if (still) { pos = goal; pull = 0; place(); return; }
    if (Math.abs(goal - pos) > 5) pos = goal - Math.sign(goal - pos) * 5; // a long jump shows only the last few scenes
    wake();
}
function controls() {
    btnNew.onclick = () => go(Math.round(goal) - 1); btnOld.onclick = () => go(Math.round(goal) + 1);
    wheel.max = posts.length - 1; wheel.oninput = () => go(+wheel.value);
    stage.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, at: pos, t: performance.now(), last: 0, moved: false }; speed = 0; });
    addEventListener('pointermove', e => {
        if (!held || e.pointerId !== held.id) return;
        const dx = e.clientX - held.x, dy = e.clientY - held.y, d = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
        if (!held.moved) { if (Math.abs(d) < 8) return; held.moved = true; held.axis = d === dx ? 'x' : 'y'; stage.classList.add('held'); stage.setPointerCapture(e.pointerId); }
        const v = held.axis === 'x' ? dx : dy, now = performance.now(), want = clamp(held.at - v / (innerWidth * (innerHeight > innerWidth ? .62 : .5)), -.35, posts.length - .65);
        if (still) { held.want = want; return; }
        speed = mix(speed, (want - pos) / Math.max(.008, (now - held.t) / 1000), .35); held.t = now; pos = want; wake();
    });
    const drop = e => {
        if (!held || e.pointerId !== held.id) return; const h = held; held = null; stage.classList.remove('held');
        if (!h.moved) return;
        const stop = c => { c.preventDefault(); c.stopPropagation(); }; stage.addEventListener('click', stop, true); setTimeout(() => stage.removeEventListener('click', stop, true), 60); // the click that ends a drag opens nothing
        if (still) return go(h.want ?? pos);
        if (performance.now() - h.t > 90) speed = 0;
        const flick = clamp(speed * .32, -4, 4), start = Math.round(h.at); let to = Math.round(pos + flick);
        if (to === start && Math.abs(pos - start) > .12) to = start + Math.sign(pos - start);
        go(to);
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    let sum = 0, tick;
    stage.addEventListener('wheel', e => {
        if (e.ctrlKey) return; e.preventDefault();
        const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 30 : 1);
        clearTimeout(tick); sum += d / 420;
        if (still) { if (Math.abs(sum) > .2) { go(goal + Math.sign(sum)); sum = 0; } tick = setTimeout(() => { sum = 0; }, 160); return; }
        goal = clamp(goal + d / 420, 0, posts.length - 1); rest = performance.now() + 170; wake();
        tick = setTimeout(() => { let to = Math.round(goal); if (Math.abs(sum) > .15 && to === Math.round(goal - sum)) to += Math.sign(sum); sum = 0; go(to); }, 150);
    }, { passive: false });
    // The whole picture opens its post, not just the words.
    stage.addEventListener('click', e => { if (!e.target.closest('a') && !e.defaultPrevented && pull < .1) $('.now h2 a', stage)?.click(); });
    addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (!all.hidden) { if (e.key === 'Escape') { e.preventDefault(); if (f.q.value && document.activeElement === f.q) { f.q.value = ''; apply(); } else close(); } return; }
        if (e.target === wheel || $('#menu').matches(':popover-open')) return;
        const k = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
        if (k) { e.preventDefault(); go(Math.round(goal) + k); } else if (e.key === 'Home') go(0); else if (e.key === 'End') go(posts.length - 1);
        else if (e.key === '/') { e.preventDefault(); open(); }
    });
    addEventListener('resize', () => { place(); wake(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    lean(stage, (x, y) => { const el = mounted.get(near); if (el && pull < .02) { slide($('.pic', el), -x * 18, -y * 9); } });
}
function signs() {
    let last = ''; $$('span', road).forEach(s => s.remove());
    posts.forEach((p, i) => { const y = p.created_at.slice(0, 4); if (y !== last) { last = y; const s = document.createElement('span'); s.textContent = y; s.style.left = clamp(4 + i / (posts.length - 1) * 92, innerWidth < 600 ? 9 : 5, 94) + '%'; road.insertBefore(s, car); } });
}

// --- All posts ------------------------------------------------------------------------
let show = () => {}, shown = [];
const NAMES = ['q', 'tag', 'date', 'sort'];
function apply() {
    const s = Object.fromEntries(NAMES.map(n => [n, f[n].value.trim()])), q = s.q.toLowerCase(), on = Boolean(q || s.tag || s.date);
    shown = posts.filter(p => (!s.tag || p.tags.includes(s.tag)) && (!s.date || p.created_at.startsWith(s.date)) && (!q || [p.title, p.name, p.excerpt, p.content_md, p.tags.map(topic).join(' ')].some(t => t && t.toLowerCase().includes(q))));
    const by = { old: () => shown.reverse(), liked: () => shown.sort((a, b) => b.likes - a.likes), read: () => shown.sort((a, b) => b.views - a.views), short: () => shown.sort((a, b) => a.minutes - b.minutes) }[s.sort]; by?.();
    const words = [s.tag && 'about ' + topic(s.tag), s.date && 'from ' + day(s.date + '-01', { month: 'long', year: 'numeric' }), q && `with “${s.q}”`].filter(Boolean).join(' ');
    $('[data-status]').textContent = on ? `${plural(shown.length, 'post')} ${words}` : `All ${posts.length} posts`;
    $('.top [data-clear]').hidden = !on; $$('.topics .tag', all).forEach(b => b.setAttribute('aria-pressed', b.dataset.tag === s.tag));
    if (!all.hidden) history.replaceState(history.state, '', '?' + new URLSearchParams([['view', 'all'], ...NAMES.filter(n => s[n]).map(n => [n, s[n]])]));
    if (shown.length) { grid.innerHTML = shown.map(tile).join(''); show = lazy(grid, posts, all); return; }
    grid.innerHTML = `<div class="note"><div class="win" style="${paint('pink')}"><div class="pic">${compose('drivein', 0, { title: 'Nothing playing' })}</div></div><div><h2>No posts match</h2><p>Try a shorter word, or pick one of these topics.</p><div class="topics">${tops.slice(0, 6).map(chip).join('')}</div><button type="button" class="btn" data-clear>Show every post</button></div></div>`; watch(grid);
}
let tops = []; const chip = t => `<button type="button" class="tag" data-tag="${esc(t)}" aria-pressed="false">${esc(topic(t))}</button>`;
// The picture on the stage becomes its small picture in the list, and back.
async function swap(change, from, to) {
    if (still || !document.startViewTransition) return change();
    // Exactly one picture may carry the name at a time: the one that is leaving, then the one that arrives.
    const only = el => { $$('.pic').forEach(p => { p.style.viewTransitionName = p === el ? 'scene' : 'none'; }); $$('.scene .words').forEach(w => { w.style.viewTransitionName = all.hidden ? '' : 'none'; }); };
    only(from());
    const t = document.startViewTransition(() => { change(); only(to()); });
    try { await t.finished; } catch { /* skipped */ }
    $$('.scene .pic').forEach(p => { p.style.viewTransitionName = all.hidden ? '' : 'none'; }); $$('.win .pic').forEach(p => { p.style.viewTransitionName = ''; });
}
const small = () => { const w = $(`.win[data-slug="${CSS.escape(posts[near].slug)}"]`, grid); if (w) show(w); return $('.pic', w || document.createElement('i')); }, big = () => $('.now .pic', stage);
const reveal = () => { all.hidden = false; stage.inert = deck.inert = $('.bar').inert = true; apply(); $(`.win[data-slug="${CSS.escape(posts[near].slug)}"]`, grid)?.scrollIntoView({ block: 'center' }); if (near < 5) all.scrollTop = 0; };
const cover = () => { all.hidden = true; stage.inert = deck.inert = $('.bar').inert = false; };
function open(push = true) { if (!all.hidden) return; if (push) history.pushState({ list: 1 }, '', '?view=all'); swap(reveal, big, small); if (matchMedia('(pointer:fine)').matches) f.q.focus({ preventScroll: true }); }
function close() { if (history.state?.list) return history.back(); history.replaceState(null, '', location.pathname); shut(); }
function shut() { if (all.hidden) return; swap(cover, small, big); $('.deck [data-open]').focus({ preventScroll: true }); }
function list() {
    const n = {}, months = {}; posts.forEach(p => { p.tags.forEach(t => { n[t] = (n[t] || 0) + 1; }); const m = p.created_at.slice(0, 7); months[m] = (months[m] || 0) + 1; });
    tops = Object.keys(n).sort((a, b) => n[b] - n[a] || topic(a).localeCompare(topic(b)));
    f.tag.insertAdjacentHTML('beforeend', tops.map(t => `<option value="${esc(t)}">${esc(topic(t))} (${n[t]})</option>`).join(''));
    f.date.insertAdjacentHTML('beforeend', Object.keys(months).sort().reverse().map(m => `<option value="${m}">${day(m + '-01', { month: 'long', year: 'numeric' })} (${months[m]})</option>`).join(''));
    $('[data-topics]').innerHTML = tops.slice(0, 12).map(chip).join('');
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', () => { apply(); all.scrollTop = 0; });
    document.addEventListener('click', e => {
        const t = e.target.closest('button[data-tag]'), c = e.target.closest('[data-clear]');
        if (e.target.closest('[data-open]')) { e.preventDefault(); open(); } else if (e.target.closest('[data-close]')) close();
        else if (t || c) { const v = t && f.tag.value !== t.dataset.tag ? t.dataset.tag : ''; NAMES.forEach(k => { if (k !== 'sort') f[k].value = ''; }); f.tag.value = v; apply(); all.scrollTop = 0; if (c) f.q.focus({ preventScroll: true }); }
    });
    addEventListener('popstate', () => { new URLSearchParams(location.search).get('view') === 'all' ? open(false) : shut(); });
    NAMES.forEach(k => { const v = at.get(k); if (v) f[k].value = k === 'tag' ? v.toLowerCase() : v; if (f[k].selectedIndex === -1) f[k].selectedIndex = 0; });
}

// --- Start ------------------------------------------------------------------------------
function begin(l, first) {
    const here = posts[near]?.slug; posts = l;
    if (first) { let s = at.get('at'); try { s ||= performance.getEntriesByType('navigation')[0]?.type !== 'navigate' && sessionStorage.getItem('gallery-at'); } catch { /* private window */ } pos = goal = Math.max(0, l.findIndex(p => p.slug === s)); }
    else if (here) pos = goal = Math.max(0, l.findIndex(p => p.slug === here));
    $('[data-count]').textContent = `All ${l.length} posts`; signs(); place();
}
const old = kept();
if (old) { begin(old, true); controls(); wake(); }
else { stage.style.cssText = paint('sky'); deck.inert = true; stage.innerHTML = `<div class="scene now"><div class="pic">${compose('drivein', 0, { title: 'Coming right up' })}</div></div>`; watch(stage); }
load().then(l => {
    if (!l.length) throw new Error('No posts came back');
    const same = old && old.length === l.length && old.every((p, i) => p.slug === l[i].slug && p.kind === l[i].kind && p.name === l[i].name);
    if (same) posts = l;
    else { stage.textContent = ''; stage.style.cssText = ''; mounted.clear(); near = -1; begin(l, !old); deck.inert = false; if (!old) controls(); wake(); }
    list();
    if (at.get('view') === 'all' || NAMES.some(n => at.get(n))) { reveal(); } else apply();
}).catch(err => {
    console.warn(err); if (old) { list(); return; }
    stage.style.cssText = paint('lilac') + ';touch-action:auto;cursor:auto;user-select:text'; stage.innerHTML = `<div class="scene now" role="alert"><div class="pic">${compose('unplug', 'off')}</div><div class="words"><h2>The posts didn’t load</h2><p class="blurb" style="display:block">Something came unplugged. Check your connection, then try again.</p><button class="btn" type="button" onclick="location.reload()">Try again</button></div></div>`; watch(stage); deck.hidden = true;
});
