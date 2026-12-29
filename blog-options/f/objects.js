// The things on the workbench. One light (top left), one viewpoint (above, a little in front), one set of materials.
// thing(post) picks an object family from the post's subject, so a future post gets one without any setup.
// Parts marked p1 to p4 arrive as the post is read, g1 to g4 go away, t0 to t4 show at that step only. Without data-step the object is shown finished.
const INK = '#16233b', WHITE = '#f6f9fc', WOOD = '#efd9ad', STEEL = '#c9d3de';
export const PAINT = { tomato: '#f0523a', sun: '#ffc42b', cobalt: '#2b59e0', mint: '#23b487', sky: '#63c1f0', pink: '#ff94b0', grape: '#7d5ce6', white: WHITE, ink: '#26364f' };

const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const dk = (c, t = .3) => mix(c, '#0b1636', t), lt = (c, t = .35) => mix(c, '#ffffff', t);
const safe = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let uid = 0;

const R = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const C = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d, c, w = 3, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const G = (cls, inner, more = '') => `<g class="${cls}" ${more}>${inner}</g>`;
const at = (x, y, inner, turn = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${inner}</g>`;
const T = (x, y, s, size, fill = INK, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${more}>${safe(s)}</text>`;

// Materials
const slab = (x, y, w, h, r, c, d = 10) => R(x, y, w, h + d, r, dk(c, .42)) + R(x, y, w, h + d, r, 'url(#wb-side)') + R(x, y, w, h, r, c) + R(x, y, w, h, r, 'url(#wb-sheen)') + R(x + 1.2, y + 1.2, w - 2.4, h - 2.4, Math.max(0, r - 1.2), 'none', 'stroke="url(#wb-rim)" stroke-width="2.4"');
const disc = (x, y, r, c, d = 8) => P(`M${x - r} ${y}v${d}a${r} ${r} 0 0 0 ${2 * r} 0v${-d}z`, dk(c, .42)) + P(`M${x - r} ${y}v${d}a${r} ${r} 0 0 0 ${2 * r} 0v${-d}z`, 'url(#wb-side)') + C(x, y, r, c) + C(x, y, r, 'url(#wb-sheen)') + C(x, y, r - 1.2, 'none', 'stroke="url(#wb-rim)" stroke-width="2.4"');
const well = (x, y, w, h, r, c) => R(x, y, w, h, r, c) + R(x + 1, y + 1, w - 2, h - 2, r, 'none', 'stroke="url(#wb-well)" stroke-width="2.5"');
const dish = (x, y, r, c) => C(x, y, r, c) + C(x, y, r - 1, 'none', 'stroke="url(#wb-well)" stroke-width="2.5"');
const screw = (x, y, r = 6, a = 35) => C(x, y + 1.2, r, '#0b163655') + C(x, y, r, 'url(#wb-steelr)') + at(x, y, R(-r * .68, -r * .16, r * 1.36, r * .32, 1, '#5b6a7c'), a);
const steel = (x, y, w, h, r) => R(x, y, w, h, r, 'url(#wb-steel)') + R(x + .6, y + .6, w - 1.2, h - 1.2, r, 'none', 'stroke="#ffffff" stroke-opacity=".6" stroke-width="1.2"');
const cable = (d, c, w = 9) => L(d, dk(c, .4), w) + L(d, c, w - 2.5) + L(d, lt(c, .6), w * .2, `transform="translate(-1.2 -1.4)"`);
const light = (x, y, c, cls = '', r = 4.5) => C(x, y, r, '#5d6b7e') + G(cls, C(x, y, r * 2.4, c, 'opacity=".28"') + C(x, y, r, c) + C(x - r * .3, y - r * .35, r * .35, '#fff'));
function screen(x, y, w, h, r, inner, c = '#101c33') {
    const id = 'wbs' + ++uid;
    return `<clipPath id="${id}">${R(x, y, w, h, r, '#000')}</clipPath>` + R(x - 2, y - 2, w + 4, h + 4, r + 2, '#070d1b') + `<g clip-path="url(#${id})">${R(x, y, w, h, 0, c)}${inner}${P(`M${x} ${y}h${w * .42}l${-h * .62} ${h}H${x}z`, '#fff', 'opacity=".09"')}</g>` + R(x, y, w, h, r, 'none', 'stroke="#fff" stroke-opacity=".12"');
}
const paper = (x, y, w, h, inner = '', c = '#ffffff', turn = 0) => `<g transform="rotate(${turn} ${x + w / 2} ${y + h / 2})">${R(x + 2, y + 4, w, h, 3, '#0b1636', 'opacity=".16"')}${R(x, y, w, h, 3, c)}${R(x, y, w, h, 3, 'url(#wb-paper)')}${inner}</g>`;
const lines = (x, y, widths, c = '#b9c5d3', h = 5, gap = 12) => widths.map((w, i) => w ? R(x, y + i * gap, w, h, h / 2, c) : '').join('');
const hand = 'font-family="Shantell Sans,cursive" font-weight="600"';
const sticky = (x, y, word, turn = 6, c = '#ffe066', s = 1) => at(x, y, P('M-34 -32h68v52l-14 14h-54z', '#0b1636', 'opacity=".18" transform="translate(3 5)"') + P('M-34 -32h68v52l-14 14h-54z', c) + P('M34 20h-14v14z', dk(c, .2)) + R(-34, -32, 68, 14, 0, '#000', 'opacity=".05"') + String(word).split('|').map((w, i, a) => T(0, 8 + (i - (a.length - 1) / 2) * 18, w, a.length > 1 ? 16 : 19, INK, hand)).join(''), turn, s);

// Small signs, drawn around 0,0 in a 50 unit box
const sign = {
    robot: c => R(-19, -13, 38, 30, 9, c) + C(-8, 1, 4.6, INK) + C(8, 1, 4.6, INK) + L('M0 -13v-8', c, 4) + C(0, -23, 4, c) + L('M-6 10h12', INK, 3),
    dots: c => [-15, 0, 15].map(x => C(x, 0, 5.6, c)).join(''),
    clock: c => C(0, 0, 20, 'none', `stroke="${c}" stroke-width="6"`) + L('M0 -10v10l8 6', c, 5),
    link: c => L('M-4 6a9 9 0 0 0 13 0l7-7a9 9 0 0 0-13-13l-4 4M4 -6a9 9 0 0 0-13 0l-7 7a9 9 0 0 0 13 13l4-4', c, 6),
    bolt: c => P('M5 -24L-15 4h12l-4 20L16 -6H3z', c),
    shield: c => P('M0 -24l20 7v14c0 14-9 22-20 27c-11-5-20-13-20-27v-14z', c) + L('M-8 0l6 7l11-13', INK, 5),
    plus: c => R(-4.500, -20, 9, 40, 3, c) + R(-20, -4.500, 40, 9, 3, c),
    hi: c => T(0, 14, 'Hi!', 38, c, 'font-weight="800"'),
    heart: c => P('M0 21C-28 2-21-19-9-19c5 0 8 4 9 7c1-3 4-7 9-7c12 0 19 21-9 40z', c),
    spark: c => P('M0 -25C3 -7 7 -3 25 0C7 3 3 7 0 25C-3 7-7 3-25 0C-7 -3-3 -7 0 -25z', c),
    folder: c => P('M-22 -15h16l5 6h23v25h-44z', c),
    code: c => L('M-10 -13L-23 0l13 13M10 -13L23 0l-13 13', c, 6),
    globe: c => C(0, 0, 21, 'none', `stroke="${c}" stroke-width="5"`) + L('M-20 0h40M0 -20c-13 12-13 28 0 40c13-12 13-28 0-40', c, 4),
    page: c => R(-16, -21, 32, 42, 4, c) + lines(-9, -11, [18, 18, 11], INK, 4, 9),
    tick: c => L('M-15 1l10 11L16 -12', c, 8),
};
const tick = (x, y, cls = 'p4', r = 21) => G(cls + ' pop', disc(x, y, r, PAINT.mint, 5) + at(x, y, sign.tick('#fff'), 0, r / 27));

const bubble = (w, h, side) => { const r = 24, a = -w / 2, b = -h / 2; return `M${a + r} ${b}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` + (side > 0 ? `h-12l4 22l-34 -22h${-(w - 2 * r - 42)}` : `h${-(w - 2 * r - 42)}l-34 22l4 -22h-12`) + `a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`; };
function block(x, y, w, h, c, mark, side = 1, turn = 0) {
    const d = bubble(w, h, side); let deep = '';
    for (let i = 24; i > 0; i -= 3) deep += P(d, i > 19 ? dk(WOOD, .22) : WOOD, `transform="translate(0 ${i})"`);
    return at(x, y, deep + P(d, dk(c, .3), 'transform="translate(0 2.500)"') + P(d, c) + P(d, 'url(#wb-sheen)') + L(d, 'url(#wb-rim)', 2.6, 'transform="scale(.985)"') + `<g transform="scale(${Math.min(w, h) / 78})"><g transform="translate(1 2)" opacity=".35">${sign[mark](dk(c, .6)).replaceAll(INK, 'none')}</g>${sign[mark](c === PAINT.sun ? '#17243c' : '#fff').replaceAll(INK, c === PAINT.sun ? PAINT.sun : dk(c, .25))}</g>`, turn);
}
const driver = (x, y, c, turn, s = 1) => at(x, y, steel(-3.5, -92, 7, 100, 2) + P('M-3.5 -92l-2 -14h11l-2 14z', 'url(#wb-steel)') + slab(-12, 4, 24, 76, 11, c, 5) + [-6, 0, 6].map(i => R(i - 1, 20, 2.4, 48, 1, dk(c, .3), 'opacity=".55"')).join(''), turn, s);
const plug = (x, y, turn, c = '#dfe9f2') => at(x, y, R(-9, -17, 18, 26, 3, dk(c, .25), 'transform="translate(1.500 2)"') + R(-9, -17, 18, 26, 3, c) + [-6, -3, 0, 3, 6].map(i => R(i - .8, -16, 1.6, 8, 0, '#d59b26')).join('') + R(-4, -4, 8, 12, 2, '#fff', 'opacity=".7"'), turn);

function page(kind, x, y, w, h, o) {
    const rows = [[14, 60, PAINT.pink], [26, 92, PAINT.sky], [38, 74, PAINT.sun], [38, 110, '#8fe3c4'], [26, 50, PAINT.sky], [14, 84, PAINT.pink], [14, 40, '#8fe3c4'], [26, 96, PAINT.sun]];
    const code = (cx, cw) => rows.map(([i, l, c], n) => G('p' + (1 + (n >> 1)), R(cx + i, y + 14 + n * 13, Math.min(l, cw - i - 6), 5, 2.5, c))).join('');
    if (o.img) return G('p1', `<image href="${safe(o.img)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice"/>`) + G('t0', T(x + w / 2, y + h / 2 + 5, 'Loading…', 15, '#9fb2ca'));
    if (kind === 'pin') return R(x, y, w, h, 0, '#1d4fb8') + G('', at(x + w / 2, y + 40, sign.shield('#ffffff'), 0, .9) + [-36, -12, 12, 36].map((i, n) => C(x + w / 2 + i, y + 84, 7, 'none', 'stroke="#fff" stroke-width="2.5"') + G('p' + Math.min(2, n + 1), C(x + w / 2 + i, y + 84, 3.5, '#fff'))).join('') + T(x + w / 2, y + 112, 'Enter your PIN', 13, '#fff')) + G('only', R(x, y, w, h, 0, PAINT.mint) + at(x + w / 2, y + 50, sign.tick('#fff'), 0, 1.4) + T(x + w / 2, y + 104, 'Welcome back', 18, '#fff', 'font-weight="700"'));
    if (kind === 'live') return R(x, y, w / 2, h, 0, '#101c33') + code(x - 6, w / 2) + R(x + w / 2, y, w / 2, h, 0, '#fff') + G('p1', R(x + w / 2 + 12, y + 14, 56, 9, 4, INK)) + G('p2', lines(x + w / 2 + 12, y + 32, [78, 70, 44])) + G('p3', R(x + w / 2 + 12, y + 72, 78, 38, 5, o.c)) + G('p4', C(x + w / 2 + 51, y + 91, 11, '#fff') + P(`M${x + w / 2 + 48} ${y + 85}l10 6l-10 6z`, o.c));
    if (kind === 'site') return R(x, y, w, h, 0, '#fff') + R(x, y, w, 16, 0, '#e4ebf2') + [8, 17, 26].map(i => C(x + i, y + 8, 3, '#aab8c8')).join('') + G('p1', R(x + 14, y + 30, 86, 11, 5, INK) + R(x + 14, y + 46, 62, 11, 5, INK)) + G('p2', lines(x + 14, y + 66, [80, 72]) + R(x + 14, y + 94, 44, 16, 8, o.c)) + G('p3', R(x + 112, y + 28, 78, 84, 8, lt(o.c, .55)) + C(x + 168, y + 48, 11, PAINT.sun)) + G('p4', P(`M${x + 112} ${y + 104}l24-34l18 22l12-14l24 28v0a6 6 0 0 1-6 6h-66a6 6 0 0 1-6-6z`, o.c));
    return code(x, w);
}

const draw = {
    phone(o) {
        const s = { sms: R(103, 30, 94, 84, 0, '#eaf2fa') + G('p1', R(109, 38, 58, 18, 8, '#c6d4e4') + lines(115, 44, [44])) + G('p2', R(125, 61, 66, 18, 8, o.c) + lines(132, 67, [50], '#fff')) + G('p3', R(109, 84, 44, 18, 8, '#c6d4e4') + lines(115, 90, [30])),
            play: R(103, 30, 94, 84, 0, '#10182b') + G('p1', P('M103 92l24-26l20 18l18-22l32 34v18h-94z', '#2f8f6b') + C(176, 46, 9, PAINT.sun)) + G('p2', R(131, 54, 38, 27, 8, '#fff') + P('M145 60l13 7.500l-13 7.500z', PAINT.tomato)) + R(109, 104, 82, 4, 2, '#5a6b84') + G('p3', R(109, 104, 50, 4, 2, PAINT.tomato) + C(159, 106, 4.500, '#fff')),
            hook: R(103, 30, 94, 84, 0, '#fff2ef') + G('p1', R(103, 30, 94, 20, 0, PAINT.tomato) + T(150, 45, 'Ohio BMV', 13, '#fff', 'font-weight="700"')) + G('p2', T(150, 70, 'Pay your', 13) + T(150, 85, 'fine now!', 13)) + G('p3', R(116, 92, 68, 16, 8, PAINT.tomato) + T(150, 104, 'fake', 12, '#fff', 'font-weight="700"')),
            news: R(103, 30, 94, 84, 0, '#fff') + G('p1', R(109, 36, 40, 15, 4, PAINT.tomato) + T(129, 48, 'LIVE', 12, '#fff', 'font-weight="700"')) + G('p2', lines(109, 60, [82, 74], INK, 6, 12)) + G('p3', lines(109, 87, [80, 66, 40], '#b9c5d3', 4, 9)),
            voice: R(103, 30, 94, 84, 0, '#e3f7ef') + G('p1', C(130, 66, 17, o.c) + C(130, 61, 6, '#fff') + P('M119 76a11 10 0 0 1 22 0z', '#fff')) + G('p2', C(170, 66, 17, PAINT.sun) + C(170, 61, 6, '#fff') + P('M159 76a11 10 0 0 1 22 0z', '#fff')) + G('p3', C(150, 92, 11, PAINT.mint) + at(150, 92, sign.plus('#fff'), 0, .32)),
            signup: R(103, 30, 94, 84, 0, '#fff') + G('p1', T(150, 52, 'Your number', 12) + R(111, 59, 78, 20, 5, '#eef3f8', 'stroke="#9fb0c3"')) + G('p2', L('M118 69h50', PAINT.tomato, 4)) + G('p3', R(120, 88, 60, 18, 9, PAINT.cobalt) + T(150, 101, 'Skip it', 12, '#fff', 'font-weight="700"')) }[o.kind || 'sms'];
        const boot = G('t0', R(103, 30, 94, 84, 0, '#101c33') + T(150, 84, 'SK', 36, '#fff', 'font-weight="800"'));
        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k, i) => { const x = 93 + (i % 3) * 39, y = 209 + (i / 3 | 0) * 19; return slab(x, y, 35, 13, 6, lt(o.c, .82), 3) + T(x + 17.5, y + 11, k, 11.500, INK, 'font-weight="600"'); }).join('');
        return slab(82, 4, 136, 136, 24, o.c, 9) + R(92, 14, 116, 112, 15, '#0d1628') + screen(103, 30, 94, 84, 4, s + boot) + R(136, 19, 28, 4, 2, '#4a5a72') + C(196, 21, 2.500, '#33425a')
            + R(94, 142, 112, 20, 9, dk(o.c, .45)) + steel(98, 143, 22, 17, 5) + steel(180, 143, 22, 17, 5) + R(122, 143, 56, 17, 5, dk(o.c, .15))
            + slab(78, 157, 144, 134, 26, o.c, 11) + disc(150, 185, 18, lt(o.c, .8), 3) + dish(150, 185, 8.500, lt(o.c, .6)) + slab(95, 173, 27, 11, 5, lt(o.c, .82), 3) + slab(178, 173, 27, 11, 5, lt(o.c, .82), 3) + R(97, 190, 24, 11, 5, '#0f8a5f') + R(179, 190, 24, 11, 5, '#c9311b') + keys
            + (o.kind === 'hook' ? G('p4', L('M262 -8v84a26 26 0 0 1-52 2l1-12', 'url(#wb-steel)', 8) + P('M205 72l5-19l11 17z', '#aebac8') + L('M262 -8v84a26 26 0 0 1-52 2', '#fff', 1.600, 'opacity=".8" transform="translate(-2 -1)"')) : o.kind === 'play' ? G('p4', at(244, 60, R(-34, -20, 68, 40, 8, '#fff', 'stroke="#d3dce6"') + T(0, 7, 'Kosher', 18, PAINT.cobalt, 'font-weight="700"'), 12)) : tick(224, 40));
    },
    blocks(o) {
        const [a, b, c] = o.marks || ['hi', 'robot', 'dots'];
        return G('p1', block(214, 74, 122, 88, o.c2, b, 1, 7)) + G('', block(104, 150, 164, 122, o.c, a, -1, -7)) + G('p2', block(222, 214, 104, 76, o.c3, c, 1, -4)) + G('p3', disc(66, 252, 22, PAINT.sun, 14) + C(66, 252, 9, dk(PAINT.sun, .2))) + tick(40, 60);
    },
    router(o) {
        const led = [0, 1, 2, 3].map(i => light(66 + i * 20, 118, i === 3 ? PAINT.sun : '#35e59b', 'p' + (i + 1) + (i === 1 ? ' blink' : ''))).join('');
        const port = i => R(62 + i * 50, 197, 32, 24, 3, '#18243a') + R(67 + i * 50, 200, 22, 9, 1, '#d59b26');
        const lead = (n, x, c, d) => G('p' + n, cable(`M${x} 222${d}`, c, 11) + plug(x, 216, 180));
        return [[48, -7], [252, 7]].map(([x, a]) => `<g transform="rotate(${a} ${x} 110)">${R(x - 7, 2, 14, 112, 7, dk(o.c, .35), 'transform="translate(4 3)"')}${R(x - 7, 2, 14, 112, 7, INK)}${R(x - 4.500, 6, 3, 96, 2, '#fff', 'opacity=".25"')}</g>`).join('')
            + slab(20, 92, 260, 92, 24, WHITE, 46) + R(22, 184, 256, 2, 1, '#fff', 'opacity=".5"') + [0, 1, 2, 3].map(port).join('')
            + [0, 1, 2, 3, 4, 5, 6].map(i => R(172 + i * 13, 108, 6, 24, 3, '#c3cfdb')).join('') + led + R(44, 142, 212, 30, 9, o.c) + R(44, 142, 212, 30, 9, 'url(#wb-sheen)') + T(150, 164, o.word || 'online', 20, o.c === PAINT.sun ? INK : '#fff', 'font-weight="700"')
            + lead(1, 78, o.c2, 'c0 40-46 26-52 70') + lead(2, 128, PAINT.sun, 'c0 46 44 22 36 72') + lead(3, 178, PAINT.pink, 'c2 44 60 20 92 58');
    },
    chess(o) {
        const sq = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) sq.push(R(30 + i * 40, 30 + j * 40, 40, 40, 0, o.c));
        const man = (k, x, y, dark) => {
            const c = dark ? '#2a3a57' : '#f3dfb6', e = dk(c, dark ? .5 : .35), s = { pawn: 'M-13 14c0-7 7-8 7-20h12c0 12 7 13 7 20z', rook: 'M-15 14c0-8 4-8 4-26l-4-4v-14h7v5h5v-5h6v5h5v-5h7v14l-4 4c0 18 4 18 4 26z', knight: 'M-16 14c0-14 10-16 8-26c-6 5-14 6-16 0c4-10 12-20 22-22l3-7l5 8c12 8 14 28 11 47z', king: 'M-16 14c0-8 5-10 4-24c-10-6-8-20 0-20l6 6l6-12l6 12l6-6c8 0 10 14 0 20c-1 14 4 16 4 24z' }[k];
            return at(x, y, `<ellipse cx="6" cy="18" rx="22" ry="10" fill="#0b1636" opacity=".3"/><ellipse cy="17" rx="19" ry="9" fill="${e}"/><ellipse cy="13" rx="18" ry="8" fill="${c}"/>` + P(s, e, 'transform="translate(1.500 1)"') + P(s, c) + P(s, 'url(#wb-sheen)') + (k === 'pawn' ? C(0, -14, 11, c) + C(0, -14, 11, 'url(#wb-ball)') : k === 'king' ? C(0, -36, 5, c) : k === 'knight' ? C(-6, -22, 2.4, e) : ''), 0, 1.12);
        };
        return slab(12, 12, 276, 276, 16, WOOD, 16) + R(28, 28, 244, 244, 3, dk(WOOD, .35)) + R(30, 30, 240, 240, 0, '#fffaf0') + sq.join('') + R(30, 30, 240, 240, 0, 'url(#wb-sheen)')
            + man('rook', 50, 50, 1) + man('king', 170, 50, 1) + man('pawn', 90, 90, 1) + G('g3', man('pawn', 210, 90, 1)) + man('pawn', 130, 130, 1)
            + G('mv', man('knight', 170, 170, 0), 'style="--x2:40px;--y2:-80px"') + man('pawn', 90, 210, 0) + G('mv', man('pawn', 130, 210, 0), 'style="--x1:0px;--y1:-40px"') + man('king', 130, 250, 0) + man('rook', 250, 250, 0)
            + G('p4 pop', at(238, 28, slab(-56, -18, 112, 34, 10, PAINT.sun, 6) + T(0, 6, 'Check!', 20, INK, 'font-weight="800"'), 7));
    },
    board(o) {
        const row = (i, a, b) => G('p' + Math.min(4, 1 + (i >> 1)), T(62 + (i % 2) * 114, 114 + (i >> 1) * 27, b, 17, '#fff', 'font-weight="600"') + T(118 + (i % 2) * 114, 113 + (i >> 1) * 27, a, 13, '#a9c6ee'));
        const times = [['שחרית', '7:00'], ['מנחה', '1:45'], ['מעריב', '9:15'], ['דף יומי', '8:15'], ['נץ', '6:52'], ['שקיעה', '5:04']].map(([a, b], i) => row(i, a, b)).join('');
        const body = o.kind === 'count'
            ? R(24, 54, 252, 152, 0, '#123a35') + T(150, 78, 'ספירת העומר', 17, '#9fe6c9') + [1, 2, 3, 4].map(n => T(150, 160, [0, 7, 18, 33, 49][n], 88, '#fff', `font-weight="800" class="t${n}"`)).join('') + G('t0', T(150, 160, '1', 88, '#fff', 'font-weight="800"')) + Array.from({ length: 7 }, (_, i) => G('p' + Math.min(4, 1 + (i >> 1)), C(84 + i * 22, 186, 7, PAINT.sun))).join('')
            : R(24, 54, 252, 152, 0, '#122c66') + R(24, 54, 252, 32, 0, '#0b1f4d') + T(150, 77, 'זמני היום', 20, '#ffd766', 'font-weight="700"') + times + R(24, 184, 252, 22, 0, '#ffd766') + T(150, 200, 'Mazel tov!', 14, '#122c66', 'font-weight="700"') + L('M150 96v78', '#35558f', 1.500);
        return R(136, 220, 28, 48, 3, 'url(#wb-steel)') + slab(82, 258, 136, 20, 10, '#33435c', 8) + slab(8, 38, 284, 184, 16, o.frame || '#2a3a57', 13) + screen(24, 54, 252, 152, 5, body)
            + (o.kind === 'sheet' ? G('p2', paper(178, 126, 112, 146, T(234, 152, 'Zmanim', 18, INK, 'font-weight="700"') + [0, 1, 2, 3, 4, 5].map(i => R(192, 166 + i * 15, 40, 5, 2, '#9fb0c3') + R(252, 166 + i * 15, 24, 5, 2, PAINT.tomato)).join(''), '#fff', 7)) : '');
    },
    pizza(o) {
        const bit = (x, y, k) => k === 0 ? C(x, y, 7, '#33402f') + C(x, y, 2.800, '#f6c14a') : k === 1 ? L(`M${x - 7} ${y + 3}q7 -11 14 0`, '#2fa15f', 4.500) : P(`M${x - 8} ${y}a8 7 0 0 1 16 0h-5v7h-6v-7z`, '#fff1da', 'stroke="#c9a57a"');
        const slice = i => { const a = i * 45 * Math.PI / 180, b = a + Math.PI / 4, p = (r, t) => `${(140 + r * Math.cos(t)).toFixed(1)} ${(158 + r * Math.sin(t)).toFixed(1)}`, m = a + Math.PI / 8;
            const spots = [[84, m - .2, 0], [58, m + .12, 1], [36, m, 2], [82, m + .22, 2]].map(([r, t, k], n) => bit(140 + r * Math.cos(t), 158 + r * Math.sin(t), (k + i + n) % 3)).join('');
            return P(`M140 158L${p(110, a)}A110 110 0 0 1 ${p(110, b)}z`, '#e39a3d') + P(`M140 158L${p(97, a)}A97 97 0 0 1 ${p(97, b)}z`, '#ffcf5a') + L(`M${p(104, a + .05)}A104 104 0 0 1 ${p(104, b - .05)}`, '#f7c06b', 5) + spots + L(`M140 158L${p(110, a)}`, '#c9772d', 1.800); };
        const gone = [0, 0, 0, 1, 2, 3, 4, 4];
        return slab(38, -4, 204, 40, 6, lt(o.c, .1), 4) + R(12, 30, 256, 256, 8, dk(o.c, .45)) + R(12, 30, 256, 246, 8, o.c) + R(22, 40, 236, 228, 4, '#fdf6e8') + R(22, 40, 236, 228, 4, 'none', 'stroke="url(#wb-well)" stroke-width="7"') + C(140, 158, 112, '#f1dfbf')
            + [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i !== 7).map(i => G('g' + (gone[i] || 9), slice(i))).join('') + [[190, 96], [208, 116], [166, 82]].map(([x, y]) => C(x, y, 2.500, '#d99a44')).join('')
            + (o.kind === 'audit' ? G('p1', paper(196, 160, 106, 140, T(249, 184, 'Audit', 19, INK, 'font-weight="800"') + [['2 high', PAINT.tomato], ['4 medium', '#e08a00'], ['3 low', PAINT.mint]].map(([w, c], i) => G('p' + (i + 2), C(212, 206 + i * 26, 6, c) + T(256, 211 + i * 26, w, 15, INK, 'font-weight="600"'))).join(''), '#fff', 6))
                : disc(256, 246, 45, '#ffffff', 12) + C(256, 246, 36, '#5a3424') + C(256, 246, 36, 'url(#wb-coffee)') + G('g4', L('M240 240q8-10 16 0t16 0', '#c99b77', 4)));
    },
    plate(o) {
        return at(38, 150, steel(-5, -20, 10, 130, 5) + [-11, -4, 4, 11].map(x => steel(x - 2.500, -92, 5, 56, 2.500)).join('') + P('M-13.500 -40h27c0 18-7 20-9 30h-9c-2-10-9-12-9-30z', 'url(#wb-steel)'), -3) + at(268, 150, steel(-5, 0, 10, 110, 5) + P('M-5 4V-92c16 18 16 60 10 96z', 'url(#wb-steel)'), 3)
            + disc(152, 150, 104, '#ffffff', 10) + C(152, 150, 94, 'none', `stroke="${o.c}" stroke-width="7"`) + C(152, 150, 94, 'none', 'stroke="#fff" stroke-width="7" stroke-dasharray="3 12"') + dish(152, 150, 72, '#f4f7fa')
            + G('g1', [[0, 0], [15, 4], [-6, 14], [9, 18], [24, 16], [-2, 28], [14, 31], [27, 29]].map(([x, y]) => C(168 + x, 168 + y, 8.500, '#48b04f') + C(165 + x, 165 + y, 2.500, '#a7e39f')).join('')) + G('g2', at(118, 178, R(-22, -20, 44, 38, 6, '#a86a24', 'transform="translate(0 7)"') + R(-22, -20, 44, 38, 6, '#eeb24a') + [[-12, -8], [4, -10], [12, 4], [-6, 6]].map(([x, y]) => L(`M${x - 5} ${y}l9 3`, '#c77f22', 3)).join(''), 14))
            + G('g3', P('M112 128c-14-30 20-52 58-42c34 8 44 34 26 50c-20 16-70 20-84-8z', '#b9552a', 'transform="translate(0 7)"') + P('M112 128c-14-30 20-52 58-42c34 8 44 34 26 50c-20 16-70 20-84-8z', '#ff9166') + L('M128 116c14-16 36-18 54-6M126 132c18-14 44-14 62-2', '#ffc7ac', 5)) + G('g4', disc(142, 158, 12, '#ffe066', 3) + L('M142 149v18M134 154l16 8M134 162l16-8', '#fff7c9', 2.500))
            + G('only', T(152, 152, 'Dinner:', 26, o.c, 'font-weight="800"') + T(152, 180, 'done', 26, o.c, 'font-weight="800"'));
    },
    laptop(o) {
        const keys = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) keys.push(R(42 + i * 18.2 , 184 + j * 14, 15, 10.500, 2.500, '#44546c') + R(42 + i * 18.2, 184 + j * 14, 15, 2, 1, '#73839a'));
        return slab(30, 4, 240, 156, 14, STEEL, 5) + R(35, 9, 230, 146, 10, '#0d1628') + screen(44, 18, 212, 128, 3, page(o.kind, 44, 18, 212, 128, o)) + R(66, 160, 168, 10, 4, '#7c8a9b') + slab(16, 168, 268, 114, 16, '#dde5ed', 11) + well(36, 179, 228, 62, 6, '#26344b') + keys.join('') + well(110, 248, 80, 27, 6, '#cdd7e1')
            + (o.word ? sticky(250, 22, o.word, 7, o.c === PAINT.sun ? '#9fe3ff' : '#ffe066') : '') + tick(38, 262, 'p4', 18) + C(238, 262, 9, o.c) + C(238, 262, 9, 'url(#wb-ball)');
    },
    printer(o) {
        const jam = 'M92 150h116l-4 26l-8 10l12 14l-10 16l10 18l-14 20h-88l-12-22l9-16l-12-16l12-14l-9-10z';
        return paper(84, -4, 132, 88, '', '#fff', -3) + paper(80, 2, 134, 88) + slab(20, 66, 260, 96, 24, WHITE, 62) + R(50, 78, 200, 14, 7, '#26344b') + slab(44, 108, 118, 40, 8, o.c, 3) + T(103, 135, o.word || 'PDF', 22, o.c === PAINT.sun ? INK : '#fff', 'font-weight="800"') + G('g4', light(196, 128, PAINT.tomato, 'blink', 7)) + G('p4', light(196, 128, '#35e59b', '', 7)) + disc(238, 126, 15, '#33435c', 4)
            + R(66, 172, 168, 20, 8, '#111b2e') + G('slide', G('g4', P(jam, '#0b1636', 'opacity=".2" transform="translate(6 34)"') + P(jam, '#fff', 'transform="translate(0 28)"') + P('M96 204l100 10l12 14l-108 -8zM92 232l106 14l10 18l-108-16z', '#c9d6e4') + L('M112 200h64M110 226h50M108 258h70', '#7f90a5', 4)) + G('only', paper(90, 180, 120, 104, T(150, 212, 'Fixed', 24, PAINT.mint, 'font-weight="800"') + lines(106, 226, [88, 80, 88, 52]))));
    },
    photos(o) {
        const snap = (x, y, turn, k, n) => G('p' + n, paper(x, y, 96, 112, R(x + 8, y + 8, 80, 76, 1, ['#9bdcff', '#ffd3dd', '#ffe08a'][k]) + [P(`M${x + 8} ${y + 84}v-22l22-20l20 18l14-10l24 20v14z`, '#2fa36f') + C(x + 68, y + 26, 10, PAINT.sun), R(x + 24, y + 40, 48, 30, 5, PAINT.sun) + P(`M${x + 32} ${y + 40}l7-14h20l8 14z`, '#fff') + C(x + 34, y + 71, 8, INK) + C(x + 62, y + 71, 8, INK), P(`M${x + 8} ${y + 84}V${y + 56}h12V${y + 38}h14v18h10V${y + 26}h16v30h12v-10h16v38z`, '#4a63c8')][k], '#fff', turn));
        return snap(12, 8, -14, 0, 1) + snap(116, -8, 5, 1, 2) + snap(196, 40, 17, 2, 3) + slab(32, 118, 210, 132, 24, o.c, 20) + R(32, 146, 210, 60, 0, dk(o.c, .22), 'opacity=".55"') + slab(52, 106, 40, 16, 6, STEEL, 4) + well(176, 130, 48, 26, 6, '#eaf4ff') + P('M178 154l14-22h12l-14 22z', '#fff')
            + disc(132, 184, 56, STEEL, 8) + C(132, 184, 45, '#111b2e') + C(132, 184, 36, '#1f3563') + C(132, 184, 36, 'url(#wb-lens)') + C(132, 184, 16, '#0a1226') + C(118, 168, 9, '#fff', 'opacity=".7"') + C(147, 199, 4, '#fff', 'opacity=".45"') + (o.kind === 'mail' ? G('p4', at(236, 238, slab(-46, -32, 92, 62, 6, '#fff', 5) + L('M-44 -29L0 6L44 -29', PAINT.tomato, 4), 9)) : tick(246, 236));
    },
    thermostat(o) {
        const n = [58, 62, 66, 70, 72], tone = ['#3d8bea', '#2aa7c9', '#2fb58a', '#f3a01f', '#f0523a'];
        return disc(150, 144, 138, STEEL, 16) + C(150, 144, 138, 'url(#wb-steelr)', 'opacity=".55"') + C(150, 144, 118, '#0e1729') + n.map((v, i) => G('t' + i, C(150, 144, 100, tone[i], 'opacity=".9"') + T(150, 176, v, 88, '#fff', 'font-weight="700"') + T(150, 98, i ? 'Heating' : 'Brr', 20, '#fff'))).join('')
            + Array.from({ length: 41 }, (_, i) => `<g transform="rotate(${-135 + i * 6.75} 150 144)">${G(i < 31 ? 'p' + Math.min(4, 1 + (i / 8 | 0)) : '', R(148.8, 32, 2.6, i % 5 ? 11 : 17, 1, i < 31 ? '#fff' : '#5a6b84'))}</g>`).join('') + P('M44 72a130 130 0 0 1 132-50a190 190 0 0 0-132 50z', '#fff', 'opacity=".14"') + block(242, 238, 96, 68, o.c, 'dots', -1, 6);
    },
    house(o) {
        const wall = (x, y, w, h, c = '#ffffff') => R(x + 5, y + 7, w, h, 1, '#0b1636', 'opacity=".28"') + R(x, y, w, h, 1, dk(c, .2)) + R(x, y - 5, w, h, 1, c);
        let grid = ''; for (let i = 1; i < 14; i++) grid += `M${8 + i * 20} 14v262M12 ${10 + i * 19}h276`;
        return paper(10, 12, 280, 266, L(grid, '#ffffff', 1, 'opacity=".28"') + T(240, 262, '1:50', 15, '#fff'), PAINT.cobalt, -2)
            + R(44, 50, 128, 172, 0, '#f3dcae') + R(44, 134, 72, 88, 0, '#bfe3f5') + R(116, 134, 56, 88, 0, '#ffd3dd') + slab(58, 66, 44, 28, 6, PAINT.mint, 5) + disc(138, 82, 15, WHITE, 5) + slab(58, 160, 34, 50, 5, '#fff', 5) + R(60, 162, 30, 14, 4, '#9fd2ee') + slab(130, 172, 30, 38, 5, '#fff', 5)
            + G('p2', R(172, 92, 82, 104, 0, '#ffe6a3')) + G('p4', slab(196, 116, 40, 40, 20, o.c, 6)) + G('p3', wall(172, 86, 88, 9, o.c) + wall(251, 86, 9, 112, o.c) + wall(172, 190, 34, 9, o.c) + wall(230, 190, 30, 9, o.c)) + G('p1', L('M172 88h86v106h-86', '#fff', 3, 'stroke-dasharray="7 7"'))
            + wall(36, 42, 144, 9) + wall(36, 42, 9, 188) + wall(171, 42, 9, 60) + wall(171, 180, 9, 50) + wall(44, 128, 40, 8) + wall(110, 128, 66, 8) + wall(110, 160, 8, 66) + wall(36, 221, 50, 9) + wall(110, 221, 70, 9) + C(216, 48, 24, '#1c8f66', 'transform="translate(3 5)" opacity=".5"') + C(216, 46, 24, '#33b97f') + C(209, 39, 11, '#6fdca6') + pencil(214, 262, PAINT.sun, 78, .8);
    },
    lock(o) {
        return G('shackle', L('M96 128V84a54 54 0 0 1 108 0v44', '#6b7a8d', 26, 'transform="translate(2 4)"') + L('M96 128V84a54 54 0 0 1 108 0v44', 'url(#wb-steel)', 25) + L('M90 124V84a60 60 0 0 1 48-59', '#fff', 4, 'opacity=".75"')) + slab(54, 118, 192, 150, 30, o.c, 18) + screw(76, 140) + screw(224, 140, 6, -20) + screw(76, 246, 6, 80) + screw(224, 246, 6, 10)
            + disc(150, 186, 34, STEEL, 5) + G('turnkey', P('M150 172a10 10 0 0 1 6 18l5 18h-22l5-18a10 10 0 0 1 6-18z', '#15213a')) + slab(96, 234, 108, 25, 8, WHITE, 3) + T(150, 253, o.word || 'secure?', 17, INK, 'font-weight="700"')
            + G('p1', at(262, 208, C(0, -30, 21, 'none', 'stroke="url(#wb-steel)" stroke-width="10"') + steel(-5, -10, 10, 84, 3) + steel(5, 44, 13, 9, 1) + steel(5, 60, 17, 9, 1), -18)) + tick(52, 58);
    },
    robot(o) {
        const eye = x => dish(x, 78, 15, '#17233c') + G('p1', C(x, 78, 10, '#8ff3ff') + C(x, 78, 22, '#8ff3ff', 'opacity=".25"') + C(x - 3, 74, 3, '#fff'));
        const arm = (x, s) => cable(`M${x} 160q${s * 38} 6 ${s * 34} 44`, '#8a98aa', 17) + disc(x + s * 34, 212, 15, o.c2, 6) + C(x + s * 34, 212, 6, '#17233c');
        return L('M150 34V14', '#8a98aa', 7) + disc(150, 10, 10, PAINT.tomato, 3) + G('p4', C(150, 10, 21, PAINT.tomato, 'opacity=".3"')) + R(132, 116, 36, 22, 4, '#8a98aa') + [138, 146, 154, 162].map(x => R(x - 1, 116, 2.500, 22, 0, '#5c6a7c')).join('')
            + slab(88, 246, 42, 34, 10, '#5a6980', 9) + slab(170, 246, 42, 34, 10, '#5a6980', 9) + arm(90, -1) + G('wave', arm(210, 1)) + slab(80, 34, 140, 88, 26, o.c, 12) + disc(74, 78, 11, STEEL, 4) + disc(226, 78, 11, STEEL, 4) + eye(120) + eye(180) + R(122, 100, 56, 11, 5, '#17233c') + G('p2', [128, 138, 148, 158, 168].map((x, i) => R(x - 2, 102, 5, 7, 1, i % 2 ? PAINT.sun : '#8ff3ff')).join(''))
            + slab(78, 136, 144, 112, 20, o.c, 14) + well(96, 150, 66, 60, 10, lt(o.c, .72)) + at(129, 180, sign[o.mark || 'spark'](dk(o.c, .35)), 0, .92) + dish(192, 168, 17, '#fff') + G('dial', L('M192 168l0 -12', PAINT.tomato, 4), 'style="transform-origin:192px 168px"') + G('p3', C(184, 202, 6, PAINT.sun) + C(202, 202, 6, PAINT.mint)) + screw(94, 234, 5) + screw(206, 234, 5, 0);
    },
    keys(o) {
        const cap = (x, y, w, c, s, n) => G('key k' + n, R(x, y, w, 122, 18, dk(c, .52)) + R(x, y, w, 122, 18, 'url(#wb-side)') + R(x + 1, y + 1, w - 2, 112, 18, dk(c, .22)) + R(x + 11, y + 6, w - 22, 90, 14, c) + R(x + 11, y + 6, w - 22, 90, 14, 'url(#wb-dish)') + R(x + 12, y + 7, w - 24, 88, 13, 'none', 'stroke="url(#wb-rim)" stroke-width="2.4"') + T(x + w / 2, y + 66, s, s.length > 3 ? 34 : 42, c === PAINT.sun || c === WHITE ? INK : '#fff', 'font-weight="700"'));
        const [a, b, c, d] = o.caps || ['#', '**', '>', 'Enter'];
        return slab(2, 14, 296, 270, 26, '#33435c', 12) + well(12, 24, 276, 250, 18, '#1b283e') + cap(20, 30, 126, o.c, a, 1) + cap(154, 30, 126, WHITE, b, 2) + cap(20, 148, 98, WHITE, c, 3) + cap(126, 148, 154, o.c2, d, 4);
    },
    mail(o) {
        const edge = Array.from({ length: 13 }, (_, i) => P(`M${16 + i * 21} 252l9-14h9l-9 14z`, i % 2 ? PAINT.tomato : PAINT.cobalt)).join('');
        return P('M10 118L150 14L290 118z', '#d6e1ec') + P('M22 118L150 22L278 118z', lt(o.c, .15)) + G('letter', paper(40, 30, 220, 132, G('p2', T(150, 70, o.word || 'Hello!', 28, INK, 'font-weight="800"')) + G('p3', lines(66, 88, [168, 150, 162, 90]))))
            + slab(10, 116, 280, 140, 10, '#ffffff', 10) + edge + P('M12 120L140 208q10 7 20 0L288 120', 'none', 'stroke="#c2cfdd" stroke-width="3"') + P('M12 252l104-62M288 252l-104-62', 'none', 'stroke="#d5dfe9" stroke-width="2"') + disc(150, 196, 27, o.c, 6) + T(150, 206, '@', 30, '#fff', 'font-weight="700"') + G('p4', at(252, 34, paper(-28, -34, 56, 68, R(-22, -28, 44, 46, 1, PAINT.sky) + R(-14, -6, 28, 14, 4, PAINT.sun) + P('M-8 -6l4-8h10l5 8z', '#fff') + C(-8, 9, 4, INK) + C(8, 9, 4, INK) + T(0, 30, 'Ohio', 11)), 9));
    },
    player(o) {
        const bars = [22, 40, 30, 52, 36, 24, 44].map((h, i) => R(112 + i * 11.500, 92 - h, 7, h, 2, i % 2 ? PAINT.sun : PAINT.pink, `class="bar" style="--d:${i * -.17}s"`)).join('');
        return cable('M150 246c0 60 -112 40 -116 -20', INK, 7) + L('M34 190C14 40 90 -6 150 -6S286 40 266 190', dk(o.c2, .4), 25, 'transform="translate(2 6)"') + L('M34 190C14 40 90 -6 150 -6S286 40 266 190', o.c2, 23) + L('M30 160C22 50 90 -2 146 -2', lt(o.c2, .7), 5) + [[4, 1], [238, 0]].map(([x]) => slab(x, 134, 58, 92, 27, INK, 10) + slab(x + 9, 146, 40, 68, 19, o.c2, 5)).join('')
            + slab(88, 22, 124, 214, 22, WHITE, 12) + screen(102, 36, 96, 78, 5, G('p1', bars) + G('p2', T(150, 108, 'שיר', 15, '#fff'))) + disc(150, 176, 44, o.c, 3) + dish(150, 176, 17, WHITE) + P('M144 166l14 10l-14 10z', INK, 'transform="translate(1 0)"') + G('p3', L('M118 176a32 32 0 0 1 32-32', '#fff', 5)) + tick(214, 34);
    },
    ball(o) {
        const digit = (x, v, c) => slab(x, 34, 58, 72, 8, '#182338', 4) + v.map((n, i) => T(x + 29, 88, n, 54, c, `font-weight="700" class="t${i}"`)).join('') + R(x, 69, 58, 2, 0, '#000', 'opacity=".5"');
        return slab(14, 2, 272, 132, 16, '#1c8059', 12) + T(76, 26, 'Home', 17, '#fff', 'font-weight="600"') + T(224, 26, 'Away', 17, '#fff', 'font-weight="600"') + digit(47, [0, 1, 1, 3, 5], PAINT.sun) + digit(195, [0, 0, 2, 3, 3], PAINT.sun) + [0, 1, 2].map(i => light(150, 54 + i * 18, PAINT.tomato, 'p' + (i + 1), 5.500)).join('') + screw(28, 118) + screw(272, 118)
            + at(98, 214, slab(-14, -96, 28, 190, 14, '#eac27a', 7) + R(-14, 52, 28, 44, 8, o.c), 62) + C(214, 212, 66, '#cfd6df', 'transform="translate(0 7)"') + C(214, 212, 66, '#fffdf8') + C(214, 212, 66, 'url(#wb-ball)') + L('M166 168q34 40 4 92M262 168q-34 40-4 92', PAINT.tomato, 3) + [0, 1, 2, 3, 4, 5].map(i => { const y = 178 + i * 14, k = Math.sin((i + .4) / 6 * Math.PI) * 14; return L(`M${162 + k} ${y + 2}l12-6M${266 - k} ${y + 2}l-12-6`, PAINT.tomato, 3); }).join('');
    },
    clock(o) {
        return L('M84 262l-16 26M216 262l16 26', '#77869a', 14) + L('M118 44a34 26 0 0 1 64 0', '#8a98aa', 8) + at(88, 48, disc(0, 0, 38, o.c2, 9), -30) + at(212, 48, disc(0, 0, 38, o.c2, 9), 30) + G('ring', R(143, 22, 14, 34, 5, '#77869a')) + disc(150, 160, 122, o.c, 15) + dish(150, 160, 100, '#fffdf6') + Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 150 160)">${R(147, 68, 6, i % 3 ? 10 : 18, 2, INK)}</g>`).join('')
            + G('p3', at(150, 206, C(0, 0, 15, PAINT.sun) + Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})">${R(-2, -26, 4, 8, 2, PAINT.sun)}</g>`).join(''))) + G('hour', R(145, 104, 10, 64, 5, INK)) + G('minute', R(146.500, 82, 7, 86, 3.500, INK)) + C(150, 160, 10, PAINT.tomato) + P('M66 130a90 90 0 0 1 76-60a120 120 0 0 0-76 60z', '#0b1636', 'opacity=".05"') + tick(252, 232);
    },
    counter(o) {
        const arc = (a, b, c) => { const p = t => `${(150 + 84 * Math.cos(t * Math.PI / 180)).toFixed(1)} ${(168 + 84 * Math.sin(t * Math.PI / 180)).toFixed(1)}`; return L(`M${p(a)}A84 84 0 0 1 ${p(b)}`, c, 15, 'stroke-linecap="butt"').replace('stroke-linecap="round" ', ''); };
        const num = ['0000', '0128', '0417', '0860', '1284'];
        return slab(16, 14, 268, 252, 28, o.c, 16) + well(38, 36, 224, 148, 16, '#fffdf6') + arc(-160, -110, PAINT.mint) + arc(-108, -62, PAINT.sun) + arc(-60, -20, PAINT.tomato) + T(150, 60, o.kind === 'sql' ? 'views' : 'live', 17, '#5d6d82') + G('needle', P('M146 170L149 88h2L154 170z', INK)) + disc(150, 170, 13, INK, 3) + P('M40 40h110l-60 140H40z', '#fff', 'opacity=".35"')
            + well(88, 202, 124, 44, 8, '#111b2e') + num.map((n, k) => G('t' + k, [...n].map((d, i) => R(94 + i * 29, 207, 25, 34, 4, '#22304a') + T(106.500 + i * 29, 234, d, 27, '#fff', 'font-weight="600"')).join(''))).join('') + disc(58, 224, 17, STEEL, 5) + R(56, 209, 4, 13, 2, INK) + light(242, 214, '#35e59b', 'p1 blink', 6) + screw(242, 240, 6);
    },
    track(o) {
        const rail = d => L(d, dk(WOOD, .4), 50, 'transform="translate(0 9)" stroke-linecap="butt"') + L(d, WOOD, 50) + L(d, '#fff', 46, 'opacity=".16" transform="translate(-1 -1)"') + L(d, dk(WOOD, .3), 26) + L(d, WOOD, 16);
        const main = 'M70 296V4', limb = 'M70 226C70 170 214 190 214 130V100C214 60 214 60 214 40';
        const train = slab(-19, -34, 38, 68, 13, o.c, 12) + R(-12, -26, 24, 16, 5, '#bfe6fb') + disc(0, 10, 9, PAINT.sun, 7) + slab(-17, 46, 34, 42, 8, o.c2, 11) + C(-6, 62, 6, WOOD) + C(6, 74, 6, WOOD) + R(-3, 36, 6, 10, 2, INK);
        return rail(limb) + rail(main) + at(256, 226, slab(-34, -17, 78, 34, 8, WHITE, 5) + T(5, 6, 'main', 18, INK, 'font-weight="700"'), -4) + G('p2', at(140, 62, slab(-34, -17, 76, 34, 8, PAINT.sun, 5) + T(4, 6, o.word || 'fix', 18, INK, 'font-weight="700"'), 4)) + G('train', train) + disc(214, 40, 14, PAINT.tomato, 9) + tick(26, 40);
    },
    opened(o) {
        const chip = (x, y, w, h, s = '') => R(x - 4, y + 4, w + 8, h - 8, 1, '#c8a344') + slab(x, y, w, h, 3, '#1d2739', 4) + T(x + w / 2, y + h / 2 + 5, s, 13, '#aebfd6');
        return at(222, 164, slab(-58, -112, 116, 212, 24, o.c, 6) + R(-46, -100, 92, 188, 14, dk(o.c, .3), 'opacity=".5"') + dish(0, -74, 17, '#17233c'), 13) + slab(30, 12, 140, 260, 26, '#2c3b55', 11) + R(40, 22, 120, 240, 15, '#168060') + L('M56 60v70h30M140 40v60h-40M60 220h40v-40M146 150v60h-30', '#4fc79b', 3) + chip(56, 40, 46, 40, 'CPU') + chip(112, 56, 34, 22) + slab(56, 142, 88, 78, 8, WHITE, 6) + R(56, 142, 88, 20, 6, PAINT.sun) + T(100, 196, '3.7V', 19, INK, 'font-weight="600"') + cable('M100 142c0-18 24-10 24-34', PAINT.tomato, 6) + [54, 68, 82].map(x => R(x, 236, 9, 14, 1, '#c8a344')).join('') + G('p4', light(132, 100, '#35e59b', '', 6))
            + [[48, 32], [152, 32], [48, 252], [152, 252]].map(([x, y], i) => dish(x, y, 7, '#0c1424') + G('g' + (i + 1), screw(x, y, 9, 20 + i * 40))).join('') + [[214, 262], [238, 280], [262, 258], [282, 276]].map(([x, y], i) => G('p' + (i + 1) + ' only', screw(x, y, 8, i * 50))).join('') + driver(262, 98, PAINT.tomato, 200, .9);
    },
    clipboard(o) {
        return slab(32, 14, 224, 272, 16, o.c, 9) + paper(48, 38, 192, 234, at(82, 84, sign[o.mark || 'heart'](PAINT.tomato), 0, .72) + lines(110, 72, [104, 70], INK, 8, 17) + [0, 1, 2, 3].map(i => R(66, 120 + i * 36, 24, 24, 5, '#fff', 'stroke="#8193a8" stroke-width="3"') + G('p' + (i + 1), L(`M71 ${131 + i * 36}l7 8l14-19`, PAINT.mint, 6)) + lines(106, 124 + i * 36, [[108, 84, 100, 66][i], [70, 100, 52, 88][i]], '#b9c5d3', 5, 11)).join('')) + steel(94, 4, 100, 34, 9) + slab(116, -10, 56, 26, 11, STEEL, 5) + C(144, 3, 6, '#5a6980') + pencil(276, 176, PAINT.sun, 12, .9);
    },
    film(o) {
        const hole = i => { const a = i * Math.PI / 3; return dish(118 + 50 * Math.cos(a), 118 + 50 * Math.sin(a), 19, '#e9eff5'); };
        const strip = 'M118 222C200 236 250 196 262 300';
        return G('spin', disc(118, 118, 108, o.c, 10) + [0, 1, 2, 3, 4, 5].map(hole).join('') + disc(118, 118, 13, STEEL, 3), 'style="transform-origin:118px 118px"') + P('M96 216h196v68H96z', '#0b1636', 'opacity=".25" transform="translate(4 7)"') + R(96, 208, 198, 74, 4, '#18243a') + Array.from({ length: 12 }, (_, i) => R(102 + i * 16, 212, 8, 6, 1.500, '#eef3f8') + R(102 + i * 16, 272, 8, 6, 1.500, '#eef3f8')).join('') + [0, 1, 2, 3].map(i => R(102 + i * 48, 222, 42, 46, 3, '#fff') + G('p' + (i + 1), C(123 + i * 48, [256, 243, 234, 246][i], 9, o.c2) + L(`M${112 + i * 48} 262h22`, '#b9c5d3', 3))).join('');
    },
    washer(o) {
        return slab(34, 2, 232, 266, 20, WHITE, 18) + R(50, 16, 200, 46, 10, '#dfe8f0') + slab(60, 24, 70, 30, 6, WHITE, 3) + screen(142, 25, 60, 28, 4, ['1:00', '0:45', '0:30', '0:15', 'Done'].map((s, i) => T(172, 46, s, 18, '#8ff3ff', `class="t${i}"`)).join('')) + disc(228, 39, 13, o.c, 4) + R(226, 28, 4, 10, 2, '#fff')
            + disc(150, 164, 88, STEEL, 8) + C(150, 164, 88, 'url(#wb-steelr)', 'opacity=".5"') + C(150, 164, 68, '#16294d') + G('tumble', P('M96 176c14 30 90 40 108 0c-16-10-26 6-42-2s-38-14-66 2z', '#3e97e0', 'opacity=".7"') + at(132, 182, P('M-22 -14l10-6h14l10 6l-6 12l-6-3v22h-22v-22l-6 3z', PAINT.tomato), -20) + at(172, 186, P('M-8 -20h14v24l14 10c6 6-2 14-10 10l-18-12z', PAINT.sun), 20) + at(150, 146, P('M-14 -12h28l4 30h-13l-5-18l-5 18h-13z', PAINT.pink), 40), 'style="transform-origin:150px 164px"') + C(150, 164, 68, 'url(#wb-lens)', 'opacity=".55"') + P('M94 142a60 60 0 0 1 54-38a90 90 0 0 0-54 38z', '#fff', 'opacity=".55"') + slab(232, 146, 14, 40, 6, STEEL, 4) + sticky(252, 236, o.word || '$45', 8) + G('p4', at(60, 236, C(0, 0, 9, '#c6ecff') + C(16, -14, 6, '#c6ecff') + C(-14, -16, 12, '#e4f7ff')));
    },
};
function pencil(x, y, c, turn = 0, s = 1) {
    return at(x, y, R(-9, -80, 18, 130, 1, '#0b1636', 'opacity=".22" transform="translate(6 7)"') + R(-9, -80, 6, 126, 0, lt(c, .35)) + R(-3, -80, 6, 126, 0, c) + R(3, -80, 6, 126, 0, dk(c, .22)) + P('M-9 46h18L0 78z', WOOD) + P('M-3.200 67h6.400L0 78z', INK) + R(-9, -92, 18, 13, 0, 'url(#wb-steel)') + R(-9, -106, 18, 15, 5, PAINT.pink), turn, s);
}

