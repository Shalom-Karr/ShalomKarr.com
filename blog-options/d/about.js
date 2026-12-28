import { $, chrome, esc, listURL, shortcuts } from './core.js';
import { INKS, TITLES, ground, on } from './covers.js';
import { N, awning, backdrop, weather } from './street.js';
import { bubble, dots, flip, house, l, o, p, r, robot, DK, LT, at, g, plant, photo, word, town } from './kit.js';
chrome(); shortcuts([['g h', 'Go to the home page'], ['g c', 'Go to Contact'], ['?', 'Show this list']], {});
$('[data-back]').outerHTML = backdrop(); $('[data-awning]').outerHTML = awning(16); weather($('.fx'));
const c = { ...INKS.night, d: '#2c5aa8' }, stand = body => `<svg viewBox="0 0 300 190" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><g class="hop">${body}</g></svg>`;
const THINGS = {
    house: house(86, 190, 1.900, '#fff4e2', '#d8383c', c) + r(178, 74, 8, 116, '#0b1c1b') + r(150, 66, 104, 46, '#0b6b52', 6) + r(155, 71, 94, 36, 'none', 4, 'stroke="#fff" stroke-width="2.500"') + word(202, 97, 'Karr St', 23, '#fff', 'font-weight="800" font-family="Overpass"'),
    robot: robot(74, 190, 1.500, '#e9f0fb', c, { arms: 'M-22-50q-14 8-12 26M22-50q24 0 30-24' }) + bubble(150, 24, 104, 62, '#ffc93c', 1, dots(52, 32, '#17203f', 6, 20)),
    keys: g('translate(90 78)', o(0, 0, 40, 'none', 'stroke="#d9dfe8" stroke-width="9"'), g('rotate(16)', p('M-9 38h18v70h-18z', '#ffc93c'), r(9, 84, 13, 8, '#ffc93c'), r(9, 99, 9, 8, '#ffc93c'), o(0, 40, 21, '#ffc93c'), o(0, 34, 7, '#1c4a43')), g('rotate(-24)', p('M-8 38h16v62h-16z', '#e2694f'), r(8, 76, 12, 8, '#e2694f'), r(8, 90, 8, 8, '#e2694f'), o(0, 42, 19, '#e2694f'), o(0, 36, 6, '#1c4a43'))) + r(164, 104, 92, 86, '#ffc93c', 10) + p('M214 104h32q10 0 10 10v66q0 10-10 10h-46z', DK) + l('M182 104V80q0-27 28-27t28 27v24', '#d9dfe8', 12) + o(210, 142, 11, '#17203f') + p('M205 146h10l5 24h-20z', '#17203f'),
    phone: flip(80, 98, .92, '#d8383c', c, '#ffe7ad', bubble(-22, -76, 38, 24, '#17203f', -1) + bubble(-14, -46, 36, 24, '#fff', 1)) + g('translate(196 190)', ...[['#fff4e2', 0], ['#2c5aa8', 3], ['#ffc93c', -4], ['#fff4e2', 2]].map(([f, d], i) => r(-58 + d, -24 - i * 25, 116, 23, f, 3) + r(-58 + d, -24 - i * 25, 14, 23, '#0003', 3) + r(-34 + d, -16 - i * 25, 62 - i * 8, 6, '#17203f55', 3))),
    card: g('rotate(-5 150 120)', r(14, 40, 214, 140, '#fff', 3), r(24, 50, 194, 104, '#2d3f86'), o(170, 84, 19, '#ffc93c'), `<svg style="overflow:hidden" x="24" y="50" width="194" height="104" viewBox="0 0 194 104">${at(-18, 86, .72, town(0, '#101c46', '#ffcf6b'))}<path d="M0 84h194v20H0z" fill="#4b78b8"/></svg>`, word(121, 172, 'Cleveland, Ohio', 15, '#17203f', 'font-weight="800" font-family="Overpass"')),
    coffee: p('M36 92h104l-9 98H45z', '#fff4e2') + p('M100 92h40l-9 98h-42z', DK) + r(30, 80, 116, 14, '#d8383c', 5) + p('M39 118h98l-4 44H43z', '#0b6b52') + word(88, 148, 'Open', 24, '#fff', 'font-weight="800" font-family="Overpass"') + l('M66 66q-12-14 0-28t0-28M98 66q-12-14 0-28t0-28', '#ffffff99', 5) + plant(212, 190, 1.500, '#d8383c', '#8fd0a4'),
};
document.querySelectorAll('[data-thing]').forEach(e => { e.outerHTML = stand(THINGS[e.dataset.thing]); });
const inks = Object.values(INKS);
$('[data-mags]').innerHTML = Object.entries(TITLES).filter(([k]) => k !== 'corner').map(([k, t], i) => { const q = inks[(i * 5 + 1) % 12], bg = ground([q.a, q.d, q.w, q.b], i, q); return `<li><a class="t-${k}" style="--g:${bg};--t:${on(bg, q)}" href="${listURL('title=' + k)}"><span class="mh">${esc(t.name)}</span>${esc(t.tag)}</a></li>`; }).join('');
