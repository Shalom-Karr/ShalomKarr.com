import { $, $$, day, esc, figures, listPage, plural, postURL, still, tagLink, toast } from './core.js';
import { INKS, TITLES, art, barcode, cover } from './covers.js';
import { N, awning, backdrop, carSVG, lampSVG, postboxSVG, weather } from './street.js';
import { at, bubble, DK, flip as phone, halo, l as line, man, o, p as path, plant, r, robot } from './kit.js';

const BACK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500A8.500 8.500 0 0 1 20 10M20 5v5h-5M20 14.500A8.500 8.500 0 0 1 4 14M4 19v-5h5"/></svg>';
$('[data-back]').outerHTML = backdrop(); $('[data-awning]').outerHTML = awning();
$('[data-car]').innerHTML = carSVG(); $('[data-post]').insertAdjacentHTML('beforeend', postboxSVG()); $('[data-lamp]').outerHTML = lampSVG(); $('[data-post]').removeAttribute('data-post');
$('[data-keeper]').outerHTML = `<svg viewBox="0 0 220 200" aria-hidden="true">${r(8, 6, 204, 194, '#8f4a2c', 4)}${[0, 1, 2].map(i => r(16, 40 + i * 52, 188, 6, '#5b2b1a') + Array.from({ length: 15 }, (_, k) => { const h = 22 + (k * 7 + i * 5) % 12; return r(19 + k * 12.200, 40 + i * 52 - h, 9.500, h, ['#d8383c', '#1d5a50', '#ffc93c', '#fff4e2', '#2c5aa8', '#e8865a'][(k * 5 + i * 3) % 6], 1); }).join('')).join('')}${halo('kp', 'h', 110, 30, 90, '#ffe7ad', .9)}${path('M96 0h28l12 22H84z', '#143f3a')}${r(86, 22, 48, 5, '#fff1c2', 2)}${man(110, 276, 2.05, N.d, { ...N, a: '#ffc93c', k: '#141b3c' }, { arm: 'M10-70q26 2 28 22' })}</svg>`;
weather($('.fx'));

let rack = [], shown = [];
const by = slug => rack.find(p => p.slug === slug);
const face = (p, cls = 'pull') => `<a class="${cls}" href="${postURL(p.slug)}" data-post data-slug="${esc(p.slug)}" aria-label="${esc(p.name)}">${cover(p)}</a>`;
const meta = p => `<span><time datetime="${esc(p.created_at)}">${day(p.created_at, { month: 'short', day: 'numeric' })}</time><br>${p.minutes} min read</span>`;
let plain = false; try { plain = localStorage.getItem('rack') === 'list'; } catch { /* private window */ }
const issue = p => `<li class="issue">${face(p)}${plain ? `<h3><a href="${postURL(p.slug)}">${esc(p.name)}</a></h3><p class="say">${esc(p.blurb)}</p>` : ''}<div class="edge">${meta(p)}<button type="button" data-turn="${esc(p.slug)}" aria-label="Pull out and turn over: ${esc(p.name)}" title="Turn it over">${BACK}</button></div></li>`;

