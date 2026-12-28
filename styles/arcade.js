// Arcade: a big plastic handheld whose cartridges are the projects. Everything on its screen is drawn here, pixel by pixel.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { ink: '#2b0f38', plum: '#5b2a78', violet: '#a77fd0', white: '#fffdf9', sky: '#7fd6ee', pale: '#d3f3f7', blue: '#2f7fd6', navy: '#1f2f7a', green: '#36a563', lime: '#b4df4a', yellow: '#ffdf4a', orange: '#ff8a1f', red: '#e8384f', pink: '#ffa3b8', brown: '#8a4b2c', sand: '#f4cd92', grey: '#b9b4c9' };
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = (tag, cls, html = '') => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; return n; };
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// --- Pixel drawing ---------------------------------------------------------------
function board(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return x; }
function hard(x) { // no half-transparent pixels
    const d = x.getImageData(0, 0, x.canvas.width, x.canvas.height);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 118 ? 255 : 0;
    x.putImageData(d, 0, 0); return x;
}
// Font sizes are the ones at which each font's own grid lands on whole pixels.
const F = { text: '18.6667px "Jersey 10"', big: '27px "Jersey 15"' };
let words = new Map();
function word(s, font, color) {
    const key = font + color + s; let c = words.get(key); if (c) return c;
    if (words.size > 500) words.clear();
    const m = board(1, 1); m.font = font; const w = Math.max(1, Math.ceil(m.measureText(s).width)), size = parseFloat(font), x = board(w + 2, Math.ceil(size * 1.3));
    x.font = font; x.textBaseline = 'alphabetic'; x.fillText(s, 1, Math.round(size)); hard(x); // drawn in black, then coloured: light text is smoothed differently and would lose its pixels
    x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w + 2, size * 2); c = x.canvas; c.base = Math.round(size); words.set(key, c); return c;
}
// y is the line the letters stand on
function text(x, s, px, py, color = C.ink, font = F.text, align = 'left', back) {
    const w = word(s, font, color), left = Math.round(align === 'center' ? px - w.width / 2 : align === 'right' ? px - w.width : px), top = Math.round(py - w.base);
    if (back) { const b = word(s, font, back); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 2], [1, 2], [-1, 1]]) x.drawImage(b, left + i, top + j); }
    x.drawImage(w, left, top); return w.width;
}
const wide = (s, font) => word(s, font, C.ink).width;
function lines(s, font, max) { const out = []; let l = ''; for (const w of s.split(' ')) { if (l && wide(l + ' ' + w, font) > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } return [...out, l]; }

function sprite(size, draw) {
    const x = board(size, size), t = board(size, size);
    const put = (color, path) => { t.clearRect(0, 0, size, size); t.fillStyle = t.strokeStyle = color; t.beginPath(); path(t); x.drawImage(hard(t).canvas, 0, 0); };
    draw({
        r: (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); },
        e: (c, a, b, rx, ry = rx) => put(c, t => { t.ellipse(a, b, rx, ry, 0, 0, 7); t.fill(); }),
        p: (c, ...n) => put(c, t => { for (let i = 0; i < n.length; i += 2) t.lineTo(n[i], n[i + 1]); t.fill(); }),
        l: (c, w, ...n) => put(c, t => { t.lineWidth = w; for (let i = 0; i < n.length; i += 2) t.lineTo(n[i], n[i + 1]); t.stroke(); }),
        cut: (a, b, w, h) => x.clearRect(a, b, w, h),
        t: (s, a, b, c, f = F.text) => text(x, s, a, b, c, f, 'center'),
    });
    const s = x.getImageData(0, 0, size, size), o = x.createImageData(size, size), on = (a, b) => a >= 0 && b >= 0 && a < size && b < size && s.data[(b * size + a) * 4 + 3];
    for (let b = 0; b < size; b++) for (let a = 0; a < size; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) o.data.set([43, 15, 56, 255], (b * size + a) * 4);
    t.putImageData(o, 0, 0); x.drawImage(t.canvas, 0, 0); return x.canvas;
}
const ART = {
    aba: g => { g.e(C.yellow, 26, 22, 20); g.p(C.red, 4, 30, 8, 25, 16, 24, 21, 15, 35, 15, 41, 24, 47, 26, 47, 37, 4, 37); g.p(C.pale, 19, 24, 23, 18, 27, 18, 27, 24); g.p(C.pale, 30, 18, 34, 18, 37, 24, 30, 24); g.r('#ff7a86', 6, 27, 38, 2); g.r(C.yellow, 4, 30, 4, 3); for (const x of [14, 37]) { g.e(C.ink, x, 38, 6); g.e(C.grey, x, 38, 3); } },
    silver: g => { g.r('#dcebfa', 3, 3, 16, 20); g.r(C.sky, 5, 5, 12, 16); g.r(C.white, 10, 5, 2, 16); g.r(C.white, 5, 12, 12, 2); g.e('#8fb4dc', 28, 19, 13, 12); g.r('#8fb4dc', 15, 19, 26, 16); g.e('#6f97c6', 12, 29, 5, 6); g.e('#6f97c6', 44, 29, 4, 6); g.r('#6f97c6', 7, 29, 10, 11); g.r('#6f97c6', 39, 29, 9, 11); g.r('#b9d3ee', 17, 28, 22, 7); g.r('#6f97c6', 17, 35, 22, 6); g.e(C.white, 28, 22, 7, 5); g.r(C.brown, 10, 41, 3, 5); g.r(C.brown, 41, 41, 3, 5); },
    music: g => { g.e(C.ink, 22, 27, 20); g.e('#4c3560', 22, 27, 17); g.e(C.ink, 22, 27, 15); g.e('#4c3560', 22, 27, 12); g.e(C.ink, 22, 27, 10); g.e(C.red, 22, 27, 8); g.e(C.yellow, 22, 27, 2.5); g.l(C.white, 2, 11, 16, 15, 20); g.p(C.yellow, 32, 5, 46, 1, 46, 8, 32, 12); g.r(C.yellow, 32, 6, 3, 21); g.r(C.yellow, 43, 4, 3, 18); g.e(C.yellow, 30, 27, 5, 4); g.e(C.yellow, 41, 22, 5, 4); },
    shul: g => { g.p('#c9a36a', 24, 1, 46, 15, 2, 15); g.r(C.sand, 4, 15, 40, 30); g.r('#c9a36a', 4, 15, 40, 3); g.e(C.white, 24, 10, 3); for (const x of [8, 32]) { g.e(C.navy, x + 4, 25, 4); g.r(C.navy, x, 25, 8, 12); g.r(C.sky, x + 1, 27, 2, 9); g.r(C.yellow, x + 5, 27, 2, 9); } g.e(C.brown, 24, 30, 6); g.r(C.brown, 18, 30, 12, 15); g.r('#6d3820', 23, 28, 2, 17); g.r(C.yellow, 21, 37, 1, 2); g.r(C.yellow, 26, 37, 1, 2); g.r('#a8864f', 2, 44, 44, 3); },
    video: g => { g.r(C.ink, 5, 18, 38, 27); g.r(C.navy, 7, 20, 34, 23); g.p(C.white, 4, 11, 40, 2, 42, 9, 6, 18); for (let i = 0; i < 4; i++) g.p(C.ink, 9 + i * 9, 9.8 - i * 2.3, 13 + i * 9, 8.8 - i * 2.3, 16 + i * 9, 15.5 - i * 2.3, 12 + i * 9, 16.5 - i * 2.3); g.e(C.orange, 24, 32, 9); g.p(C.white, 21, 27, 21, 37, 30, 32); },
    dinner: g => { g.l(C.white, 2, 17, 10, 15, 7, 18, 4, 16, 1); g.l(C.white, 2, 31, 10, 29, 7, 32, 4, 30, 1); g.e(C.grey, 24, 35, 18, 19); g.cut(0, 36, 48, 12); g.r('#8e88a3', 6, 32, 36, 4); g.p(C.white, 12, 27, 15, 21, 20, 18, 17, 24, 15, 29); g.e(C.yellow, 24, 15, 3); g.r(C.red, 2, 36, 44, 4); g.r(C.white, 5, 40, 38, 5); },
    handy: g => { g.l(C.orange, 7, 13, 45, 28, 16); g.l('#ffb566', 2, 12, 43, 27, 15); g.p(C.grey, 14, 6, 32, 6, 44, 15, 40, 24, 30, 17, 16, 14, 10, 18, 6, 12); g.p('#8e88a3', 16, 13, 30, 17, 40, 24, 42, 20, 32, 14, 16, 10); g.r(C.yellow, 34, 32, 4, 12); g.r(C.yellow, 30, 36, 12, 4); },
    news: g => { g.r(C.grey, 8, 8, 36, 36); g.r(C.white, 4, 4, 36, 40); g.r(C.red, 8, 8, 28, 6); g.r(C.blue, 8, 18, 12, 11); g.e(C.yellow, 15, 23, 3); for (const y of [18, 22, 26]) g.r(C.ink, 23, y, 13, 2); for (const y of [33, 37]) g.r(C.ink, 8, y, 28, 2); g.r(C.white, 11, 10, 22, 2); },
    kollel: g => { g.p('#7d1f2e', 2, 12, 24, 16, 46, 12, 46, 42, 24, 46, 2, 42); g.p(C.white, 5, 8, 23, 13, 23, 41, 5, 37); g.p(C.white, 25, 13, 43, 8, 43, 37, 25, 41); for (const y of [15, 20, 25, 30]) { g.l(C.violet, 2, 9, y, 20, y + 3); g.l(C.violet, 2, 28, y + 3, 39, y); } g.r(C.yellow, 31, 8, 4, 16); g.p(C.yellow, 31, 24, 35, 24, 35, 28, 33, 26, 31, 28); },
    led: g => { g.p(C.plum, 24, 2, 47, 20, 1, 20); g.r(C.blue, 6, 20, 36, 26); g.r('#2468b4', 6, 20, 36, 3); g.r(C.yellow, 10, 27, 9, 9); g.r(C.ink, 14, 27, 1, 9); g.r(C.ink, 10, 31, 9, 1); g.r(C.ink, 22, 23, 23, 15); g.t('247', 34, 36, C.yellow); g.r(C.brown, 26, 40, 10, 6); },
    games: g => { g.r(C.white, 2, 34, 44, 12); for (let i = 0; i < 6; i++) g.r(i % 2 ? C.plum : C.white, 2 + i * 7.4 | 0, 34, 8, 6); for (let i = 0; i < 6; i++) g.r(i % 2 ? C.white : C.plum, 2 + i * 7.4 | 0, 40, 8, 6); g.e(C.yellow, 16, 9, 6); g.p(C.yellow, 12, 14, 20, 14, 23, 32, 9, 32); g.r(C.yellow, 9, 14, 14, 3); g.r(C.orange, 7, 31, 18, 5); g.e(C.red, 36, 33, 9, 5); g.e('#ff6d7e', 36, 28, 9, 5); g.e(C.red, 36, 28, 5, 2.5); },
    tools: g => { g.l(C.ink, 4, 16, 15, 16, 8, 32, 8, 32, 15); g.l(C.grey, 3, 10, 18, 10, 4); g.p(C.yellow, 7, 2, 13, 2, 12, 10, 8, 10); g.r(C.red, 3, 16, 42, 12); g.r('#b9203a', 3, 28, 42, 17); g.r('#ff7a86', 3, 16, 42, 2); g.r(C.yellow, 19, 24, 10, 9); g.r(C.ink, 22, 27, 4, 3); },
    jtech: g => { g.r(C.ink, 5, 3, 20, 20); g.r(C.sky, 8, 6, 14, 12); g.r(C.pale, 8, 6, 5, 5); g.r(C.plum, 5, 24, 20, 21); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) g.r(C.white, 8 + x * 5, 27 + y * 4, 3, 2); g.r(C.white, 23, 7, 23, 15); g.p(C.white, 28, 21, 36, 21, 28, 28); for (const x of [28, 33, 38]) g.r(C.red, x, 13, 3, 3); },
    filter: g => { g.p(C.green, 24, 2, 43, 8, 42, 26, 36, 38, 24, 46, 12, 38, 6, 26, 5, 8); g.p('#5fc988', 24, 2, 24, 46, 12, 38, 6, 26, 5, 8); g.p(C.white, 12, 13, 36, 13, 27, 25, 27, 35, 21, 32, 21, 25); g.r(C.yellow, 12, 13, 24, 3); },
    lot: g => { g.r(C.white, 6, 6, 36, 38); g.r(C.pale, 10, 10, 28, 22); g.t('?', 25, 28, C.plum, F.big); g.r(C.grey, 10, 36, 28, 3); },
};
const PATTERNS = [
    (x, w, h, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); const t = board(w, h); t.fillStyle = b; for (let i = 0; i < 12; i++) { t.beginPath(); t.moveTo(w / 2, h * .42); const r = i * Math.PI / 6; t.lineTo(w / 2 + 200 * Math.cos(r), h * .42 + 200 * Math.sin(r)); t.lineTo(w / 2 + 200 * Math.cos(r + .26), h * .42 + 200 * Math.sin(r + .26)); t.fill(); } x.drawImage(hard(t).canvas, 0, 0); },
    (x, w, h, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; const top = h * .5 | 0; for (let y = top; y < h; y++) { const d = 60 / (y - top + 4), row = Math.floor(d * 3); for (let i = 0; i < w; i++) if ((Math.floor((i - w / 2) * d / 14 + 100) + row) % 2) x.fillRect(i, y, 1, 1); } for (let i = 0; i < 4; i++) x.fillRect(0, top - 4 - i * i * 3 - i * 4, w, 3 - (i > 1)); },
    (x, w, h, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if ((y + Math.round(3 * Math.sin(i / 6))) % 14 < 6 && y + Math.round(3 * Math.sin(i / 6)) >= 0) x.fillRect(i, y, 1, 1); },
    (x, w, h, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if ((i + y) % 20 < 9) x.fillRect(i, y, 1, 1); },
    (x, w, h, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let j = 0; j * 8 < h + 8; j++) for (let i = 0; i * 8 < w + 8; i++) { const r = Math.round(j * 8 / h * 5), px = i * 8 + (j % 2) * 4 - r / 2 | 0; if (r) { x.fillRect(px, j * 8 - r / 2 + 1 | 0, r, r - 2 || 1); x.fillRect(px + 1, j * 8 - r / 2 | 0, Math.max(1, r - 2), r); } } },
];
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? 60 * (M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
// The two strongest hues in a project's picture colour its box and its cartridge.
function hues(img, name) {
    const bins = Array(12).fill(0);
    if (img) { const x = board(48, 30); x.imageSmoothingEnabled = true; x.drawImage(img, 0, 0, 48, 30); const d = x.getImageData(0, 0, 48, 30).data; for (let i = 0; i < d.length; i += 4) { const [h, s, l] = hsl(d[i], d[i + 1], d[i + 2]); if (s > .25 && l > .12 && l < .92) bins[Math.round(h / 30) % 12] += s * (1 - Math.abs(2 * l - 1)); } }
    const n = hash(name), far = (i, j) => Math.min((i - j + 12) % 12, (j - i + 12) % 12), rank = bins.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]);
    const one = rank[0][0] > 4 ? rank[0][1] : n % 12, two = rank.find(([v, i]) => v > 1.5 && far(i, one) > 1)?.[1] ?? (one + 5) % 12;
    return [one * 30, two * 30];
}
const tone = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
function cover(x, name, art, [h1, h2], seed) {
    const w = x.canvas.width, h = x.canvas.height, tall = h > w, rows = lines(name, F.text, w - 8), foot = rows.length * 14 + 7;
    PATTERNS[seed % 5](x, w, h, tone(h1, 82, 70), tone(h1, 78, 60));
    if (art) { const px = tall ? (w - 48) / 2 | 0 : w - 56, py = tall ? Math.max(3, (h - foot - 48) / 2 | 0) : (h - 48) / 2 | 0; x.globalAlpha = .28; x.fillStyle = C.ink; x.beginPath(); x.fillRect(px + 6, py + 47, 40, 2); x.globalAlpha = 1; x.drawImage(art, px, py); }
    if (tall) { x.fillStyle = tone(h2, 70, 26); x.fillRect(0, h - foot, w, foot); x.fillStyle = tone(h2, 90, 66); x.fillRect(0, h - foot, w, 2); rows.forEach((l, i) => text(x, l, w / 2, h - foot + 15 + i * 14, C.white, F.text, 'center')); }
    else lines(name, F.text, w - (art ? 68 : 16)).forEach((l, i, all) => text(x, l, 9, h / 2 + 6 - (all.length - 1) * 8 + i * 16, C.white, F.text, 'left', C.ink));
}

