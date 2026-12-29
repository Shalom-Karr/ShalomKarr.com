// Pieces used on every page: menu, footer shelf, post cards, sleeping animations.
import { $, $$, esc, day, postURL, shortcuts, GO } from './core.js';
import { collections, collectionOf, cover, paint, obj, liveCovers } from './cover.js';

export const meta = p => `<p class="meta"><span>${collections[collectionOf(p)].name}</span><time datetime="${esc(p.created_at)}">${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}</time><span>${p.minutes} min read</span></p>`;
export const card = (p, w = 4, lead = false) => `<a class="card w${w}${lead ? ' lead' : ''}" data-post data-live style="${paint(p)};--w:${w}" href="${postURL(p.slug)}">${cover(p)}<div class="t"><strong>${esc(p.name)}</strong><p class="x">${esc(p.blurb)}</p>${meta(p)}</div></a>`;
// Rows of different shapes; the last row always fills the width.
export function rows(list) {
    const shapes = [[7, 5], [4, 4, 4], [5, 7], [3, 3, 3, 3], [4, 8], [4, 4, 4]]; let i = 0, r = 0, html = '';
    while (i < list.length) { const left = list.length - i; let s = shapes[r++ % shapes.length]; if (left < s.length || left === 1) s = { 1: [12], 2: [7, 5], 3: [4, 4, 4] }[left]; else if (left - s.length === 1 && s.length > 2) s = s.length === 4 ? [4, 4, 4] : [7, 5]; s.forEach((w, k) => { html += card(list[i++], w, i % 6 === 1); }); }
    return html;
}
// Things on the footer shelf stand on the line, so each is moved down by the empty space under it.
const SHELF = { shul: 13, robot: 9, books: 16, washer: 9, chess: 9, car: 18, clock: 9, house: 13, blocks: 11, db: 11, cloche: 17, bulb: 10 };
export function dressPage(dialog = true) {
    const nav = $('.nav'), menu = $('.menu'), shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
    document.addEventListener('click', e => { if (!e.target.closest('.nav,.menu')) shut(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); menu.focus(); } });
    const shelf = $('[data-shelf]'); shelf.innerHTML = Object.entries(SHELF).map(([o, d]) => `<span class="peg" data-live><span class="ob" data-o="${o}" style="--drop:${d}">${obj(o, 's', 'loading="lazy"')}</span></span>`).join('');
    liveCovers();
    const eye = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('asleep', !e.isIntersecting)));
    $$('.feat,.big').forEach(el => eye.observe(el));
    if (dialog) shortcuts([...GO, ['?', 'Show this list']], {});
}