const shelves = $('[data-list]'), form = $('[data-filters]');
function fill(posts, s) {
    shown = posts; shelves.classList.toggle('plain', plain);
    const years = s.sort && s.sort !== 'recent' ? [[$('[name=sort]').selectedOptions[0].text, posts]] : Object.entries(Object.groupBy(posts, p => p.created_at.slice(0, 4))).reverse();
    shelves.innerHTML = years.map(([y, l]) => `<section class="year"><h2>${esc(y)}</h2><ul class="shelf">${l.map(issue).join('')}</ul></section>`).join('');
    tidy();
}
// What stands on a shelf that isn't full: a radio, a robot, a plant, a stack of old issues, a flip phone.
const c = { ...N, d: '#2c5aa8' }, JUNK = `<svg viewBox="0 0 860 190" aria-hidden="true">${plant(52, 190, 1.700, '#d8383c', '#8fd0a4')}${[['#fff4e2', 0], ['#d8383c', 5], ['#2c5aa8', -3], ['#ffc93c', 3], ['#fff4e2', -2]].map(([f, d], i) => r(124 + d, 172 - i * 19, 118, 17, f, 2) + r(124 + d, 172 - i * 19, 10, 17, '#0003')).join('')}${robot(312, 190, 1.350, '#e9f0fb', c, { arms: 'M-22-50q-14 8-12 26M22-50q20 0 26-22' })}${line('M520 84L560 20', '#dfe7ee', 4)}${r(410, 82, 176, 108, '#a9542f', 14)}${path('M520 82h52q14 0 14 14v80q0 14-14 14h-80z', DK)}${r(424, 96, 92, 80, '#5b2b1a', 8)}${Array.from({ length: 7 }, (_, i) => r(432, 104 + i * 10, 76, 4, '#e6c07a', 2)).join('')}${o(552, 122, 20, '#fff4e2')}${line('M552 122l9-12', '#d8383c', 4)}${o(536, 164, 8, '#ffc93c')}${o(566, 164, 8, '#fff4e2')}${phone(660, 103, .86, '#d8383c', c, '#ffe7ad', bubble(-22, -76, 38, 24, '#17203f', -1) + bubble(-14, -46, 36, 24, '#fff', 1))}${at(770, 190, 1, path('M-36-84h72l-7 84h-58z', '#fff4e2'), path('M10-84h26l-7 84h-29z', DK), r(-41, -94, 82, 13, '#0b6b52', 5))}</svg>`;
function tidy() {
    $$('.shelf', shelves).forEach(u => {
        $('.decor', u)?.remove(); if (plain) return;
        const cols = getComputedStyle(u).gridTemplateColumns.split(' ').length, n = u.children.length % cols;
        if (n) { u.insertAdjacentHTML('beforeend', `<li class="decor" aria-hidden="true">${JUNK}</li>`); u.lastChild.style.gridColumn = `${n + 1} / -1`; }
    });
}
addEventListener('resize', tidy);
let state;
listPage((posts, s, all) => {
    state = s;
    if (!rack.length) {
        rack = all;
        const keeper = $('.keeper'), fresh = all.slice(0, 6).map(p => `<li class="shown">${face(p, '')}</li>`);
        keeper.insertAdjacentHTML('beforebegin', fresh.slice(0, 3).join('')); keeper.insertAdjacentHTML('afterend', fresh.slice(3).join(''));
        const n = {}; all.forEach(p => { n[p.cover.title] = (n[p.cover.title] || 0) + 1; });
        $('.titles').innerHTML = Object.keys(TITLES).filter(t => n[t]).sort((a, b) => n[b] - n[a]).map(t => `<button type="button" class="t-${t}" data-title="${t}" aria-pressed="false"><span class="mh">${esc(TITLES[t].name)}</span><small>${n[t]}</small></button>`).join('');
        $('[data-hunt]').textContent = `The yellow car is hiding on ${all.filter(p => p.cover.car).length} covers.`;
    }
    $$('[data-title]').forEach(b => b.setAttribute('aria-pressed', b.dataset.title === form.elements.title.value));
    fill(posts, s);
}, { title: (p, v) => p.cover.title === v });
document.addEventListener('click', e => { if (e.target.closest('[data-clear]')) $$('[data-title]').forEach(b => b.setAttribute('aria-pressed', false)); });

$('.titles').addEventListener('click', e => { const b = e.target.closest('[data-title]'); if (!b) return; const f = form.elements.title; f.value = f.value === b.dataset.title ? '' : b.dataset.title; form.dispatchEvent(new Event('input')); $$('[data-title]').forEach(x => x.setAttribute('aria-pressed', x.dataset.title === f.value)); });
const view = $('.view'), named = () => { $('span', view).textContent = plain ? 'Show covers' : 'Show a plain list'; };
named();
view.addEventListener('click', () => { plain = !plain; try { localStorage.setItem('rack', plain ? 'list' : 'covers'); } catch { /* private window */ } named(); if (shown.length) fill(shown, state); });