// --- Sound: silent until the switch is moved ----------------------------------------
let audio, loud = false;
function beep(f, len = .09, type = 'square', vol = .045, when = 0) {
    if (!loud) return; const t = audio.currentTime + when, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}
const SCALE = [0, 293.7, 329.6, 370, 392, 440, 493.9, 554.4, 587.3];

// --- Best scores live in this browser only ------------------------------------------
let best = {}; try { best = JSON.parse(localStorage.getItem('sk_arcade_best')) || {}; } catch { /* storage blocked */ }
function keep(id, n) { const top = n > (best[id] || 0); if (top) { best[id] = n; try { localStorage.setItem('sk_arcade_best', JSON.stringify(best)); } catch { /* kept for this visit only */ } } return top; }

// --- Mini-game one: catch the house number, digit by digit, to light its sign --------
function numbers(W, H) {
    const pick = () => Math.floor(Math.random() * 10), street = () => { const n = [1 + Math.floor(Math.random() * 9), pick(), pick()]; if (made > 1) n.push(pick()); return n; };
    let made = 0, time = 45, score = 0, bulbs = 3, x = W / 2, aim = null, want = street(), got = 0, drops = [], wait = .4, glow = 0, step = 0, say = ''; let sayFor = 0;
    const floor = H - 17, G = { id: 'numbers', name: 'Light the number' };
    G.point = px => { aim = px; };
    G.press = () => { aim = null; };
    G.tick = (dt, held) => {
        time -= dt; glow = Math.max(0, glow - dt); sayFor -= dt; const v = W * .95 * dt, was = x;
        if (held.left) x -= v; if (held.right) x += v; if (aim !== null) x += clamp(aim - x, -v * 2, v * 2);
        x = clamp(x, 14, W - 14); if (Math.abs(x - was) > .1) step += dt * 10;
        if (glow > 0) { if (glow < .05) { made++; want = street(); got = 0; drops = []; glow = 0; } }
        else if ((wait -= dt) < 0) { wait = Math.max(.42, .85 - made * .06); const n = Math.random() < .5 && !drops.some(d => d.n === want[got]) ? want[got] : pick(); let px, tries = 0; do px = 14 + Math.random() * (W - 28); while (tries++ < 6 && drops.some(d => d.y < 40 && Math.abs(d.x - px) < 24)); drops.push({ n, x: px, y: 6, v: H * (.34 + Math.min(.3, made * .035)) }); }
        for (const d of drops) {
            d.y += d.v * dt;
            if (d.y > floor - 30 && d.y < floor - 8 && Math.abs(d.x - x) < 19) {
                d.y = 999;
                if (d.n === want[got]) { got++; score += 10; beep(SCALE[1 + got * 2] || 587, .12); if (got === want.length) { score += 30; glow = 1.1; say = 'It’s lit!'; sayFor = 1; [5, 7, 8].forEach((n, i) => beep(SCALE[n], .16, 'square', .045, i * .09)); } }
                else { bulbs--; say = 'Wrong number'; sayFor = .9; beep(110, .25, 'sawtooth'); }
            }
        }
        drops = drops.filter(d => d.y < floor);
        return time <= 0 || bulbs <= 0;
    };
    G.score = () => score; G.note = () => `You lit ${made + (glow > 0)} ${made + (glow > 0) === 1 ? 'house' : 'houses'}`;
    G.draw = c => {
        const lit = glow > 0; c.fillStyle = C.navy; c.fillRect(0, 0, W, H); c.fillStyle = '#34489c'; c.fillRect(0, H * .45 | 0, W, H); c.fillStyle = '#5e62b5'; c.fillRect(0, H * .68 | 0, W, H);
        c.fillStyle = C.white; for (let i = 0; i < 26; i++) c.fillRect(i * 53 % W, 20 + i * 37 % (H * .4 | 0), 1, 1);
        for (let i = 0; i < 7; i++) { const w = 26, px = i * 41 - 14, h = 22 + i * 17 % 16; c.fillStyle = '#263582'; c.fillRect(px, floor - h, w, h); for (let k = 0; k < 9; k++) c.fillRect(px + k, floor - h - k * .7 - 1 | 0, w - 2 * k, 1); if (i < made) { c.fillStyle = C.yellow; c.fillRect(px + 6, floor - h + 8, 5, 5); c.fillRect(px + 15, floor - h + 8, 5, 5); } }
        const hw = 92, hx = W / 2 - hw / 2 | 0, hy = floor - 62; c.fillStyle = '#c2476a'; c.fillRect(hx, hy, hw, 62); c.fillStyle = '#a5365a'; for (let y = 5; y < 62; y += 6) c.fillRect(hx, hy + y, hw, 1);
        c.fillStyle = C.ink; for (let k = 0; k < 20; k++) c.fillRect(hx - 8 + k * 2.6 | 0, hy - k, hw + 16 - k * 5.2 | 0, 1); c.fillStyle = lit ? C.yellow : '#3d2352'; c.fillRect(hx + 8, hy + 36, 15, 17); c.fillRect(hx + hw - 23, hy + 36, 15, 17); c.fillStyle = C.white; c.fillRect(hx + 15, hy + 36, 1, 17); c.fillRect(hx + hw - 16, hy + 36, 1, 17); c.fillStyle = C.ink; c.fillRect(hx + 36, hy + 34, 20, 28); c.fillStyle = '#3fb5a8'; c.fillRect(hx + 38, hy + 36, 16, 26);
        const sw = want.length * 17 + 8, sx = W / 2 - sw / 2 | 0; if (lit) { c.fillStyle = '#ffdf4a55'; c.fillRect(sx - 5, hy + 1, sw + 10, 32); } c.fillStyle = C.ink; c.fillRect(sx, hy + 5, sw, 24); want.forEach((n, i) => { if (i === got && !lit) { c.fillStyle = C.plum; c.fillRect(sx + 4 + i * 17, hy + 7, 17, 20); } text(c, String(n), sx + 13 + i * 17, hy + 25, i < got ? C.yellow : i === got ? C.white : '#8a6aa6', F.big, 'center'); });
        c.fillStyle = C.green; c.fillRect(0, floor, W, H); c.fillStyle = C.lime; c.fillRect(0, floor, W, 2); c.fillStyle = C.grey; c.fillRect(0, floor + 7, W, H);
        for (const d of drops) { const px = d.x | 0, py = d.y | 0; c.fillStyle = C.ink; c.fillRect(px - 8, py - 10, 17, 21); c.fillStyle = C.yellow; c.fillRect(px - 7, py - 9, 15, 19); c.fillStyle = C.white; c.fillRect(px - 7, py - 9, 15, 2); text(c, String(d.n), px + .5, py + 7, C.ink, F.big, 'center'); }
        const px = x | 0, leg = Math.floor(step) % 2; c.fillStyle = C.ink; c.fillRect(px - 5, floor - 2, 4, 5 - leg); c.fillRect(px + 2, floor - 2, 4, 4 + leg); c.fillStyle = C.orange; c.fillRect(px - 6, floor - 13, 13, 12); c.fillStyle = C.sand; c.fillRect(px - 5, floor - 22, 11, 9); c.fillRect(px - 10, floor - 21, 3, 8); c.fillRect(px + 8, floor - 21, 3, 8); c.fillStyle = C.ink; c.fillRect(px - 6, floor - 24, 13, 3); c.fillRect(px - 3, floor - 18, 2, 2); c.fillRect(px + 2, floor - 18, 2, 2); c.fillRect(px - 17, floor - 29, 35, 6); c.fillStyle = C.white; c.fillRect(px - 16, floor - 28, 33, 4);
        c.fillStyle = C.ink; c.fillRect(0, 0, W, 16); text(c, String(score), 5, 13, C.yellow); text(c, Math.max(0, Math.ceil(time)) + 's', W / 2, 13, C.white, F.text, 'center'); for (let i = 0; i < 3; i++) { c.fillStyle = i < bulbs ? C.yellow : C.plum; c.fillRect(W - 12 - i * 11, 3, 7, 7); c.fillStyle = C.grey; c.fillRect(W - 11 - i * 11, 10, 5, 3); }
        if (sayFor > 0) text(c, say, W / 2, H * .36, C.white, F.text, 'center', C.ink);
    };
    return G;
}

