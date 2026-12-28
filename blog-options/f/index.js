import { $, $$, cut, day, esc, held, listPage, plural, postURL, still, tagLink, topic } from './core.js';
import { MATS, props, thing } from './objects.js';

const stage = $('[data-stage]'), world = $('[data-world]'), list = $('[data-list]'), hello = $('[data-hello]'), mats = $('[data-mats]'), map = $('[data-map]'), frame = $('[data-frame]'), tidy = $('[data-tidy]'), form = $('[data-filters]'), cabinet = $('#cabinet');
const phone = matchMedia('(max-width:760px)');
const CELL = 246, ROW = 354, PAD = 28, GAP = 26, TITLE = 64, HELLO = 196;
const h1 = $('[data-cut]'); h1.setAttribute('aria-label', h1.textContent); h1.innerHTML = `<span aria-hidden="true">${cut(h1.textContent)}</span>`;

const made = new Map(), num = (s, n, k) => ([...s].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, k) % (2 * n + 1)) - n;
let all = [], now = [], state = {}, neat = false, mode = '', top = 1;

// Long titles are cut at the colon on the front of the tag; the back and the link keep the whole title.
const short = s => { const [a, b] = s.split(/:\s/, 2); return s.length > 54 && b && a.split(' ').length > 2 ? a : s; };
const put = (el, x, y, r) => { el.at = { x, y, r }; el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px'); if (r !== undefined) el.style.setProperty('--r', r + 'deg'); };

function make(p, i) {
    const li = document.createElement('li'), title = short(p.name); li.className = 'it grab'; li.post = p;
    li.style.setProperty('--tr', num(p.slug, 3, 5) + 'deg');
    li.innerHTML = held(p) + `<svg class="string" viewBox="0 0 40 60" aria-hidden="true"><path d="M20 52C4 40 34 26 18 4"/></svg><div class="tag"><div class="fr"><h2><a href="${postURL(p.slug)}" data-post${title === p.name ? '' : ` aria-label="${esc(p.name)}"`}>${esc(title)}</a></h2><p><span>${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}</span> · <span>${p.minutes} min</span></p></div><div class="bk"><p>${esc(p.blurb)}</p><div class="topics">${p.tags.slice(0, 2).map(tagLink).join('')}</div></div><button type="button" class="turn" aria-expanded="false" aria-label="Turn over the tag: ${esc(title)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12a7.500 7.500 0 0 1 13-5l2 2M19.500 4.500V9H15M19.500 12a7.500 7.500 0 0 1-13 5l-2-2M4.500 19.500V15H9"/></svg></button></div>${i ? '' : '<span class="new" aria-hidden="true">New!</span>'}`;
    return li;
}

// Newest first, but two of the same object never lie side by side if it can be helped.
function mixed(l) {
    const left = [...l], out = [];
    while (left.length) { const near = out.slice(-2).map(p => thing(p).family), i = left.findIndex(p => !near.includes(thing(p).family)); out.push(...left.splice(Math.max(0, i), 1)); }
    return out;
}
// --- The free table: mats in three columns, the widest in the middle under the title ---
function table() {
    const by = {}; all.forEach(p => (by[thing(p).mat] ||= []).push(p)); for (const z in by) by[z] = mixed(by[z]);
    const order = Object.keys(by).sort((a, b) => by[b].length - by[a].length), first = thing(all[0]).mat;
    const cols = [{ n: 3, z: [], rows: 0 }, { n: 4, z: [first], rows: 1 + Math.ceil(by[first].length / 4) }, { n: 3, z: [], rows: 0 }];
    order.filter(z => z !== first).forEach((z, i) => { const c = !i ? cols[1] : cols[0].rows <= cols[2].rows ? cols[0] : cols[2]; c.z.push(z); c.rows += Math.ceil(by[z].length / c.n) + .25; });
    const need = (c, k) => (k === 1 ? HELLO : 0) + c.z.reduce((n, z) => n + TITLE + PAD + GAP + Math.ceil(by[z].length / c.n) * ROW, 0);
    const H = Math.max(...cols.map(need)); let x = GAP, html = '', mini = '';
    const W = cols.reduce((n, c) => n + c.n * CELL + 2 * PAD + GAP, GAP);
    cols.forEach((c, k) => {
        const w = c.n * CELL + 2 * PAD, spare = (H - need(c, k)) / c.z.reduce((n, z) => n + Math.ceil(by[z].length / c.n), 0);
        let y = GAP + 8 - (k === 1 ? 12 : 0);
        if (k === 1) { hello.style.left = x + 'px'; hello.style.width = w + 'px'; y += HELLO; }
        c.z.forEach(z => {
            const rows = Math.ceil(by[z].length / c.n), rh = ROW + spare, h = TITLE + PAD + rows * rh, m = MATS[z];
            html += `<section class="mat" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--m:${m.c};--i:${m.ink}"><button type="button" data-zone="${z}" aria-label="Lay out ${esc(m.name)}, ${plural(by[z].length, 'post')}"><b>${esc(m.name)}</b><span>${by[z].length}</span></button></section>`;
            mini += `<i style="left:${x / W * 100}%;top:${y / (H + GAP) * 100}%;width:${w / W * 100}%;height:${h / (H + GAP) * 100}%;background:${m.c}"></i>`;
            by[z].forEach((p, i) => {
                const r = i / c.n | 0, inRow = Math.min(c.n, by[z].length - r * c.n), s = p.slug, free = (c.n - inRow) * CELL / 2;
                put(made.get(s), Math.round(x + PAD + free + (i % c.n) * CELL + (CELL - 212) / 2 + num(s, 10, 3)), Math.round(y + TITLE + 10 + r * rh + spare * .3 + (i % 2 ? 10 : -6) + num(s, 7, 9)), num(s, 9, 1));
            });
            y += h + GAP;
        });
        x += w + GAP;
    });
    world.style.width = W + 'px'; world.style.height = H + GAP * 2 + 8 + 'px';
    if (mats.innerHTML !== html) mats.innerHTML = html;
    map.style.setProperty('--ratio', W / H); $$('i', map).forEach(e => e.remove()); map.insertAdjacentHTML('afterbegin', mini);
    loose(W, H);
}
// --- Neat rows, as wide as the window ---
function rows(l) {
    const w = stage.clientWidth, n = Math.max(3, Math.min(7, (w - 40) / CELL | 0)), left = (w - n * CELL) / 2;
    hello.style.left = left + 17 + 'px'; hello.style.width = n * CELL - 34 + 'px';
    const y = hello.offsetHeight + 66;
    l.forEach((p, i) => put(made.get(p.slug), Math.round(left + (i % n) * CELL + (CELL - 212) / 2), y + (i / n | 0) * (ROW + 18), num(p.slug, 3, 1)));
    world.style.width = '100%'; world.style.height = Math.max(560, y + Math.ceil(l.length / n) * (ROW + 18) + 110) + 'px';
}
function loose(W, H) {
    const box = $('[data-loose]'); if (box.children.length) return;
    const x = parseFloat(hello.style.left), w = parseFloat(hello.style.width);
    [['mug', x + w - 118, 138, 0], ['screws', x + w - 262, 130, 20], ['pencil', x - 122, H * .36, 28], ['tape', x + w - 60, H * .47, 0], ['ruler', x - 180, H * .66, -58], ['driver', x + w - 90, H * .75, 40]].forEach(([k, px, py, r]) => {
        const d = document.createElement('div'); d.className = 'prop grab ' + k; d.innerHTML = `<div class="ob">${props[k]()}</div>`; put(d, Math.round(px), Math.round(py), r); box.append(d);
    });
}

function show(l, s) {
    now = l; state = s;
    const was = mode; mode = phone.matches ? 'shelf' : s.on || neat || !l.length ? 'rows' : 'table';
    if (was === 'table' && mode !== 'table') start = stage.scrollLeft;
    document.body.dataset.mode = mode;
    const few = mode === 'shelf' && !s.on, seen = few ? l.slice(0, 8) : l, keep = new Set(seen.map(p => p.slug));
    made.forEach((li, slug) => { li.classList.toggle('away', !keep.has(slug)); li.style.zIndex = ''; });
    if (mode === 'table') table();
    else {
        if (mode === 'rows') rows(seen); else { world.style.cssText = ''; hello.style.cssText = ''; }
        // Reading order follows what is shown.
        let prev = null; seen.forEach(p => { const li = made.get(p.slug); if ((prev ? prev.nextElementSibling : list.firstElementChild) !== li) prev ? prev.after(li) : list.prepend(li); prev = li; });
    }
    if (mode !== 'table') stage.scrollLeft = 0;
    if (few) $('[data-status]').textContent = 'The newest 8 of ' + all.length;
    if (was !== mode && mode === 'table') stage.scrollLeft = start ?? Math.min((world.offsetWidth - stage.clientWidth) / 2, parseFloat(hello.style.left) - 8);
    tidy.hidden = s.on; tidy.setAttribute('aria-pressed', neat); $('span', tidy).textContent = neat ? 'Mess it up' : 'Tidy up';
    $$('[data-zone]').forEach(b => b.toggleAttribute('data-out', b.dataset.zone === (s.zone || (few ? 'new' : ''))));
    $$('.small [data-tag]').forEach(b => b.toggleAttribute('data-out', b.dataset.tag === s.tag));
    look();
}
let start = null;
try { if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') start = +sessionStorage.bench || null; } catch { /* private window */ }
addEventListener('pagehide', () => { try { if (mode === 'table') sessionStorage.bench = stage.scrollLeft; } catch { /* private window */ } });

listPage(show, {
    start(posts, { counts, topics }) {
        all = posts;
        posts.forEach((p, i) => { const li = make(p, i); made.set(p.slug, li); list.append(li); });
        const n = {}; posts.forEach(p => { const m = thing(p).mat; n[m] = (n[m] || 0) + 1; });
        const front = (z, name, c, ink, k) => `<button type="button" class="front" data-zone="${z}" style="--m:${c};--i:${ink}"><b>${esc(name)}</b><span>${k}</span></button>`;
        const zones = Object.keys(MATS).filter(z => n[z]).map(z => front(z, MATS[z].name, MATS[z].c, MATS[z].ink, n[z])).join('');
        $('[data-big]').innerHTML = zones + front('all', 'All posts', '#16233b', '#fff', posts.length);
        $('[data-fronts]').innerHTML = `<button type="button" class="front" data-clear style="--m:#fff;--i:#16233b" data-zone-new><b>Newest</b><span>8</span></button>` + zones + front('all', 'All posts', '#16233b', '#fff', posts.length);
        $('[data-small]').innerHTML = topics.slice(0, 20).map(t => `<button type="button" class="bin" data-tag="${esc(t)}"><b>${esc(topic(t))}</b><span>${counts[t]}</span></button>`).join('');
        form.elements.q.placeholder = `Search ${posts.length} posts`;
    },
    after(t) {
        cabinet.hidePopover?.();
        const y = t && phone.matches ? list.getBoundingClientRect().top + scrollY - 90 : 0;
        scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
    },
});
form.addEventListener('input', e => { if (e.target.name === 'q' && scrollY > 300) scrollTo({ top: 0 }); });
tidy.addEventListener('click', () => { neat = !neat; show(now, state); scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
let wide = innerWidth;
addEventListener('resize', () => { if (all.length && innerWidth !== wide) { wide = innerWidth; show(now, state); } });
document.fonts?.ready.then(() => { if (mode === 'rows') rows(now); });

// --- Opening: the object travels to the reading desk ---
list.addEventListener('click', e => {
    const li = e.target.closest('.it'), turn = e.target.closest('.turn');
    if (turn) { const on = li.classList.toggle('over'); turn.setAttribute('aria-expanded', on); return; }
    if (li && e.target.closest('[data-post]')) { $('.ob', li).style.viewTransitionName = 'held'; try { sessionStorage.held = JSON.stringify({ slug: li.post.slug, title: li.post.title, tags: li.post.tags }); } catch { /* private window */ } }
});
addEventListener('pageshow', () => $$('.ob').forEach(o => { o.style.viewTransitionName = ''; }));
list.addEventListener('dragstart', e => e.preventDefault());

// --- Hands: drag the table, pick things up, turn them ---
let hand = null, moved = false, glide = 0;
world.addEventListener('pointerdown', e => {
    moved = false; cancelAnimationFrame(glide);
    if (e.pointerType === 'touch' || e.button || e.target.closest('button,.bk a') || mode === 'shelf') return;
    const el = e.target.closest('.grab');
    if (!el && mode !== 'table') return;
    const box = el?.getBoundingClientRect();
    hand = { el, x: e.clientX, y: e.clientY, vx: 0, gx: box ? e.clientX - box.left - box.width / 2 : 0, gy: box ? e.clientY - box.top - box.width / 2 : 0 };
});
addEventListener('pointermove', e => {
    if (!hand) return;
    const dx = e.clientX - hand.x, dy = e.clientY - hand.y;
    if (!moved) { if (Math.hypot(dx, dy) < 6) return; moved = true; getSelection()?.removeAllRanges(); document.body.classList.add(hand.el ? 'holding' : 'panning'); if (hand.el) { hand.el.classList.add('held'); hand.el.style.zIndex = ++top; } }
    hand.x = e.clientX; hand.y = e.clientY;
    if (hand.el) { const a = hand.el.at; put(hand.el, a.x + dx, a.y + dy, a.r + (hand.gx * dy - hand.gy * dx) / 130); }
    else { stage.scrollLeft -= dx; scrollBy(0, -dy); hand.vx = hand.vx * .6 + dx * .4; }
});
addEventListener('pointerup', () => {
    if (!hand) return;
    hand.el?.classList.remove('held'); document.body.classList.remove('holding', 'panning');
    let v = !hand.el && moved && !still ? hand.vx : 0; hand = null;
    const roll = () => { if (Math.abs(v) < .4) return; stage.scrollLeft -= v; v *= .93; glide = requestAnimationFrame(roll); }; roll();
});
addEventListener('pointercancel', () => { hand?.el?.classList.remove('held'); document.body.classList.remove('holding', 'panning'); hand = null; });
world.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
if (!still && matchMedia('(hover:hover)').matches) list.addEventListener('pointermove', e => {
    const li = e.target.closest('.it'); if (!li || hand) return;
    const b = li.getBoundingClientRect();
    li.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 34 + 'deg'); li.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 28 + 'deg');
});
addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,select')) return;
    const li = document.activeElement?.closest?.('.it');
    if (e.key === 'r' && li) put(li, li.at?.x || 0, li.at?.y || 0, (li.at?.r || 0) + 45);
    if (e.key === 'f' && li) $('.turn', li).click();
    if (mode === 'table' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); stage.scrollBy({ left: e.key === 'ArrowLeft' ? -240 : 240, behavior: still ? 'auto' : 'smooth' }); }
});

// --- The little plan of the table ---
function look() {
    if (mode !== 'table') return;
    const h = stage.offsetHeight, y = Math.max(0, scrollY - stage.offsetTop);
    frame.style.cssText = `left:${stage.scrollLeft / world.offsetWidth * 100}%;top:${Math.min(1, y / h) * 100}%;width:${Math.min(1, stage.clientWidth / world.offsetWidth) * 100}%;height:${Math.min(1 - Math.min(1, y / h), innerHeight / h) * 100}%`;
}
stage.addEventListener('scroll', look, { passive: true }); addEventListener('scroll', look, { passive: true });
const jump = e => { const b = map.getBoundingClientRect(); stage.scrollLeft = (e.clientX - b.left) / b.width * world.offsetWidth - stage.clientWidth / 2; scrollTo(0, (e.clientY - b.top) / b.height * stage.offsetHeight + stage.offsetTop - innerHeight / 2); };
map.addEventListener('pointerdown', e => { map.setPointerCapture(e.pointerId); jump(e); });
map.addEventListener('pointermove', e => { if (e.buttons) jump(e); });