// --- One issue in the hand: drag it round, turn it over, step to its neighbours --------------------
const hand = $('.hand'), hold = $('.hold'); let held, turned = 0, from;
const settle = () => $('.book').style.setProperty('--y', turned * 180 + 'deg');
function take(slug, over = true) {
    held = by(slug); if (!held) return;
    const c = INKS[held.cover.inks]; turned = 0;
    hold.innerHTML = `<div class="turn"><div class="book" style="--w:${c.w};--k:${c.k}"><div class="front-side">${cover(held, true)}</div><div class="back-side" inert><h3>${esc(held.name)}</h3><p>${esc(held.blurb)}</p><div class="meta"><span>${day(held.created_at)}</span><span>${held.minutes} min read</span>${figures(held)}</div><div class="code-box">${barcode(held.slug)}<span class="mini">${art(held, '60 100 180 180')}</span></div></div></div></div>
<div class="does"><button type="button" class="btn line" data-step="-1" aria-label="Previous cover"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="btn line" data-over>${BACK}Turn it over</button><a class="btn" href="${postURL(slug)}">Read it</a><button type="button" class="btn line" data-step="1" aria-label="Next cover"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><form method="dialog"><button class="btn line">Put it back</button></form>`;
    hand.setAttribute('aria-label', held.name);
    if (!hand.open) hand.showModal();
    hold.classList.remove('enter'); void hold.offsetWidth; hold.classList.add('enter');
    $('.does .btn:not(.line)').focus({ preventScroll: true });
    if (over) setTimeout(flip, still ? 0 : 520);
}
function flip() { const b = $('.back-side', hold); if (!b) return; turned = turned ? 0 : 1; b.inert = !turned; $('.front-side', hold).inert = !!turned; settle(); }
document.addEventListener('click', e => { const t = e.target.closest('[data-turn]'); if (t) { from = t; take(t.dataset.turn); } });
hand.addEventListener('close', () => from?.isConnected && from.focus());
hand.addEventListener('click', e => {
    if (e.target === hand) return hand.close();
    if (e.target.closest('[data-over]')) return flip();
    const s = e.target.closest('[data-step]');
    if (s) { const l = shown.length ? shown : rack, i = l.indexOf(held); take(l[(i + +s.dataset.step + l.length) % l.length].slug, false); }
});
hand.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); $(`[data-step="${e.key === 'ArrowLeft' ? -1 : 1}"]`, hand).click(); } });
hold.addEventListener('pointerdown', e => {
    const box = e.target.closest('.turn'); if (!box || e.button) return;
    const book = $('.book'), x0 = e.clientX, w = box.clientWidth; let dx = 0;
    const move = ev => { dx = ev.clientX - x0; if (Math.abs(dx) > 5) { book.classList.add('drag'); book.style.setProperty('--y', turned * 180 + dx / w * 170 + 'deg'); } };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); book.classList.remove('drag'); if (Math.abs(dx) > w * .28 || Math.abs(dx) < 5) { if (dx < 0) { turned -= 1; } else turned += 1; const b = Math.abs(turned) % 2; $('.back-side', book).inert = !b; $('.front-side', book).inert = !!b; } settle(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

// Ring the bell: the man at the counter picks one for you.
$('.bell').addEventListener('click', e => {
    const b = e.currentTarget; if (!rack.length) return toast('The issues are still arriving');
    b.classList.remove('ding'); void b.offsetWidth; b.classList.add('ding'); from = b;
    try { const a = new AudioContext(), t = a.currentTime; [2093, 4186, 5587].forEach((f, i) => { const s = a.createOscillator(), v = a.createGain(); s.frequency.value = f; v.gain.setValueAtTime(.09 / (i + 1), t); v.gain.exponentialRampToValueAtTime(.0001, t + 1.300 / (i + 1)); s.connect(v).connect(a.destination); s.start(t); s.stop(t + 1.400); }); } catch { /* no sound */ }
    setTimeout(() => take(rack[Math.floor(Math.random() * rack.length)].slug, false), still ? 0 : 380);
});

// The cover you open travels to the post page.
document.addEventListener('click', e => {
    const a = e.target.closest('a[data-slug],.does a'); if (!a) return;
    const p = by(a.dataset.slug || held.slug), cv = $('.cv', a.dataset.slug ? a : hold);
    if (cv && !e.ctrlKey && !e.metaKey) cv.style.viewTransitionName = 'cover';
    try { sessionStorage.setItem('issue', JSON.stringify({ slug: p.slug, name: p.name, blurb: p.blurb, created_at: p.created_at, minutes: p.minutes, cover: p.cover, heads: p.heads, image_url: p.image_url })); } catch { /* private window */ }
});
addEventListener('pageshow', () => $$('.cv').forEach(c => { c.style.viewTransitionName = ''; }));
