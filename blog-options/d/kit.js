// The drawing kit: a few shapes and the recurring people, robots, phones and street furniture every cover is built from.
// One rule keeps the covers a set: flat planes, one light from the upper right, no outlines, colours only from the cover's palette.
const n = v => +v.toFixed(1);
export const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const r = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${rx ? ` rx="${rx}"` : ''} ${e}/>`;
export const o = (x, y, q, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q)}" fill="${f}" ${e}/>`;
export const el = (x, y, a, b, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${e}/>`;
export const l = (d, s, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
export const g = (t, ...k) => `<g transform="${t}">${k.flat(9).join('')}</g>`;
export const at = (x, y, s, ...k) => g(`translate(${n(x)} ${n(y)}) scale(${s})`, ...k);
export const fade = (v, ...k) => `<g opacity="${v}">${k.flat(9).join('')}</g>`;
export const word = (x, y, s, size, f, e = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${f}" text-anchor="middle" ${e}>${s}</text>`;
export const many = (k, fn) => Array.from({ length: k }, (_, i) => fn(i)).join('');
export const DK = 'rgba(8,10,30,.2)', LT = 'rgba(255,255,255,.2)';
export function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

export const sky = (c, u, a = c.s1, b = c.s2, h = 400) => `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` + r(-20, -20, 340, h + 20, `url(#${u}s)`);
export const beam = (u, id, d, f, a = .75, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<defs><linearGradient id="${u}${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${f}" stop-opacity="${a}"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></linearGradient></defs>` + p(d, `url(#${u}${id})`);
export const halo = (u, id, x, y, q, f, a = .7) => `<defs><radialGradient id="${u}${id}"><stop offset="0" stop-color="${f}" stop-opacity="${a}"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient></defs>` + o(x, y, q, `url(#${u}${id})`);
export const stars = (f, k = 34, bottom = 200, seed = 3) => { const q = rnd(seed); return fade(.85, many(k, () => o(q() * 300, q() * bottom, .5 + q() * 1.1, f))); };
export const moon = (x, y, q, f) => o(x, y, q, f) + o(x - q * .3, y - q * .15, q * .16, DK) + o(x + q * .25, y + q * .35, q * .22, DK) + o(x + q * .35, y - q * .4, q * .1, DK);
export const cloud = (x, y, s, f, sh = DK) => at(x, y, s, p('M-50 14a16 16 0 0 1-2-32 24 24 0 0 1 40-14 30 30 0 0 1 50 12 17 17 0 0 1 12 34z', f), p('M-50 14a16 16 0 0 1-15-13q30 8 60 2t58-3q-1 12-5 14z', sh));
export const hills = (y, f, a = 14, k = 0) => p(`M-10 ${y}q50 ${-a} 100 ${-a * .3}t110 ${-a * .4 + k}t120 ${a * .2}V420H-10z`, f);
export const cone = (x, y, s, f) => at(x, y, s, p('M0-60l12 22h-6l10 18h-6l11 20h-42l11-20h-6l10-18h-6z', f), p('M0-60l12 22h-6l10 18h-6l11 20h-21z', DK));
export const ball = (x, y, s, f, t) => at(x, y, s, r(-2, -26, 4, 26, t), o(0, -38, 20, f), p('M0-58a20 20 0 0 1 0 40q10-20 0-40z', DK));

// A block of flats with lit windows.
export function block(x, y, w, h, f, win, seed = 1, cw = 5, ch = 7) {
    const q = rnd(seed), cols = Math.floor((w - 6) / (cw * 2)), rows = Math.floor((h - 8) / (ch * 1.9)), ox = (w - cols * cw * 2 + cw) / 2; let s = '';
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (q() > .45) s += `M${n(x + ox + j * cw * 2)} ${n(y - h + 8 + i * ch * 1.9)}h${cw}v${ch}h${-cw}z`;
    return r(x, y - h, w, h, f) + p(s, win) + r(x, y - h, w * .3, h, DK);
}
// Cleveland from the lake: Terminal Tower, Key Tower and the rest.
export const town = (y, f, win, s = 1, x = 0) => at(x, y, s,
    p('M-20 0v-28h26v-14h22v20h20v-36h24v24h18v-14h20v-26h10v26h8v48h20v-60h4v-22h5v-16h4v-14h6l3-16 3 16h6v14h4v16h5v22h4v30h12v-70h5v-14h6v-8h4l5-18 5 18h4v8h6v14h5v100h14v-44h24v18h20v-30h16v36h30v-20h30v40z', f),
    win ? p('M12-34h3v4h-3zM19-34h3v4h-3zM54-50h3v4h-3zM54-40h3v4h-3zM64-50h3v4h-3zM64-28h3v4h-3zM102-40h3v4h-3zM110-30h3v4h-3zM141-52h2v4h-2zM147-60h2v4h-2zM153-44h2v4h-2zM147-36h2v4h-2zM141-24h2v4h-2zM141-76h2v6h-2zM146-76h2v6h-2zM151-76h2v6h-2zM182-90h2v4h-2zM188-80h2v4h-2zM194-90h2v4h-2zM182-66h2v4h-2zM194-58h2v4h-2zM188-46h2v4h-2zM182-34h2v4h-2zM194-28h2v4h-2zM222-34h3v4h-3zM230-26h3v4h-3zM266-44h3v4h-3zM266-30h3v4h-3z', win) : '');

// People: seen from a little distance, a coat, a hat, no face. x,y is where the feet stand.
export const man = (x, y, s, coat, c, { arm = '', scarf = c.a, hat = c.k, legs = c.k, flip = 1 } = {}) => g(`translate(${x} ${y}) scale(${s * flip} ${s})`,
    p('M-10-44h20l2 40 5 1v3h-14l-2-34-3 34h-14v-3l5-1z', legs), p('M-12-78q12-7 24 0l7 48q-19 6-38 0z', coat), p('M2-81q8 0 10 3l7 48q-8 3-15 3z', DK), l('M-9-72q-8 14-6 28', coat, 8),
    arm ? l(arm, coat, 8) : l('M10-72q8 14 6 28', coat, 8), r(-8, -83, 16, 7, scarf, 3), p('M-8-78h6l-2 20h-6z', scarf), o(0, -91, 8, c.skin), p('M-8-90a8 8 0 0 0 16 0q-3 11-8 12t-8-12z', c.hair), el(0, -96, 14, 2.8, hat), p('M-9-96l2-11q7-4 14 0l2 11z', hat), r(-9, -99.500, 18, 3, scarf));
export const woman = (x, y, s, coat, c, { flip = 1, arm = '' } = {}) => g(`translate(${x} ${y}) scale(${s * flip} ${s})`,
    p('M-6-16h4l-1 14 5 1v1h-9zM3-16h4l0 14 5 1v1h-9z', c.k), p('M-10-76q10-6 20 0l12 62q-22 6-44 0z', coat), p('M2-79q6 0 8 3l12 62q-8 3-16 3z', DK), l('M-8-70q-9 14-4 28', coat, 7), arm ? l(arm, coat, 7) : l('M8-70q9 14 4 28', coat, 7), o(0, -87, 8, c.skin), p('M-9-84q-3-14 9-14t9 13q1 9-3 12-2-10-7-16-5 3-8 5z', c.hair));
export const child = (x, y, s, coat, c, { flip = 1, arm = '' } = {}) => g(`translate(${x} ${y}) scale(${s * flip} ${s})`,
    p('M-7-22h14l1 19 4 1v2h-10l-2-16-2 16h-10v-2l4-1z', c.k), p('M-9-46q9-6 18 0l3 26q-12 4-24 0z', coat), p('M2-49q5 0 7 3l3 26q-5 2-9 2z', DK), arm ? l(arm, coat, 6) : l('M8-42q6 8 4 16', coat, 6), l('M-8-42q-6 8-4 16', coat, 6), o(0, -57, 9, c.skin), p('M-9-57a9 9 0 0 1 18-1q-9-5-18 1z', c.hair), p('M-5-65q5-4 10 0l1 2h-12z', coat));

// The robot: tin, polite, a bit old-fashioned. x,y is where its feet stand.
export const robot = (x, y, s, f, c, { arms = 'M-22-50q-14 8-12 26M22-50q14 8 12 26', flip = 1, eye = c.a, legs = true } = {}) => g(`translate(${x} ${y}) scale(${s * flip} ${s})`,
    legs ? p('M-14-20h9v14h4v6h-18v-6h5zM5-20h9v14h5v6h-18v-6h4z', c.k) : '', l(arms, f, 7), p('M-20-56q20-6 40 0l5 38h-50z', f), p('M4-58q10 0 16 2l5 38h-15z', DK), r(-11, -46, 22, 14, c.k, 3), o(-5, -39, 2.500, c.a), o(3, -39, 2.500, c.b),
    r(-6, -64, 12, 8, c.k), l('M0-94v-10', c.k, 2.500), o(0, -106, 4, eye), r(-22, -94, 44, 32, f, 9), p('M6-94h7q9 0 9 9v14q0 9-9 9h-9z', DK), r(-16, -86, 32, 13, c.k, 6), o(-7, -79.500, 3.400, eye), o(7, -79.500, 3.400, eye), r(-26, -84, 4, 12, c.k, 2), r(22, -84, 4, 12, c.k, 2));

// The yellow car from the site's street. It hides on some covers. x,y is under the middle of the car.
export const car = (x, y, s, c, flip = 1) => `<g data-car="1" transform="translate(${x} ${y}) scale(${s * flip} ${s})">` + p('M-62-10v-9q0-10 11-12l16-3 14-18q3-4 9-4h26q6 0 10 4l15 18 14 3q9 2 9 12v9q0 3-3 3H-59q-3 0-3-3z', '#ffc62b') + p('M-62-14v4q0 3 3 3H59q3 0 3-3v-4z', '#d18c00') + p('M-26-34l11-14h13v14zM3-34v-14h12q4 0 6 3l9 11z', '#17243b') + o(-36, -7, 9, '#17243b') + o(35, -7, 9, '#17243b') + o(-36, -7, 3.600, '#dfe7ee') + o(35, -7, 3.600, '#dfe7ee') + r(56, -25, 6, 6, '#fff6d8', 2) + '</g>';

export const bubble = (x, y, w, h, f, side = 1, k = '') => g(`translate(${x} ${y})`, p(`M12 0h${w - 24}q12 0 12 12v${h - 24}q0 12-12 12${side > 0 ? `h${-(w - 46)}l-14 14 2-14` : `l2 14-14-14h${-(w - 38)}`}h${side > 0 ? -10 : 0}q-12 0-12-12v${-(h - 24)}q0-12 12-12z`, f), k);
export const dots = (x, y, f, q = 3.500, gap = 12) => o(x - gap, y, q, f) + o(x, y, q, f) + o(x + gap, y, q, f);
export const envelope = (x, y, w, f, c, t = 0, seal = c.b) => g(`translate(${x} ${y}) rotate(${t}) scale(${w / 100})`, r(-50, -32, 100, 64, f, 3), p('M-50-29q0-3 3-3h94q3 0 3 3L0 12z', DK), p('M-50-31L0 6l50-37z', f), o(0, 4, 8, seal));
export const photo = (x, y, s, c, t = 0, kind = 0) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, r(-24, -28, 48, 58, c.w, 2), r(-20, -24, 40, 38, [c.s2, c.b, c.m, c.a][kind % 4]), [p('M-20 14V4l12-14 10 12 8-7 10 11v8z', c.d) + o(9, -13, 5, c.w), p('M-20 14v-8q20-12 40 0v8z', c.k) + o(0, -8, 8, c.w), p('M-14 14V-4L0-16 14-4v18z', c.w) + r(-4, 2, 8, 12, c.k), p('M-20 14q10-22 20-10t20-6v16z', c.d)][kind % 4]);
export const lamp = (x, y, h, f, glow) => l(`M${x} ${y}V${y - h}`, f, 4) + p(`M${x - 6} ${y}h12l-3-12h-6z`, f) + p(`M${x - 9} ${y - h}h18l-3-16h-12z`, glow) + p(`M${x - 8} ${y - h - 16}h16l-8-8z`, f) + r(x - 10, y - h, 20, 3, f);

// An open flip phone, front on. x,y is the hinge.
export const flip = (x, y, s, f, c, screen = c.l, inside = '') => at(x, y, s, r(-36, -92, 72, 90, f, 12), p('M10-92h14q12 0 12 12v66q0 12-12 12h-20z', DK), r(-28, -83, 56, 68, screen, 4), inside, r(-32, -4, 64, 9, c.k, 4), r(-36, 3, 72, 96, f, 12), p('M10 3h14q12 0 12 12v72q0 12-12 12h-20z', DK), r(-14, 12, 28, 16, c.k, 7), r(-6, 16, 12, 8, f, 4), r(-30, 14, 12, 8, c.b, 3), r(18, 14, 12, 8, c.a, 3), many(12, i => r(-29 + (i % 3) * 21, 36 + Math.floor(i / 3) * 14, 16, 9, c.w, 3)));
export const laptop = (x, y, s, f, c, screen, inside = '') => at(x, y, s, r(-62, -84, 124, 80, f, 6), r(-56, -78, 112, 68, screen, 2), inside, p('M-74 0l12-6h124l12 6v3q0 4-5 4h-138q-5 0-5-4z', f), p('M-74 1h148v2q0 4-5 4h-138q-5 0-5-4z', DK));
export const house = (x, y, s, wall, roof, c, win = c.a) => at(x, y, s, r(-30, -40, 60, 40, wall), p('M8-40h22v40h-14z', DK), p('M-38-38L0-70l38 32z', roof), p('M0-70l38 32H10z', DK), r(16, -72, 8, 20, roof), r(-20, -28, 14, 14, win), r(4, -26, 13, 26, c.k, 1), o(14, -13, 1.300, win));
export const plant = (x, y, s, pot, leaf) => at(x, y, s, l('M0-14Q-2-30-12-40M0-14Q0-36 4-48M0-14Q4-28 16-34', leaf, 2.500), p('M-12-40q-14 0-14-14 14 0 14 14zM4-48q-10-8-4-20 12 6 4 20zM16-34q0-14 16-14-2 14-16 14z', leaf), p('M-12-16h24l-4 16h-16z', pot), p('M3-16h9l-4 16h-6z', DK));