// --- Mini-game two: tap along to a small tune written for this page ------------------
const TUNE = '1.3.5.6.|5..3.1..|2.4.6.5.|3.......|1.3.5.8.|7..5.6..|4.6.5.2.|1.1.1...|6.6565..|3.3.1...|4.4345..|2...5...|1.3.5.6.|8..6.5..|4.3.2.5.|1.5.8...'.replaceAll('|', ''), ROOTS = '1141164141251641', EIGHTH = .3;
function tune(W, H) {
    const lead = 2.2, notes = [...TUNE].flatMap((c, i) => c === '.' ? [] : [{ at: lead + i * EIGHTH, n: +c, side: +c >= 5 ? 1 : 0 }]);
    let t = 0, score = 0, run = 0, hits = 0, say = '', sayFor = 0, bar = -1; const lit = [0, 0], line = H - 30, G = { id: 'tune', name: 'Tap the tune' };
    const tap = side => {
        lit[side] = .16; const n = notes.filter(n => !n.done && n.side === side).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0], off = n ? Math.abs(n.at - t) : 9;
        if (off > .2) return; n.done = 'hit'; hits++; run++; const sharp = off < .08; score += (sharp ? 100 : 50) + Math.min(run, 10) * 5; say = sharp ? 'Spot on' : 'Nice'; sayFor = .4; beep(SCALE[n.n], .32, 'triangle', .16); beep(SCALE[n.n] * 2, .12, 'square', .02);
    };
    G.point = (px, down) => { if (down) tap(px < W / 2 ? 0 : 1); };
    G.press = k => { if (k === 'left' || k === 'b') tap(0); if (k === 'right' || k === 'a') tap(1); };
    G.tick = dt => {
        t += dt; sayFor -= dt; lit[0] -= dt; lit[1] -= dt; const beat = Math.floor((t - lead) / (EIGHTH * 2));
        if (beat !== bar && beat >= 0 && beat < 64) { bar = beat; beep(beat % 2 ? 220 : SCALE[ROOTS[beat >> 2]] / 2, beat % 2 ? .05 : .3, 'triangle', beat % 2 ? .05 : .13); }
        for (const n of notes) if (!n.done && t - n.at > .2) { n.done = 'gone'; run = 0; say = 'Missed'; sayFor = .4; }
        return t > lead + TUNE.length * EIGHTH;
    };
    G.score = () => score; G.note = () => `${hits} of ${notes.length} notes`;
    G.draw = c => {
        c.fillStyle = '#5b2a78'; c.fillRect(0, 0, W, H); for (let i = 0; i * 9 < W; i++) { const h = 14 + Math.abs(Math.sin(i * 1.7 + t * 2.4) * Math.sin(i * .6 + t)) * H * .5 | 0; c.fillStyle = i % 2 ? '#7a3c97' : '#6b3388'; c.fillRect(i * 9, H - h, 8, h); }
        const lw = Math.min(44, W * .27 | 0), cx = [W / 2 - lw / 2 - 6 | 0, W / 2 + lw / 2 + 6 | 0], col = [C.sky, C.yellow];
        [0, 1].forEach(s => { const l = cx[s] - lw / 2 | 0; c.fillStyle = C.ink; c.fillRect(l - 2, 0, lw + 4, H); c.fillStyle = lit[s] > 0 ? '#6a4585' : '#3e1c50'; c.fillRect(l, 0, lw, H); for (let y = 0; y < line; y += 24) { c.fillStyle = '#ffffff14'; c.fillRect(l, y + t * 40 % 24 | 0, lw, 1); } c.fillStyle = col[s]; c.fillRect(l, line - 9, lw, 18); c.fillStyle = lit[s] > 0 ? C.white : C.ink; c.fillRect(l + 2, line - 7, lw - 4, 14); text(c, s ? 'A' : 'B', cx[s], line + 5, lit[s] > 0 ? C.ink : col[s], F.text, 'center'); });
        for (const n of notes) { const y = line - (n.at - t) * H * .55 | 0; if (n.done || y < -12 || y > H + 8) continue; const l = cx[n.side] - lw / 2 + 3 | 0; c.fillStyle = C.ink; c.fillRect(l - 1, y - 7, lw - 4, 14); c.fillStyle = col[n.side]; c.fillRect(l, y - 6, lw - 6, 12); c.fillStyle = C.white; c.fillRect(l, y - 6, lw - 6, 2); c.fillStyle = C.ink; c.fillRect(cx[n.side] - 1, y - 3, 1, 6); c.fillRect(cx[n.side] - 1, y - 3, 4, 1); c.fillRect(cx[n.side] - 4, y + 1, 3, 3); }
        c.fillStyle = C.ink; c.fillRect(0, 0, W, 16); text(c, String(score), 5, 13, C.yellow); if (run > 2) text(c, `${run} in a row`, W - 4, 13, C.white, F.text, 'right');
        if (t < lead - .3) text(c, lead - t > 1.4 ? 'Ready' : 'Tap on the line', W / 2, H * .4, C.white, F.text, 'center', C.ink); else if (sayFor > 0) text(c, say, W / 2, H * .4, say === 'Missed' ? C.pink : C.white, F.text, 'center', C.ink);
    };
    return G;
}
const MINIS = [{ id: 'numbers', make: numbers, name: 'Light the number', of: 'led', art: 'led', hue: [225, 280], how: 'Catch the falling digits in the right order to light up the house number. A wrong digit breaks a bulb, and you have three.', keys: 'Left and right to move, or drag on the screen.' },
    { id: 'tune', make: tune, name: 'Tap the tune', of: 'music', art: 'music', hue: [330, 270], how: 'Tap each note as it lands on the line. Turn the sound on and you play the melody yourself.', keys: 'B and A, the left and right arrows, or tap either half of the screen.' }];