// Loose things on the table, for company
export const props = {
    pencil: () => `<svg viewBox="0 0 220 220" width="200">${pencil(110, 120, PAINT.mint, 0, 1)}</svg>`,
    tape: () => `<svg viewBox="0 0 160 170" width="150">${P('M118 118l40 30l-14 18l-44-30z', '#ffd968')}${disc(76, 76, 70, PAINT.sun, 20)}${C(76, 76, 50, '#fff')}${C(76, 76, 50, 'none', 'stroke="#e9d8b4" stroke-width="7"')}${C(76, 80, 43, 'var(--mat,#dfe8ef)')}${C(76, 77, 44, 'none', 'stroke="url(#wb-well)" stroke-width="6"')}</svg>`,
    ruler: () => `<svg viewBox="0 0 420 70" width="400">${slab(4, 6, 412, 48, 5, STEEL, 5)}${Array.from({ length: 40 }, (_, i) => R(16 + i * 10, 8, 1.400, i % 5 ? 9 : 17, 0, INK)).join('')}${Array.from({ length: 7 }, (_, i) => T(66 + i * 50, 42, (i + 1) * 5, 14)).join('')}</svg>`,
    mug: () => `<svg viewBox="0 0 190 170" width="170">${L('M132 70a28 28 0 0 1 8 52', dk(PAINT.tomato, .35), 20, 'transform="translate(6 8)"')}${L('M132 62a26 26 0 0 1 4 50', PAINT.tomato, 18)}${disc(78, 78, 70, PAINT.tomato, 16)}${C(78, 78, 57, '#5a3424')}${C(78, 78, 57, 'url(#wb-coffee)')}${P('M34 60a50 50 0 0 1 40-30a70 70 0 0 0-40 30z', '#fff', 'opacity=".35"')}</svg>`,
    driver: () => `<svg viewBox="0 0 220 220" width="210">${driver(110, 118, PAINT.cobalt, 0, 1.050)}</svg>`,
    screws: () => `<svg viewBox="0 0 120 90" width="110">${screw(20, 24, 10)}${screw(58, 14, 10, 80)}${screw(46, 58, 10, -20)}${screw(96, 44, 10, 10)}</svg>`,
    note: s => `<svg viewBox="0 0 150 150" width="150">${sticky(74, 74, s, -5, '#ffe066', 1.900)}</svg>`,
};

