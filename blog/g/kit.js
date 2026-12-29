// Pieces every Colorful page uses: menu, footer shelf, post cards, the shortcuts window.
import { $, $$, esc, day, plural, postURL, theme, onKeys, still } from '../shared/core.js';
import { collections, collectionOf, cover, paint, obj, liveCovers } from './cover.js';

const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, EYE = icon('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'), HEART = icon('<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20z"/>');
export const minutes = p => p.minutes ? `${p.minutes} min read` : '';
export const seen = p => p.views || p.likes ? `<span aria-label="${plural(p.views, 'view')}">${EYE}${p.views.toLocaleString('en-US')}</span><span aria-label="${plural(p.likes, 'like')}">${HEART}${p.likes}</span>` : '';
export const meta = p => `<p class="meta"><span>${collections[collectionOf(p)].name}</span><time datetime="${esc(p.created_at)}">${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}</time><span data-min>${minutes(p)}</span><span class="seen" data-seen>${seen(p)}</span></p>`;
export const card = (p, w = 4, lead = false) => `<a class="card w${w}${lead ? ' lead' : ''}" data-post="${esc(p.id)}" data-live style="${paint(p)};--w:${w}" href="${postURL(p.slug)}">${cover(p)}<div class="t"><strong>${esc(p.name)}</strong><p class="x">${esc(p.blurb)}</p>${meta(p)}</div></a>`;
// Reading times, first lines, views and likes arrive after the titles; put them in without drawing the cards again.
export const refresh = all => { const by = Object.fromEntries(all.map(p => [p.id, p])); $$('[data-post]').forEach(c => { const p = by[c.dataset.post]; if (!p) return; $('[data-min]', c).textContent = minutes(p); $('[data-seen]', c).innerHTML = seen(p); const x = $('.x', c); if (x) x.textContent = p.blurb; }); };
// Rows of different shapes; the last row always fills the width.
export function rows(list) {
    const shapes = [[7, 5], [4, 4, 4], [5, 7], [3, 3, 3, 3], [4, 8], [4, 4, 4]]; let i = 0, r = 0, html = '';
    while (i < list.length) {
        const left = list.length - i; let s = shapes[r++ % shapes.length];
        if (left < s.length || left === 1) s = { 1: [12], 2: [7, 5], 3: [4, 4, 4] }[left]; else if (left - s.length === 1 && s.length > 2) s = s.length === 4 ? [4, 4, 4] : [7, 5];
        s.forEach(w => { html += card(list[i++], w, i % 6 === 1); });
    }
    return html;
}
export const oops = (what, more = '') => `<div class="note" role="alert"><h2>${what}</h2><p>Check your connection, then try again.</p><p><button type="button" class="btn" onclick="location.reload()">Try again</button>${more}</p></div>`;

// Things on the footer shelf stand on a line, so each is moved down by the empty space under it.
const SHELF = { shul: 13, robot: 9, books: 16, washer: 9, chess: 9, car: 18, clock: 9, house: 13, blocks: 11, db: 11, cloche: 17, bulb: 10 };
const EVERYWHERE = [['g h', 'Go to the home page'], ['g a', 'Go to About'], ['g c', 'Go to Contact'], ['g g', 'Back to the top'], ['?', 'Show this list']];
export function dressPage(rowsOfKeys = [], keys = {}) {
    theme();
    const nav = $('.nav'), menu = $('.menu'), shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
    document.addEventListener('click', e => { if (!e.target.closest('.nav,.menu')) shut(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { e.preventDefault(); shut(); menu.focus(); } });
    $('[data-shelf]').innerHTML = Object.entries(SHELF).map(([o, d]) => `<span class="peg" data-live><span class="ob" data-o="${o}" style="--drop:${d}">${obj(o, 's', 'loading="lazy"')}</span></span>`).join('');
    liveCovers();

    const d = document.createElement('dialog'); d.className = 'keys'; d.setAttribute('aria-labelledby', 'keys-h');
    d.innerHTML = `<h2 id="keys-h">Keyboard shortcuts</h2><dl>${[...rowsOfKeys, ...EVERYWHERE].map(([k, w]) => `<div><dt>${w}</dt><dd>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</dd></div>`).join('')}</dl><form method="dialog"><button class="btn">Close</button></form>`;
    document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); });
    $$('[data-keys]').forEach(b => b.addEventListener('click', () => d.showModal()));
    onKeys({ ...keys, '?': () => d.showModal() });
}
// Covers that float stop while they are off screen.
export const nap = els => { const eye = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('asleep', !e.isIntersecting))); els.forEach(e => eye.observe(e)); };
export { still };
