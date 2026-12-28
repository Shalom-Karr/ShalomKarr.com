import { $, $$, curl, esc, listURL, postPage, postURL, still } from './core.js';
import { INKS, TITLES, art, cover, on, ratio } from './covers.js';
import './street.js';
const root = document.documentElement;

// The issue's own inks run through the page. Text colours are checked, not guessed.
function paint(p) {
    const c = INKS[p.cover.inks], paper = '#' + [1, 3, 5].map(i => Math.round(parseInt(c.w.slice(i, i + 2), 16) * .45 + 255 * .55).toString(16).padStart(2, '0')).join('');
    const link = [c.b, c.d, c.k].find(x => ratio(x, paper) >= 4.6) || c.k, bright = [c.a, c.l, c.m, c.b, c.w].filter(x => ratio(x, c.k) >= 5);
    Object.entries({ s1: c.s1, s2: c.s2, paper, ink: c.k, link, loud: c.a, 'on-loud': on(c.a, c), dark: c.k, tint: `color-mix(in srgb,${c.l} 34%,${paper})`, c1: bright[0], c2: bright[1] || c.w, c3: bright[2] || c.w }).forEach(([k, v]) => root.style.setProperty('--' + k, v));
    $('[data-face]').innerHTML = cover(p, true); $('[data-wash]').innerHTML = art(p, '0 90 300 170', 'wash');
    $('[data-mast]').innerHTML = `<a class="mast t-${p.cover.title}" href="${listURL('title=' + p.cover.title)}"><span class="mh">${esc(TITLES[p.cover.title].name)}</span>No. ${p.cover.no}</a>`;
}
// Coming from the racks, the cover is already in hand, so the page starts with it.
try { const s = JSON.parse(sessionStorage.getItem('issue')); if (s?.slug === new URLSearchParams(location.search).get('slug')) { paint(s); $('h1').textContent = s.name; $('[data-blurb]').textContent = s.blurb; root.classList.add('go'); } } catch { /* nothing kept */ }

$('.leaf').addEventListener('animationend', () => root.classList.remove('go'));
let drawn = root.classList.contains('go');
postPage(({ post, all, toc, related, older, newer, body }) => {
    if (!drawn) { paint(post); drawn = true; if (!still) root.classList.add('go'); }
    const first = body.firstElementChild; if (first?.tagName === 'P' && (first.textContent.length < 90 || !/^\p{L}/u.test(first.textContent) || /^\p{Lu}{2}/u.test(first.textContent) || /^\p{Script=Hebrew}/u.test(first.textContent))) first.classList.add('short');
    // How far in each section starts, in minutes, like page numbers in a contents list.
    const whole = body.textContent.length, at = el => { let n = 0; for (const k of body.children) { if (k === el) break; n += k.textContent.length; } return Math.max(1, Math.ceil(n / whole * post.minutes)); };
    const box = $('[data-toc]'); if (box.hidden) $('.sheet').classList.add('solo');
    $$('li a', box).forEach((a, i) => a.insertAdjacentHTML('beforeend', `<small aria-label="minute ${at(toc[i].el)}">${at(toc[i].el)}</small>`));
    const small = matchMedia('(max-width:1000px)'), fold = () => { box.open = !small.matches; }; fold(); small.addEventListener('change', fold);
    box.addEventListener('click', e => { if (small.matches && e.target.closest('a')) box.open = false; });
    // Long posts without pictures get one more look at the drawing, halfway down.
    const h2 = $$(':scope > h2', body); if (post.minutes > 3 && h2.length > 3 && !$('img', body)) { const d = document.createElement('div'); d.className = 'strip'; d.innerHTML = art(post, '0 128 300 98'); h2[Math.ceil(h2.length / 2)].before(d); }
    const card = (p, w) => p ? `<li><a href="${postURL(p.slug)}" aria-label="${esc(p.name)}">${cover(p)}</a><p>${w}</p></li>` : '';
    $('[data-more]').innerHTML = card(newer, 'Next issue') + card(older, 'The one before') + related.map(p => card(p, 'Goes with this')).join('');
    const ribbon = $('.ribbon');
    return { track: done => ribbon.classList.toggle('on', done > .04 && done < 1 && scrollY > 500) };
}).finally(() => { if (!$('.spread')) document.body.style.cssText = 'background:var(--wall2);color:var(--cream)'; });
document.addEventListener('click', e => { const a = e.target.closest('[data-more] a'); if (a) { try { sessionStorage.removeItem('issue'); } catch { /* fine */ } $$('.cv').forEach(c => { c.style.viewTransitionName = 'none'; }); $('.cv', a).style.viewTransitionName = 'cover'; } });