export const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="wb-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1636" stop-opacity=".2"/></linearGradient>
<linearGradient id="wb-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1636" stop-opacity=".16"/></linearGradient>
<linearGradient id="wb-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".1" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#0b1636" stop-opacity="0"/><stop offset="1" stop-color="#0b1636" stop-opacity=".4"/></linearGradient>
<linearGradient id="wb-well" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1636" stop-opacity=".5"/><stop offset=".5" stop-color="#0b1636" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
<linearGradient id="wb-steel" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#8d9bab"/><stop offset=".22" stop-color="#f4f8fb"/><stop offset=".5" stop-color="#b8c4d0"/><stop offset=".78" stop-color="#8f9dad"/><stop offset="1" stop-color="#6d7b8c"/></linearGradient>
<radialGradient id="wb-steelr" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#cbd5df"/><stop offset="1" stop-color="#75849a"/></radialGradient>
<radialGradient id="wb-ball" cx=".32" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1636" stop-opacity=".38"/></radialGradient>
<radialGradient id="wb-dish" cx=".5" cy=".62" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#0b1636" stop-opacity=".12"/></radialGradient>
<radialGradient id="wb-lens" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#8fd0ff" stop-opacity=".75"/><stop offset=".5" stop-color="#5a6bd8" stop-opacity=".25"/><stop offset="1" stop-color="#0a1226" stop-opacity=".7"/></radialGradient>
<radialGradient id="wb-coffee" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#b27a52" stop-opacity=".8"/><stop offset="1" stop-color="#2d160d" stop-opacity=".55"/></radialGradient>
<linearGradient id="wb-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#0b1636" stop-opacity=".07"/></linearGradient>
</defs></svg>`;

// --- Which object, which mat --------------------------------------------------------
export const MATS = {
    bots: { name: 'Chat bots', c: '#2f6df0', ink: '#fff' }, sites: { name: 'Websites I built', c: '#ffcb3d', ink: INK }, start: { name: 'Start here', c: '#34bd90', ink: INK },
    phones: { name: 'Phones and texting', c: '#ff9db6', ink: INK }, shul: { name: 'For shul and home', c: '#7dcdf5', ink: INK }, locks: { name: 'Locks and loose screws', c: '#ff6a4d', ink: INK },
    apps: { name: 'Apps and AI', c: '#b9a4ff', ink: INK },
};
const W = '/img/work/';
// [subject, object, mat, details]. The first line that fits wins, so the narrow subjects come first.
const RULES = [
    [/smishing|scam|phishing/, 'phone', 'locks', { kind: 'hook', c: 'cobalt' }], [/youtube|flip.?phone/, 'phone', 'phones', { kind: 'play', c: 'cobalt' }], [/thermostat|\bnest\b/, 'thermostat', 'shul', { c: 'tomato' }],
    [/baseball|\bmlb\b|scores?\b/, 'ball', 'bots'], [/omer\b|countdown/, 'board', 'shul', { kind: 'count', frame: '#1b6b55' }], [/khal|print-ready/, 'board', 'shul', { kind: 'sheet', frame: '#7a2f3f' }], [/zmanim|luach|\bshul\b|halach/, 'board', 'shul'],
    [/architect\b|floor.?plan|planner/, 'house', 'shul', { c: 'tomato' }], [/restaurant|noshnet/, 'pizza', 'locks', { kind: 'audit', c: 'sky' }], [/dinner|catering|recipe|food/, 'plate', 'sites', { c: 'cobalt' }], [/games?\b|chess/, 'chess', 'apps', { c: 'mint' }], [/music|audio|song/, 'player', 'apps', { c: 'tomato', c2: 'cobalt' }],
    [/pdf|print/, 'printer', 'apps', { word: 'PDF', c: 'tomato' }], [/washer|laundry|spincycle/, 'washer', 'sites', { c: 'cobalt' }], [/reverse.engineer|decompil|repair/, 'opened', 'locks', { c: 'sun' }], [/locked|\bpin\b|recovery/, 'laptop', 'locks', { kind: 'pin', word: 'PIN?', c: 'sun' }],
    [/analytics|\bsql\b|statistic/, 'counter', 'apps'], [/baltimore/, 'laptop', 'sites', { img: W + 'baltcrn-700.webp', word: 'live!', c: 'tomato' }], [/every.child/, 'laptop', 'sites', { img: W + 'everychild-700.webp', word: 'ABA', c: 'cobalt' }], [/new.bridges/, 'laptop', 'sites', { img: W + 'newbridges-700.webp', word: 'intake', c: 'mint' }], [/news/, 'phone', 'phones', { kind: 'news', c: 'mint' }],
    [/healthcare|operations|office|clinic/, 'clipboard', 'sites', { c: 'cobalt' }], [/markdown.and|markdown.guide/, 'keys', 'start', { caps: ['#', '**', '- [ ]', 'Enter'], c: 'tomato' }], [/bbcode/, 'keys', 'start', { caps: ['[b]', '[i]', '[url]', '[/b]'], c: 'cobalt' }], [/using.html|html.in/, 'keys', 'start', { caps: ['<b>', '</>', '<p>', '<img>'], c: 'grape' }],
    [/photo|\bimages?\b/, 'photos', 'phones'], [/good.morning|scheduled|alarm|reminder/, 'clock', 'bots'], [/zoho|to-email|email.notif|newsletter|\bemail\b/, 'mail', 'start'],
    [/apps script web app secure|\bsecure\b|security|password/, 'lock', 'locks', { word: '/exec' }], [/routeme|google.voice/, 'phone', 'phones', { kind: 'voice' }], [/\bsms\b|text messag/, 'phone', 'phones', { kind: 'sms' }], [/google.account|without.a.phone/, 'phone', 'phones', { kind: 'signup', c: 'tomato' }],
    [/filter|moderation|moderator/, 'blocks', 'bots', { marks: ['shield', 'dots', 'tick'] }], [/webhook|callback/, 'blocks', 'bots', { marks: ['link', 'globe', 'bolt'] }], [/gemini|\bai\b.*bot|\bai\b.*groupme/, 'robot', 'bots', { mark: 'dots' }], [/scrolling|animation|video/, 'film', 'start'],
    [/live.server/, 'laptop', 'start', { kind: 'live', word: 'save|= seen', c: 'tomato' }], [/custom.domain|\bdns\b/, 'router', 'start', { word: 'yourname.com' }], [/github.pages|cloudflare.pages.*deploy|deploy.a.website/, 'router', 'start', { word: 'your-site' }], [/\bgit\b|github/, 'track', 'start'], [/visual.studio|vs.?code/, 'laptop', 'start', { kind: 'code', word: 'Ctrl+S', c: 'cobalt' }],
    [/groupme|\bbots?\b|discourse|chat/, 'blocks', 'bots'], [/\bai\b|claude|copilot|llm/, 'robot', 'apps'], [/cloudflare|hosting|server|domain|network|router/, 'router', 'sites', { word: 'blog' }], [/portfolio|website|\bcss\b|design|\bweb\b/, 'laptop', 'sites', { kind: 'site', word: 'me!' }], [/phone|android/, 'phone', 'phones', { kind: 'sms' }],
];
const BLOCKS = [['hi', 'robot', 'dots'], ['robot', 'plus', 'hi'], ['dots', 'bolt', 'tick'], ['folder', 'shield', 'plus'], ['globe', 'robot', 'spark']];
const MARKS = [[/first/, ['hi', 'robot', 'plus']], [/discourse|categor/, ['folder', 'shield', 'plus']], [/website|web data|live/, ['globe', 'robot', 'dots']], [/deploy|serverless/, ['robot', 'bolt', 'tick']]];
const HUES = ['tomato', 'sun', 'cobalt', 'mint', 'pink', 'grape', 'sky'];
const near = { bots: ['cobalt', 'sky'], sites: ['sun'], start: ['mint'], phones: ['pink'], shul: ['sky'], locks: ['tomato', 'pink'], apps: ['grape', 'pink'] };
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function thing(p) {
    const title = String(p.title || '').toLowerCase(), tags = (p.tags || []).join(' ').toLowerCase(), all = title + ' ' + tags, h = hash(p.slug);
    const [, family, mat, given = {}] = RULES.find(r => r[0].test(title)) || RULES.find(r => r[0].test(all)) || [0, ['laptop', 'clipboard', 'router'][h % 3], /tutorial|beginner/.test(tags) ? 'start' : 'sites', {}];
    const free = HUES.filter(c => !near[mat].includes(c)), pick = n => PAINT[free[(h + n) % free.length]];
    const o = { kind: '', c: pick(0), c2: pick(1), c3: pick(2), ...given };
    for (const k of ['c', 'c2', 'c3']) if (PAINT[o[k]]) o[k] = PAINT[o[k]];
    if (family === 'blocks' && !o.marks) o.marks = MARKS.find(m => m[0].test(title))?.[1] || BLOCKS[h % BLOCKS.length];
    if (family === 'counter') o.kind = /sql/.test(title) ? 'sql' : 'live';
    if (family === 'photos') o.kind = /mail/.test(title) ? 'mail' : '';
    if (family === 'robot' && !o.mark) o.mark = ['spark', 'code', 'heart', 'page'][h % 4];
    return { family, mat, o, svg: () => `<svg class="art" viewBox="0 0 300 300" aria-hidden="true" focusable="false">${draw[family](o)}</svg>`, notes: NOTES[family] };
}
// What the tag says as the post is read: at the start, then after each quarter.
const NOTES = {
    phone: ['Switching it on', 'It’s booting', 'One message in', 'Two bars left to read', 'Read and delivered'], blocks: ['One block down', 'Two blocks', 'Three blocks', 'Nearly built', 'All stacked'], router: ['Nothing plugged in', 'First cable in', 'Second cable in', 'Third cable in', 'You’re online'],
    chess: ['Your move', 'Pawn forward', 'Thinking it over', 'Knight takes pawn', 'Check!'], board: ['Warming up', 'First times are up', 'More times are up', 'Nearly the full day', 'The whole day is up'], pizza: ['Still hot', 'One slice gone', 'Two slices gone', 'Three slices gone', 'Who ate all that?'],
    plate: ['Dinner is served', 'You ate your peas', 'The kugel went next', 'Salmon’s gone', 'Dinner: done'], laptop: ['Starting up', 'Something’s on the screen', 'Halfway typed', 'Almost there', 'Saved'], printer: ['Paper jam', 'Still jammed', 'Pull gently', 'It’s moving', 'Fixed'],
    photos: ['Smile', 'One photo out', 'Two photos out', 'Three photos out', 'All delivered'], thermostat: ['58 degrees', 'Up to 62', 'Up to 66', 'Up to 70', 'A nice warm 72'], house: ['Drawing the plan', 'Marking it out', 'The floor is down', 'Walls are up', 'Moved in'],
    lock: ['Locked', 'Found the key', 'It fits', 'It turns', 'Open'], robot: ['Powered off', 'Its eyes are on', 'It’s talking', 'All systems go', 'Best friends'], keys: ['Hands on the keys', 'One key pressed', 'Two keys pressed', 'Three keys pressed', 'Enter'], mail: ['Sealed', 'Opening it', 'Dear reader', 'Nearly signed', 'Stamped and sent'],
    player: ['Press play', 'It’s playing', 'Second verse', 'Turned up', 'Encore'], ball: ['First pitch', 'One run in', 'It’s close', 'All tied up', 'Home wins'], clock: ['Very early', 'Still early', 'Getting light', 'The sun is up', 'Good morning'], counter: ['At zero', 'Counting', 'Halfway round', 'In the yellow', 'Off the chart'],
    track: ['At the station', 'Moving', 'On a branch', 'Coming back', 'Merged'], opened: ['Four screws in', 'One screw out', 'Two screws out', 'Three screws out', 'It’s open and it works'], clipboard: ['Nothing ticked', 'One ticked', 'Two ticked', 'Three ticked', 'All signed off'], film: ['Empty frames', 'One frame', 'Two frames', 'Three frames', 'It moves'], washer: ['One hour to go', '45 minutes', '30 minutes', '15 minutes', 'Clean'],
};