// ------------------------------------------------------------------------------------
export async function start({ stage, stops }) {
    await Promise.race([Promise.all([...Object.values(F), '900 40px "Dela Gothic One"'].map(f => document.fonts.load(f, 'Shalom')).concat(document.fonts.ready)), new Promise(ok => setTimeout(ok, 2500))]).catch(() => {});
    words = new Map();
    const home = stops[0], total = () => $$('#projects-grid > li').length;
    $('h2', stops.at(-1)).textContent = 'This slot is free';

    // The machine
    const arrow = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
    const cartTop = el('div', 'loaded', '<i></i><b></b>'); cartTop.setAttribute('aria-hidden', 'true');
    const lcd = el('div', 'lcd', `<div class="glass"><canvas class="px" tabindex="0" role="img" aria-label="The console’s screen. Use the buttons beside it, or the arrow keys and Enter."></canvas><div class="card" hidden></div></div><p class="etch" aria-hidden="true"><span class="lamp"></span><span>On</span><span class="count"></span></p>`);
    const pad = el('div', 'pad', `<div class="cross" role="group" aria-label="Direction buttons">${[['up', 'M10 4 17 15H3z'], ['left', 'M4 10 15 3v14z'], ['right', 'M16 10 5 17V3z'], ['down', 'M10 16 3 5h14z']].map(([k, d]) => `<button type="button" data-k="${k}" aria-label="${k[0].toUpperCase() + k.slice(1)}">${arrow(d)}</button>`).join('')}<i></i></div><span class="print" aria-hidden="true">Move</span>`);
    const keys = el('div', 'keys', `<div class="holes" aria-hidden="true"></div><button type="button" class="switch" aria-pressed="false"><i></i><span>Sound is off</span></button><div class="ab"><button type="button" data-k="b" class="kb"><b>B</b><span>Back</span></button><button type="button" data-k="a" class="ka"><b>A</b><span>Choose</span></button></div><button type="button" data-k="start" class="ks"><i></i><span>Start</span></button>`);
    const face = el('div', 'face'), talk = el('p', 'said'); talk.setAttribute('role', 'status');
    face.append(...home.childNodes); home.append(cartTop, el('i', 'screw s1'), el('i', 'screw s2'), el('i', 'screw s3'), el('i', 'screw s4'), face, lcd, pad, keys, talk);
    home.classList.add('machine');
    const go = $('.go', face), drive = $('.btn', go); drive.className = 'quiet'; drive.textContent = 'Drive down my street instead';
    const b1 = el('button', 'btn', 'Press start'), b2 = el('button', 'btn line', 'Play a mini-game'); b1.type = b2.type = 'button'; $('.btn.line', go).className = 'quiet'; go.prepend(b1, b2);
    const cv = $('.px', lcd), glass = $('.glass', lcd), card = $('.card', lcd), x = cv.getContext('2d'); let W = 200, H = 150;

    // The cartridges
    const games = stops.slice(1).map((li, i) => {
        const id = li.dataset.stop, name = $('h2', li).textContent, art = sprite(48, ART[id] || ART.lot), box = board(80, 96), link = $('a.btn', li), img = $('.shot img', li);
        const g = { id, name, li, art, box, link, img, hue: hues(null, name), seed: i + 1, words: $('p', li).textContent };
        const paint = () => { cover(box, name, art, g.hue, g.seed); li.style.setProperty('--shell', tone(g.hue[0], 72, 52)); li.style.setProperty('--shell2', tone(g.hue[0], 70, 38)); if (games?.[sel] === g) slot(); }; g.paint = paint;
        const shell = el('div', 'shell'), label = el('div', 'label'); if (img) { const f = $('.shot', li); label.append(f); } box.canvas.setAttribute('aria-hidden', 'true'); label.append(box.canvas); shell.append(label); li.prepend(shell);
        const say = el('div', 'say'); say.append(...[...li.children].filter(n => n !== shell)); li.append(say);
        const b = el('button', 'put', 'Put it in the console'); b.type = 'button'; b.setAttribute('aria-label', `Put ${name} in the console`); b.dataset.put = i; say.append(b);
        if (link) link.classList.add('visit');
        return g;
    });
    home.after(el('li', 'aisle', '<h2>Pick a cartridge</h2><p>Every one is a real project. Put it in the console, or go straight to the site.</p>'));
    let sel = 0, row = 0, mini = 0;
    for (const m of MINIS) { m.box = board(80, 96); cover(m.box, m.name, sprite(48, ART[m.art]), m.hue, m.id === 'tune' ? 0 : 4); }
    games.forEach(g => { g.paint(); if (!g.img) return; const p = new Image(); p.src = g.img.getAttribute('src'); p.decode().then(() => { g.pic = p; g.hue = hues(p, g.name); g.paint(); if (still) draw(); }).catch(() => {}); });
    function slot() { const g = games[sel]; cartTop.style.setProperty('--shell', g.li.style.getPropertyValue('--shell')); cartTop.style.setProperty('--shell2', g.li.style.getPropertyValue('--shell2')); $('b', cartTop).textContent = g.name; }

    // The mini-games and best scores, in the page as well
    const booth = el('section', 'booth', `<h2>Two mini-games</h2><p>Both take under a minute. Your best scores stay in this browser, and nobody else sees them.</p><div class="pair">${MINIS.map((m, i) => `<article data-m="${m.id}"><div class="poster"></div><div><h3>${m.name}</h3><p>${m.how}</p><p class="how">${m.keys}</p><p class="best"></p><button type="button" class="btn" data-mini="${i}">Play ${m.name.toLowerCase()}</button></div></article>`).join('')}</div>`);
    booth.setAttribute('aria-label', 'Mini-games'); $('#top').after(booth);
    MINIS.forEach((m, i) => { const p = board(160, 110), g = m.make(160, 110); for (let k = 0; k < (i ? 128 : 150); k++) g.tick(1 / 60, {}); g.draw(p); p.canvas.setAttribute('aria-hidden', 'true'); $$('.poster', booth)[i].append(p.canvas); });
    const showBest = () => MINIS.forEach((m, i) => { $$('.best', booth)[i].textContent = best[m.id] ? `Your best: ${best[m.id]}` : 'Your best: not played yet'; }); showBest();

    // Portrait, in pixels or for real
    const me = $('#about > img');
    if (me) { const f = el('figure', 'maker'), c = board(64, 64), b = el('button', 'btn line', 'Show me in pixels'); b.type = 'button'; me.before(f); f.append(me, c.canvas, b); c.canvas.setAttribute('aria-hidden', 'true'); b.onclick = async () => { await me.decode().catch(() => {}); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(me, 0, 0, 64, 64); const d = c.getImageData(0, 0, 64, 64), q = v => Math.round(clamp(v * 1.12, 0, 255) / 36) * 36; for (let i = 0; i < d.data.length; i += 4) for (let k = 0; k < 3; k++) d.data[i + k] = q(d.data[i + k]); c.putImageData(d, 0, 0); b.textContent = f.classList.toggle('pixels') ? 'Show the real photo' : 'Show me in pixels'; }; }

    // Projects without a picture get a drawn box; the list can be replaced after load
    const ART_FOR = [['ontarget', 'aba'], ['ytakollel', 'kollel'], ['unfilter', 'jtech'], ['jtechtools', 'tools']], grid = $('#projects-grid');
    const fill = () => { for (const a of $$('a', grid)) if (!a.querySelector('img,canvas')) { const n = $('h3', a).textContent, key = ART_FOR.find(([k]) => a.href.toLowerCase().includes(k)), c = board(160, 84); cover(c, n, key && sprite(48, ART[key[1]]), hues(null, n + 'x'), hash(n)); c.canvas.setAttribute('aria-hidden', 'true'); a.prepend(c.canvas); } $('.count', lcd).textContent = `${total()} projects inside`; };
    fill(); new MutationObserver(fill).observe(grid, { childList: true });

    // Screens
    const held = {}; let mode = 'title', t = 0, slide = 0, play = null, result = null, paused = false, prev = null, title;
    const tell = s => { talk.textContent = s; };
    const HELP = { title: () => 'Title screen. Press Start.', select: () => row ? `Mini-game: ${MINIS[mini].name}. ${best[MINIS[mini].id] ? 'Your best: ' + best[MINIS[mini].id] : ''}` : `${games[sel].name}, ${sel + 1} of ${games.length}` };
    function to(m) { mode = m; t = 0; card.hidden = true; lcd.dataset.mode = m; stage.classList.toggle('on', m !== 'title'); if (HELP[m]) tell(HELP[m]()); $('.ka span', keys).textContent = m === 'play' && play?.id === 'tune' ? 'Tap' : m === 'over' ? 'Again' : 'Choose'; $('.kb span', keys).textContent = m === 'play' && play?.id === 'tune' ? 'Tap' : 'Back'; $('.ks span', keys).textContent = m === 'play' ? 'Pause' : 'Start'; draw(); wake(); }
    function shift(d) { const n = row ? MINIS.length : games.length; if (row) mini = (mini + d + n) % n; else { sel = (sel + d + n) % n; slot(); } slide = still ? 0 : d; beep(row ? 520 : 440, .05); tell(HELP.select()); draw(); wake(); }
    function load(i) { sel = i; row = 0; slot(); [3, 5, 8].forEach((n, k) => beep(SCALE[n], .12, 'square', .04, k * .1)); cartTop.classList.remove('drop'); void cartTop.offsetWidth; cartTop.classList.add('drop'); if (still) open(); else { to('intro'); tell(`Loading ${games[i].name}`); } }
    function open() {
        const g = games[sel], m = MINIS.findIndex(m => m.of === g.id); to('page');
        card.innerHTML = '<div class="pic"></div><div class="tell"><div><h2 tabindex="-1"></h2><p></p></div><div class="acts"></div></div>';
        $('h2', card).textContent = g.name; $('p', card).textContent = g.words;
        if (g.img) { const im = g.img.cloneNode(); im.loading = 'eager'; im.sizes = '(max-width:820px) 92vw, 50vw'; $('.pic', card).append(im); } else { const c = board(160, 84); cover(c, g.name, g.art, g.hue, g.seed); $('.pic', card).append(c.canvas); }
        const acts = $('.acts', card); if (g.link) { const a = g.link.cloneNode(true); a.className = 'btn'; acts.append(a); }
        if (m >= 0) { const b = el('button', 'btn line', 'Play the mini-game'); b.type = 'button'; b.dataset.mini = m; acts.append(b); }
        const b = el('button', 'btn line', 'Back to the games'); b.type = 'button'; b.dataset.back = ''; acts.append(b);
        card.hidden = false; card.scrollTop = 0; tell(''); if (home.contains(document.activeElement)) $('h2', card).focus({ preventScroll: true });
    }
    function begin(i) { row = 1; mini = i; play = MINIS[i].make(W, H); paused = false; for (const k in held) held[k] = false; to('play'); tell(`${play.name} has started.`); }
    function end() { result = { score: play.score(), note: play.note(), top: keep(play.id, play.score()) }; [5, 3, 1].forEach((n, k) => beep(SCALE[n], .2, 'square', .04, k * .14)); showBest(); to('over'); tell(`Finished. Score ${result.score}. ${result.note}.${result.top ? ' A new best.' : ''}`); }
    const back = () => { play = null; to('select'); if (document.activeElement !== cv && home.contains(document.activeElement) && !document.activeElement.closest('.pad,.keys')) cv.focus({ preventScroll: true }); };
    function press(k) {
        const ok = k === 'a' || k === 'start';
        if (mode === 'title') { if (ok) { beep(587, .2); row = 0; to('select'); } }
        else if (mode === 'select') { if (k === 'left' || k === 'right') shift(k === 'left' ? -1 : 1); else if (k === 'up' || k === 'down') { row = 1 - row; slide = 0; beep(330, .05); tell(HELP.select()); draw(); } else if (ok) row ? begin(mini) : load(sel); else to('title'); }
        else if (mode === 'intro') open();
        else if (mode === 'page') { if (k === 'left' || k === 'right') load((sel + (k === 'left' ? -1 : 1) + games.length) % games.length); else if (k === 'up' || k === 'down') card.scrollBy({ top: k === 'up' ? -80 : 80 }); else if (k === 'b') back(); else $('.acts > *', card).focus(); }
        else if (mode === 'play') { if (k === 'start') { paused = !paused; $('.kb span', keys).textContent = paused || play.id !== 'tune' ? 'Back' : 'Tap'; tell(paused ? 'Paused' : 'Playing'); wake(); } else if (k === 'b' && (play.id !== 'tune' || paused)) back(); else if (!paused) play.press(k); }
        else if (mode === 'over' && t > .6) { if (ok) begin(mini); else if (k === 'b') back(); }
    }

    function backdrop() { // the title picture, drawn once for each screen size; the wheel, sun and water move on top
        const b = board(W, H), hz = H * .62 | 0; b.fillStyle = C.sky; b.fillRect(0, 0, W, H); b.fillStyle = '#a5e4f1'; b.fillRect(0, hz * .45 | 0, W, H); b.fillStyle = C.pale; b.fillRect(0, hz * .78 | 0, W, H);
        const cloud = (a, y, s) => { b.fillStyle = C.white; b.fillRect(a, y, 26 * s, 5); b.fillRect(a + 5 * s, y - 4, 14 * s, 4); b.fillRect(a + 9 * s, y - 7, 7 * s, 3); }; cloud(W * .82 | 0, hz * .5 | 0, 1); cloud(W * .62 | 0, hz * .16 | 0, 1.3);
        [[0, 10, 9], [10, 17, 8], [19, 12, 12], [32, 26, 8], [41, 15, 10], [52, 34, 9], [62, 20, 11], [74, 13, 12]].forEach(([a, h, w]) => { b.fillStyle = '#6fa9d8'; b.fillRect(a + 4, hz - h, w, h); if (h > 25) b.fillRect(a + 3 + (w >> 1), hz - h - 7, 2, 7); b.fillStyle = '#9fcbe9'; for (let y = 3; y < h - 2; y += 4) b.fillRect(a + 6, hz - h + y, w - 4, 1); });
        b.fillStyle = C.blue; b.fillRect(0, hz, W, H); b.fillStyle = '#2468b4'; b.fillRect(0, hz + 9, W, H);
        const deck = H - 15; b.fillStyle = C.brown; for (let i = 8; i < W; i += 26) b.fillRect(i, deck, 4, 16); b.fillStyle = '#e0a45e'; b.fillRect(0, deck, W, 8); b.fillStyle = '#b87a3e'; for (let i = 0; i < W; i += 9) b.fillRect(i, deck, 1, 8); b.fillRect(0, deck + 7, W, 1); b.fillStyle = '#f7cb8d'; b.fillRect(0, deck, W, 1);
        const tent = (a, c1) => { b.fillStyle = C.white; b.fillRect(a, deck - 16, 28, 16); for (let i = 0; i < 28; i += 8) { b.fillStyle = c1; b.fillRect(a + i, deck - 16, 4, 16); } for (let k = 0; k < 9; k++) for (let i = -2; i < 30; i++) { b.fillStyle = Math.floor((i + 2) / 4) % 2 ? C.white : c1; if (i >= -2 + k * 1.7 && i < 30 - k * 1.7) b.fillRect(a + i, deck - 17 - k, 1, 1); } b.fillStyle = C.ink; b.fillRect(a + 9, deck - 11, 10, 11); b.fillStyle = C.yellow; b.fillRect(a + 14, deck - 30, 6, 4); b.fillStyle = C.ink; b.fillRect(a + 13, deck - 30, 1, 5); }; tent(10, C.red); tent(46, C.orange);
        title = { w: W, h: H, bg: b.canvas, hz, deck, logo: ['Shalom', 'Karr'].map(s => { let size = 60; while (wide(s, `${size}px "Dela Gothic One"`) > W * .74 || size > H * .235) size--; return [s, `${size}px "Dela Gothic One"`, size]; }) }; title.logo[1] = ['Karr', title.logo[0][1], title.logo[0][2]];
    }
    const SC = {
        title() {
            if (title?.w !== W || title.h !== H) backdrop(); x.drawImage(title.bg, 0, 0); const { hz, deck } = title, k = still ? 0 : t;
            x.fillStyle = C.pale; for (let i = 0; i < 16; i++) { const y = hz + 3 + i * 7 % (deck - hz - 4), a = (i * 47 + Math.sin(k + i) * 5) % W | 0; if (a > 82 || y < deck - 30) x.fillRect(a, y, 6 + i % 3 * 3, 1); }
            const r = Math.min(34, H * .2, W * .2) | 0, wx = W - r - 8, wy = deck - r - 9; x.fillStyle = C.ink; for (let i = 0; i <= r + 8; i++) { x.fillRect(wx - i * .5 | 0, wy + i, 2, 1); x.fillRect(wx + i * .5 | 0, wy + i, 2, 1); }
            for (let i = 0; i < 90; i++) { const a = i * Math.PI / 45; x.fillStyle = C.white; x.fillRect(Math.round(wx + r * Math.cos(a)), Math.round(wy + r * Math.sin(a)), 2, 2); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k * .22, cx = Math.cos(a), cy = Math.sin(a); x.fillStyle = C.white; for (let q = 3; q < r; q += 2) x.fillRect(Math.round(wx + q * cx), Math.round(wy + q * cy), 1, 1); const px = Math.round(wx + r * cx), py = Math.round(wy + r * cy); x.fillStyle = C.ink; x.fillRect(px - 4, py, 9, 8); x.fillStyle = [C.red, C.yellow, C.orange, C.violet][i % 4]; x.fillRect(px - 3, py + 1, 7, 6); x.fillStyle = C.white; x.fillRect(px - 2, py + 2, 5, 2); } x.fillStyle = C.red; x.fillRect(wx - 2, wy - 2, 5, 5);
            const drop = still ? 0 : Math.max(0, 1 - t * 1.6) ** 2 * -H * .6, s = title.logo[0][2]; title.logo.forEach(([w, f], i) => { const px = W * .05 + (i ? s * .55 : 0), py = H * .1 + s * (.86 + i * .98) + drop; for (let d = 4; d > 0; d--) text(x, w, px + d * .5, py + d, C.plum, f, 'left', C.ink); text(x, w, px, py, i ? C.yellow : C.white, f, 'left', C.ink); });
            const by = deck - 38 + (still ? 0 : Math.round(Math.sin(t * 2.4))), bw = wide('Press start', F.text) + 16, bx = W * .05 | 0; x.fillStyle = C.ink; x.fillRect(bx, by - 17, bw, 20); x.fillStyle = C.yellow; x.fillRect(bx + 1, by - 16, bw - 2, 17); text(x, 'Press start', bx + 8, by - 2);
        },
        select() {
            const list = row ? MINIS : games, i = row ? mini : sel, it = list[i], hue = it.hue; PATTERNS[4](x, W, H, tone(hue[0], 80, 78), tone(hue[0], 74, 70));
            x.fillStyle = C.ink; x.fillRect(0, 0, W, 17); let at = 6; ['Projects', 'Mini-games'].forEach((s, k) => { const w = wide(s, F.text); if (k === row) { x.fillStyle = C.yellow; x.fillRect(at - 3, 2, w + 6, 15); } text(x, s, at, 14, k === row ? C.ink : C.white); at += w + 12; });
            const roomy = H > 158, cy = 23 + Math.max(0, (H - 23 - 96 - (roomy ? 38 : 20)) / 2) | 0, gap = 96, off = Math.round(slide * gap);
            for (const d of list.length > 2 ? [-2, 2, -1, 1, 0] : [1 - 2 * i, 0]) { const g = list[(i + d + list.length) % list.length], px = Math.round(W / 2 - 40 + d * gap + off), py = cy + (d ? 8 : 0); if (px > W || px < -84) continue; x.fillStyle = '#2b0f3844'; x.fillRect(px + 4, py + 4, 80, 96); x.fillStyle = d ? C.ink : C.white; x.fillRect(px - (d ? 1 : 3), py - (d ? 1 : 3), d ? 82 : 86, d ? 98 : 102); x.drawImage(g.box.canvas, px, py); if (d) { x.fillStyle = '#2b0f3866'; x.fillRect(px, py, 80, 96); } }
            const say = row ? (best[it.id] ? `Your best: ${best[it.id]}` : 'Not played yet') : `${i + 1} of ${list.length}`; text(x, say, W / 2, Math.min(H - 5, cy + 116), C.ink, F.text, 'center'); if (roomy) text(x, row ? 'Up for projects' : 'Down for mini-games', W / 2, Math.min(H - 5, cy + 134), C.plum, F.text, 'center');
        },
        intro() {
            const g = games[sel], open = clamp(t / .4, 0, 1), R = open * Math.hypot(W, H) * .55; x.fillStyle = C.ink; x.fillRect(0, 0, W, H);
            if (t < 1.05) { x.save(); x.beginPath(); for (let y = 0; y < H; y += 2) { const w = Math.sqrt(Math.max(0, R * R - (y - H / 2) ** 2)) | 0; if (w) x.rect((W / 2 | 0) - w, y, w * 2, 2); } x.clip(); PATTERNS[0](x, W, H, tone(g.hue[0], 82, 68), tone(g.hue[0], 80, 58)); const hop = Math.abs(Math.sin(t * 7)) * -8 * Math.max(0, 1 - t); x.drawImage(g.art, W / 2 - 24 | 0, H * .42 - 34 + hop | 0); const rows = lines(g.name, F.big, W - 16), y = H * .42 + 40; rows.forEach((l, i) => text(x, l, W / 2 + (1 - Math.min(1, t * 2.6)) * (i % 2 ? -W : W), y + i * 21, C.white, F.big, 'center', C.ink)); x.restore(); }
            else if (g.pic) { const n = [20, 12, 7, 4][Math.min(3, (t - 1.05) / .13 | 0)], w = Math.ceil(W / n), h = Math.ceil(H / n), m = board(w, h); m.imageSmoothingEnabled = true; const ph = W * g.pic.height / g.pic.width; m.drawImage(g.pic, 0, 0, W / n, Math.max(ph, H) / n); x.drawImage(m.canvas, 0, 0, w * n, h * n); }
            else cover(x, g.name, g.art, g.hue, g.seed);
            if (t > 1.58) open_();
        },
        page() { x.fillStyle = C.white; x.fillRect(0, 0, W, H); },
        play() { play.draw(x); if (paused) { x.fillStyle = '#2b0f38bb'; x.fillRect(0, 0, W, H); text(x, 'Paused', W / 2, H / 2, C.white, F.big, 'center'); text(x, 'Start to go on', W / 2, H / 2 + 18, C.yellow, F.text, 'center'); text(x, 'B to leave', W / 2, H / 2 + 34, C.white, F.text, 'center'); } },
        over() {
            PATTERNS[0](x, W, H, C.yellow, '#ffc93a'); const y = H / 2 - 44 | 0; text(x, result.top ? 'New best!' : 'All done', W / 2, y + 8, C.white, F.big, 'center', C.ink); x.fillStyle = C.ink; x.fillRect(W / 2 - 52 | 0, y + 16, 104, 30); const n = still ? result.score : Math.round(result.score * Math.min(1, t * 1.6)); text(x, String(n), W / 2, y + 39, C.yellow, F.big, 'center');
            text(x, result.note, W / 2, y + 62, C.ink, F.text, 'center'); text(x, `Best ${best[play?.id ?? MINIS[mini].id] || 0}`, W / 2, y + 78, C.plum, F.text, 'center'); text(x, 'A plays again', W / 2, y + 97, C.ink, F.text, 'center'); text(x, 'B goes back', W / 2, y + 112, C.ink, F.text, 'center');
        },
    };
    const open_ = () => { if (mode === 'intro') { if (seen) open(); } };
    function draw() { x.imageSmoothingEnabled = false; SC[mode](); }

    // The clock stops when the console is off screen, hidden, or has nothing to move
    let seen = true, last = 0, going = false;
    const alive = () => seen && !document.hidden && mode !== 'page' && !(mode === 'play' && paused) && !(still && mode !== 'play' && !(mode === 'over' && t < 1));
    function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!alive()) { going = false; draw(); return; } t += dt; slide = Math.abs(slide) < .02 ? 0 : slide * Math.pow(.00002, dt); if (mode === 'play' && !document.querySelector('dialog[open]') && play.tick(dt, held)) end(); else draw(); requestAnimationFrame(frame); }
    function wake() { if (!going && alive()) { going = true; last = performance.now(); requestAnimationFrame(frame); } }
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; wake(); }, { threshold: .15 }).observe(lcd); document.addEventListener('visibilitychange', wake);
    const fit = () => { const w = glass.clientWidth, h = glass.clientHeight, s = Math.max(2, Math.min(Math.round(w / 210), Math.floor(h / 148))), nw = Math.ceil(w / s), nh = Math.ceil(h / s); if (!w || nw === W && nh === H && cv.width === W) return; const was = mode === 'play' && [W, H]; W = cv.width = nw; H = cv.height = nh; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; if (was && (was[0] !== W || was[1] !== H)) begin(mini); draw(); };
    slot(); lcd.dataset.mode = mode; fit(); new ResizeObserver(fit).observe(glass); wake();

    // Buttons, keys, taps and swipes
    const hold = (k, on) => { held[k] = on; $$(`[data-k=${k}]`, home).forEach(b => b.classList.toggle('down', on)); home.style.setProperty('--lean', on ? { left: '-.35deg', right: '.35deg', a: '.35deg', b: '.25deg' }[k] || '0deg' : '0deg'); };
    home.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; hold(b.dataset.k, true); press(b.dataset.k); addEventListener('pointerup', () => hold(b.dataset.k, false), { once: true }); addEventListener('pointercancel', () => hold(b.dataset.k, false), { once: true }); });
    home.addEventListener('contextmenu', e => { if (e.target.closest('[data-k]')) e.preventDefault(); });
    $('.switch', keys).onclick = e => { loud = !loud; if (loud) { audio ??= new AudioContext(); audio.resume(); } e.currentTarget.setAttribute('aria-pressed', loud); $('span', e.currentTarget).textContent = loud ? 'Sound is on' : 'Sound is off'; beep(587, .12); beep(880, .16, 'square', .045, .1); };
    const up = () => { document.body.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); cv.focus({ preventScroll: true }); };
    document.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.k && e.detail === 0) press(b.dataset.k); // from the keyboard; pointers were handled on the way down
        else if (b.dataset.put) { up(); load(+b.dataset.put); } else if (b.dataset.mini) { up(); begin(+b.dataset.mini); } else if ('back' in b.dataset) back();
    });
    b1.onclick = () => { cv.focus({ preventScroll: true }); lcd.scrollIntoView({ block: 'nearest' }); if (mode === 'title') press('start'); else { play = null; to('select'); } };
    b2.onclick = () => { cv.focus({ preventScroll: true }); lcd.scrollIntoView({ block: 'nearest' }); row = 1; play = null; to('select'); };
    let from = null; const px = e => (e.clientX - cv.getBoundingClientRect().left) * W / cv.clientWidth;
    cv.addEventListener('pointerdown', e => { from = e.clientX; if (mode === 'play' && !paused) { play.point(px(e), true); try { cv.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ } } });
    cv.addEventListener('pointermove', e => { if (mode === 'play' && !paused && (from !== null || e.pointerType === 'mouse')) play.point(px(e), false); });
    cv.addEventListener('pointerup', e => {
        if (from === null) return; const d = e.clientX - from; from = null; if (mode === 'play') { if (paused) press('start'); return; }
        if (mode === 'select' && Math.abs(d) > 24) return shift(d > 0 ? -1 : 1); if (Math.abs(d) > 24) return;
        if (mode === 'select') { const p = px(e), r = cv.getBoundingClientRect(), y = (e.clientY - r.top) * H / cv.clientHeight; if (y < 18) { const k = p < wide('Projects', F.text) + 12 ? 0 : 1; if (k !== row) press('down'); } else if (p < W / 2 - 46) shift(-1); else if (p > W / 2 + 46) shift(1); else press('a'); } else press('a');
    });
    cv.addEventListener('pointercancel', () => { from = null; });
    const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'start', ' ': 'a', Escape: 'b', a: 'a', b: 'b', x: 'a', z: 'b' };
    addEventListener('keydown', e => {
        const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key], on = document.activeElement, own = home.contains(on);
        if (!k || e.ctrlKey || e.metaKey || e.altKey || !seen || $('dialog[open]') || !own && on !== document.body) return;
        if ((e.key === 'Enter' || e.key === ' ') && /^(BUTTON|A)$/.test(on.tagName)) return;
        if (!own && mode !== 'play' && /^(ArrowUp|ArrowDown| )$/.test(e.key)) return;
        if (mode === 'page' && (e.key === ' ' || e.key.startsWith('Arrow') && e.shiftKey)) return;
        e.preventDefault(); if (e.repeat && !(mode === 'select' && /left|right/.test(k))) return;
        hold(k, true); if (e.key === 'Escape' && mode === 'play') back(); else press(k);
    });
    addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k && held[k]) hold(k, false); });
    addEventListener('blur', () => { for (const k in held) if (held[k]) hold(k, false); if (mode === 'play') { paused = true; draw(); } });
}
