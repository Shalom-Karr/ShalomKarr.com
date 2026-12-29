// Lakefront: one night on the shore of Lake Erie. The world runs top to bottom with the page:
// the picture at dusk, the dark lake below it, the stars that lake mirrors, then the same picture at first light.
// Everything is drawn at the picture's own pixel size (836 x 470) and enlarged by a whole number of screen pixels.
const PW = 836, PH = 470, EXT = 220, FULL = PH + EXT, HORIZON = 286;
const SKY = 0, CITY = 1, WATER = 2, BANK = 3, SCREEN = 4;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const stopsAt = (list, y) => { for (let i = 1; i < list.length; i++) if (y <= list[i][0]) return mix3(list[i - 1][1], list[i][1], clamp((y - list[i - 1][0]) / (list[i][0] - list[i - 1][0]))); return list.at(-1)[1]; };

const DAWN_SKY = [[-EXT, [54, 52, 132]], [-20, [78, 72, 160]], [110, [158, 108, 184]], [200, [238, 150, 162]], [HORIZON, [255, 212, 150]]];
const DAWN_WATER = [[HORIZON, [250, 192, 158]], [330, [204, 138, 174]], [400, [128, 102, 172]], [PH, [58, 52, 128]]];
const TOP = [[5, 5, 50], [10, 11, 54], [54, 52, 132]];

function atNight(layer, y, r, g, b, seed) {
    const l = (.3 * r + .59 * g + .11 * b) / 255;
    if (layer === SKY) { const s = mix3([10, 11, 54], [44, 32, 116], smooth(20, HORIZON, y)), c = Math.pow(l, 1.15); return [s[0] + c * 92, s[1] + c * 78, s[2] + c * 118]; }
    if (layer === CITY) return seed ? [r, g * .95, b * .9] : [r * .34 + 6, g * .36 + 7, b * .5 + 22];
    if (layer === WATER) { const w = Math.max(0, r - b) / 255; return [10 + l * 46 + w * 190, 11 + l * 40 + w * 120, 54 + l * 92 + w * 20]; }
    if (layer === SCREEN) return [r, g, b];
    return r > 140 && r > b ? [l * 150, l * 158, l * 255] : [r * .5 + 3, g * .55 + 4, b * .75 + 9];
}
function atDawn(layer, y, r, g, b, seed) {
    const l = (.3 * r + .59 * g + .11 * b) / 255;
    if (layer === SKY) {
        const s = stopsAt(DAWN_SKY, y), cloud = clamp((r - 48) / 110) * (y < 190 ? .85 : .85 - (y - 190) / 96 * .5);
        return mix3(s, mix3([150, 108, 184], [255, 226, 206], clamp((l - .22) / .42)), cloud);
    }
    if (layer === CITY) return seed ? [214, 160, 172] : mix3([74, 62, 122], [206, 160, 184], clamp(l * 1.5));
    if (layer === WATER) { const s = stopsAt(DAWN_WATER, y), d = (l - .16) * 120; return [s[0] + d * 1.1, s[1] + d * .85, s[2] + d * .35]; }
    if (layer === SCREEN) return [r * .9 + 20, g * .9 + 16, b * .9 + 14];
    return [r * 1.4 + 26, g * 1.45 + 17, b * 1.35 + 36];
}

function buildWorld(img) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const dusk = new Uint8ClampedArray(PW * FULL * 3), night = new Uint8ClampedArray(PW * FULL * 3), dawn = new Uint8ClampedArray(PW * FULL * 3);
    const layer = new Uint8Array(PW * FULL), seed = new Uint8Array(PW * FULL), stars = [], moon = [];
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const i = (y * PW + x) * 4, o = (y + EXT) * PW + x, m = i + PH * PW * 4;
        dusk[o * 3] = d[i]; dusk[o * 3 + 1] = d[i + 1]; dusk[o * 3 + 2] = d[i + 2];
        layer[o] = Math.round(d[m] / 40);
        if (layer[o] === SKY) { if (d[m + 1]) moon.push([x, y, d[m + 1] / 235]); else if (d[m + 2] > 9) stars.push({ x, y, b: d[m + 2] / 255, p: hash(x >> 2, y >> 2) * 6.28 }); } else seed[o] = d[m + 1];
    }
    for (let y = 0; y < 3; y++) for (let x = 650; x < PW; x++) { const o = (y + EXT) * PW + x, s = (3 + EXT) * PW + x; layer[o] = layer[s]; dusk.copyWithin(o * 3, s * 3, s * 3 + 3); }
    // More sky above the picture, for tall screens; the tree goes on up and thins out.
    for (let y = 1; y <= EXT; y++) for (let x = 0; x < PW; x++) {
        const o = (EXT - y) * PW + x, ref = (EXT * PW + Math.min(x, 640)) * 3, k = y / EXT;
        for (let j = 0; j < 3; j++) dusk[o * 3 + j] = mix(dusk[ref + j], TOP[0][j], Math.sqrt(k));
        const sx = x + (y >> 2), s = (y + 3 + EXT) * PW + sx;
        if (sx > 654 && sx < PW - 3 && [0, -2, 2, PW * 2, -PW * 2].some(n => layer[s + n] === BANK) && hash(x >> 1, y >> 1) > (y / 120) ** 3) { layer[o] = BANK; for (let j = 0; j < 3; j++) dusk[o * 3 + j] = dusk[s * 3 + j]; }
    }
    for (let y = -EXT; y < PH; y++) for (let x = 0; x < PW; x++) {
        const o = (y + EXT) * PW + x, a = [layer[o], y, dusk[o * 3], dusk[o * 3 + 1], dusk[o * 3 + 2], seed[o]];
        night.set(atNight(...a), o * 3); dawn.set(atDawn(...a), o * 3);
    }
    // By first light the cat has curled up, so the dawn picture gets the shore without it.
    for (let y = 0; y < 64; y++) for (let x = 0; x < 66; x++) {
        const i = ((PH * 2 + y) * PW + x) * 4;
        dawn.set(atDawn(Math.round(d[i + 66 * 4] / 40), y + 326, d[i], d[i + 1], d[i + 2], 0), ((y + 326 + EXT) * PW + x + 694) * 3);
    }
    // The quiet water at the left of the picture is the texture for the whole lake.
    const rip = new Float32Array(150 * 140);
    for (let y = 0; y < 140; y++) {
        let m = 0; const v = [];
        for (let x = 0; x < 150; x++) { const o = ((y + 300 + EXT) * PW + x + 4) * 3; v[x] = dusk[o] + dusk[o + 1] + dusk[o + 2]; m += v[x] / 150; }
        for (let x = 0; x < 150; x++) rip[y * 150 + x] = clamp((v[x] - m) * .9, -9, 20);
    }
    return { dusk, night, dawn, layer, seed, stars, moon, rip };
}

function loadPicture() {
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('The lake picture did not load')); i.src = '/img/lakefront/lake.webp'; });
}

// --- Lake sound: filtered noise that swells and falls like slow waves ------------------------
function lakeSound() {
    const ac = new AudioContext(), out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    const noise = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate), d = noise.getChannelData(0);
    for (let i = 0, last = 0; i < d.length; i++) { last = (last + .035 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 4; }
    for (let i = 0, n = ac.sampleRate; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n); // hides the loop
    for (const [freq, base, swell, secs, pan] of [[260, .5, .22, 11, 0], [720, .2, .19, 7.3, -.5], [1500, .07, .068, 9.1, .5]]) {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(), p = ac.createStereoPanner();
        s.buffer = noise; s.loop = true; s.loopEnd = 6; s.playbackRate.value = .8 + freq / 6000; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = base; o.frequency.value = 1 / secs; og.gain.value = swell; p.pan.value = pan;
        o.connect(og).connect(g.gain); s.connect(f).connect(g).connect(p).connect(out); s.start(); o.start();
    }
    let on = false;
    const apply = async () => {
        const play = on && !document.hidden;
        if (play) await ac.resume();
        out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(play ? .7 : 0, ac.currentTime, play ? .8 : .25);
        if (!play) setTimeout(() => { if (!on || document.hidden) ac.suspend(); }, 1200);
    };
    document.addEventListener('visibilitychange', apply);
    return v => { on = v; return apply(); };
}

export async function start({ stops, toast }) {
    const root = document.documentElement, first = stops[0], contact = $('#contact'), about = $('#about'), blog = $('#blog'), footer = $('.foot-end');
    const el = (tag, cls, html = '') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };

    // --- Words and controls on the first screen ----------------------------------------------
    const drive = $('.go .btn:not(.line)', first); if (drive) drive.textContent = 'Drive in 3D';
    const seeAll = $('.go .line', first); if (seeAll) $('.go', first).prepend(seeAll);
    const extra = el('div', 'lf-extra', `<p class="lf-clock"><span>It’s </span><time></time> in Cleveland</p><button type="button" class="lf-sound" aria-pressed="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8c2.500-3 4.500-3 7 0s4.500 3 7 0 4-3 6-1M2 14c2.500-3 4.500-3 7 0s4.500 3 7 0 4-3 6-1M2 20c2.500-3 4.500-3 7 0s4.500 3 7 0 4-3 6-1"/></svg><span>Play lake sound</span></button>`);
    first.append(extra);
    const tick = () => { const n = new Date(), t = $('time', extra); t.textContent = n.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).toLowerCase(); t.dateTime = n.toISOString(); setTimeout(tick, 60000 - Date.now() % 60000 + 50); };
    tick();
    const stopSound = el('button', 'lf-sound lf-float', $('.lf-sound', extra).innerHTML); stopSound.type = 'button'; stopSound.hidden = true; $('span', stopSound).textContent = 'Stop lake sound'; document.body.append(stopSound);
    let sound, sounding = false;
    const setSound = async v => {
        try { sound ??= lakeSound(); await sound(v); } catch { toast('Your browser can’t play the lake sound.'); return; }
        sounding = v; const b = $('.lf-sound', extra); b.setAttribute('aria-pressed', v); $('span', b).textContent = v ? 'Stop lake sound' : 'Play lake sound'; floatSound();
    };
    const floatSound = () => { stopSound.hidden = !sounding || scrollY < innerHeight * .8; };
    $('.lf-sound', extra).onclick = () => setSound(!sounding);
    stopSound.onclick = () => { setSound(false); };
    const cat = el('button', 'lf-cat', '<span>Pet the cat</span>'); cat.type = 'button'; first.append(cat);

    // --- Open source: each repository is a star, as big as its GitHub count -------------------
    const repos = $('#opensource ul'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('aria-hidden', 'true'); svg.classList.add('lf-lines'); svg.append(line); repos.before(svg);
    const constellation = () => {
        const box = svg.parentElement.getBoundingClientRect(), pts = [];
        for (const li of $$(':scope > li', repos)) {
            li.style.setProperty('--s', Math.round(clamp(Math.sqrt(parseInt($('[data-repo]', li)?.textContent) || 1), 1, 6) * 2) / 2);
            const r = li.getBoundingClientRect(); pts.push([r.left - box.left + 20, r.top - box.top + 24]);
        }
        svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
        line.setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + p.map(Math.round)).join(''));
    };
    constellation(); new MutationObserver(constellation).observe(repos, { subtree: true, childList: true, characterData: true });

    // --- The world ---------------------------------------------------------------------------
    const W = buildWorld(await loadPicture());
    const cv = el('canvas', 'lf-world'); cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
    const cx = cv.getContext('2d', { alpha: false });
    let k, u, w, h, x0, data, buf, cur = new Uint32Array(PW * FULL), curT = -1, M, S0, S1, heroBottom, contactBottom, waterEnd, tStops, col;
    const time0 = 4; let time = time0, lift = 0, moonX = 0, moonY = 0;
    const TILE = 512, night = [];
    for (let i = 0; i < 620; i++) { const b = hash(i, 7); night.push({ x: hash(i, 1) * TILE | 0, y: hash(i, 2) * TILE | 0, b: .16 + b * b * b * .84, p: hash(i, 3) * 6.28, c: hash(i, 4) }); }
    const haze = new Float32Array(TILE * TILE); // a Milky Way that repeats without a seam
    { const n = (x, y, s) => { const q = TILE / s, gx = x / s, gy = y / s, ix = gx | 0, iy = gy | 0, fx = smooth(0, 1, gx - ix), fy = smooth(0, 1, gy - iy), H = (a, b) => hash(a % q, b % q + s * 97); return mix(mix(H(ix, iy), H(ix + 1, iy), fx), mix(H(ix, iy + 1), H(ix + 1, iy + 1), fx), fy); };
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { let d = Math.abs((x + y * 1) % TILE - TILE / 2) / TILE; const band = Math.exp(-d * d * 55), v = n(x, y, 64) * .5 + n(x, y, 16) * .3 + n(x, y, 4) * .2; haze[y * TILE + x] = clamp(band * (v - .32) * 2.6 + (hash(x, y) - .5) * band * .35); } }

    const cols = () => { col = new Int32Array(w); for (let i = 0; i < w; i++) { let x = x0 + i; if (x < 0) { const m = -x % 300; x = m > 150 ? 300 - m : m; } col[i] = x; } };
    const docTop = n => n.getBoundingClientRect().top + scrollY;
    function measure() {
        const dpr = devicePixelRatio || 1, vw = root.clientWidth, vh = Math.max(innerHeight, cv.clientHeight || 0);
        const want = vw < 700 ? vw / 300 : Math.max(vw / 800, innerHeight / 500);
        const nk = Math.max(1, Math.round(want * dpr)), nu = nk / dpr, nw = Math.ceil(vw / nu) + 1, nh = Math.ceil(vh / nu) + 2;
        if (nw !== w || nh !== h || nk !== k) {
            k = nk; u = nu; w = nw; h = nh; cv.width = w; cv.height = h; cv.style.width = w * u + 'px'; cv.style.height = h * u + 'px';
            data = cx.createImageData(w, h); buf = new Uint32Array(data.data.buffer);
            x0 = Math.min(PW, w > 560 ? 812 + Math.max(0, w - 740) * .2 | 0 : w > 340 ? 806 : 772) - w; cols();
        }
        root.style.setProperty('--u', u + 'px');
        heroBottom = Math.max(docTop(first) + first.offsetHeight, 1); contactBottom = docTop(contact) + contact.offsetHeight;
        lift = vw < 700 ? Math.max(0, extra.offsetHeight + $('.go', first).offsetHeight - 70) : 0; heroBottom -= lift;
        const rest = PH - first.offsetHeight / u + lift / u; // the picture row at the top of the screen before any scrolling
        [moonX, moonY] = vw < 700 ? [-9999, 0] : // no clear sky left for the moon beside the name on a phone
            w < 560 ? [x0 + w * .56 - 592 | 0, rest + 84 / u - 62 | 0] : rest > 24 ? [x0 + w * .475 - 592 | 0, rest + 78 / u - 62 | 0] : [0, 0];
        S0 = heroBottom; S1 = Math.max(S0 + 1, contactBottom - (PH + 130) * u - innerHeight);
        M = Math.round(.3 * (S1 - S0) / u - (PH + (S1 - contactBottom) / u));
        waterEnd = .3 * (docTop(about) - S0) / u;
        const a = innerHeight; tStops = [[a * .12, 0], [S0 + a * .2, 1], [docTop(blog) - a * 1.1, 1], [docTop(blog) - a * .2, 1.5], [docTop(contact) - a * .35, 2]];
        cat.style.left = (706 - x0) * u + 'px'; cat.style.top = first.offsetHeight - lift - (PH - 328) * u + 'px'; cat.style.width = 52 * u + 'px'; cat.style.height = 62 * u + 'px';
        constellation(); mirrors.forEach(m => m.size());
        draw();
    }
    const tAt = s => { if (s <= tStops[0][0]) return 0; for (let i = 1; i < tStops.length; i++) if (s < tStops[i][0]) return mix(tStops[i - 1][1], tStops[i][1], clamp((s - tStops[i - 1][0]) / Math.max(1, tStops[i][0] - tStops[i - 1][0]))); return 2; };

    function blend(t) {
        const T = Math.round(t * 40) / 40; if (T === curT) return; curT = T;
        const a = T < 1 ? W.dusk : W.night, b = T < 1 ? W.night : W.dawn, f = Math.round((T < 1 ? T : T - 1) * 256), g = 256 - f, off = (T < 1 ? T * .5 : .5 + (T - 1) * .42) * 255;
        for (let i = 0, j = 0; i < cur.length; i++, j += 3) {
            if (W.seed[i] && W.seed[i] < off && T < 1.7) { const q = T < 1 ? 0 : (T - 1) / .7; cur[i] = 255 << 24 | mix(84, 150, q) << 16 | mix(28, 112, q) << 8 | mix(40, 158, q); continue; }
            cur[i] = 255 << 24 | (a[j + 2] * g + b[j + 2] * f >> 8) << 16 | (a[j + 1] * g + b[j + 1] * f >> 8) << 8 | (a[j] * g + b[j] * f >> 8);
        }
    }
    const put = (x, y, r, g, b, a) => { // blends one art pixel
        x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h || a <= .01) return;
        const i = y * w + x, c = buf[i]; if (a > 1) a = 1;
        const R = c & 255, G = c >> 8 & 255, B = c >> 16 & 255;
        buf[i] = 255 << 24 | (B + (b - B) * a) << 16 | (G + (g - G) * a) << 8 | (R + (r - R) * a);
    };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 * 5), rowC = new Uint32Array(4);

    // One row of the picture; `py` counts from the picture's own top.
    function pictureRow(sy, py) {
        const o = sy * w, r = (py + EXT) * PW;
        if (py < HORIZON) { for (let i = 0; i < w; i++) buf[o + i] = cur[r + col[i]]; return; }
        const deep = (py - HORIZON) / 60, sway = Math.round(Math.sin(time * 1.1 + py * .9 + Math.sin(py * .37) * 3) * (.6 + deep * .7)), beat = Math.floor(time * 1.6 + hash(py, 5) * 7);
        for (let i = 0; i < w; i++) {
            const x = col[i], p = r + x;
            if (W.layer[p] !== WATER) { buf[o + i] = cur[p]; continue; }
            let q = p + sway; if (x + sway < 0 || x + sway >= PW || W.layer[q] !== WATER) q = p;
            let c = cur[q];
            if ((c & 255) > 150) { const z = hash((x >> 2) + beat * 31, py); if (z < .2) { const far = clamp(q + (z < .1 ? 9 : -9), r, r + PW - 1); if (W.layer[far] === WATER) c = cur[far]; } }
            buf[o + i] = c;
        }
    }
    // One row of the open lake (z counts down from the bank), which turns into the night sky further down.
    function openRow(sy, z, t) {
        const o = sy * w, wave = .5 - .5 * Math.cos(z / 260), end = smooth(M - EXT - 260, M - EXT, z);
        let c = mix3([12, 12, 60], [34, 22, 104], wave); c = mix3(t < 1 ? mix3([4, 4, 46], c, t) : c, t < 1 ? mix3(TOP[0], TOP[1], t) : mix3(TOP[1], TOP[2], t - 1), end);
        if (z < 110) c = mix3(t < 1 ? mix3([3, 3, 44], [12, 13, 60], t) : [12, 13, 60], c, z / 110);
        if (t > 1) c = mix3(c, [74, 60, 152], (t - 1) * .9 * (1 - end));
        const lake = 1 - smooth(waterEnd - 120, waterEnd + 160, z), hz = (1 - lake) * (1 - end) * .9;
        for (let j = 0; j < 4; j++) { const d = BAYER[(sy + Math.floor(cam) & 3) * 4 + j]; const q = v => Math.min(255, Math.floor((v + d) / 5) * 5); rowC[j] = 255 << 24 | q(c[2]) << 16 | q(c[1]) << 8 | q(c[0]); }
        const sway = Math.round(Math.sin(time * .8 + z * .55 + Math.sin(z * .21) * 3) * 3), ty = z % 280, ry = (ty > 139 ? 279 - ty : ty) * 150, hy = (z % TILE) * TILE, src = z < 100 ? (PH - 1 - (z * .95 | 0) + EXT) * PW : -1;
        for (let i = 0; i < w; i++) {
            const x = x0 + i; let v = rowC[x & 3];
            if (lake > 0) {
                let a = ((x + sway) % 300 + 300) % 300; a = a > 149 ? 299 - a : a;
                const d = W.rip[ry + a] * lake;
                if (d) v = 255 << 24 | clamp((v >> 16 & 255) + d * 1.7, 0, 255) << 16 | clamp((v >> 8 & 255) + d * .9, 0, 255) << 8 | clamp((v & 255) + d, 0, 255);
                if (src > 0) { const s = clamp(col[i] + (sway >> 1), 0, PW - 1); if (W.layer[src + s] === BANK) { const m = cur[src + s], f = (1 - z / 100) * (z % 5 === 3 ? .3 : .8); v = 255 << 24 | mix(v >> 16 & 255, (m >> 16 & 255) * .7 + 14, f) << 16 | mix(v >> 8 & 255, (m >> 8 & 255) * .55, f) << 8 | mix(v & 255, (m & 255) * .6, f); } }
            }
            if (hz > 0) { const a = haze[hy + (x % TILE + TILE) % TILE] * hz; if (a > .03) v = 255 << 24 | mix(v >> 16 & 255, 196, a * .62) << 16 | mix(v >> 8 & 255, 92, a * .6) << 8 | mix(v & 255, 118, a * .55); }
            buf[o + i] = v;
        }
    }

    // --- Small living things -----------------------------------------------------------------
    const code = []; let typed = 0, wait = 0;
    const newLine = n => { const ind = [0, 2, 4, 4, 6, 4, 2][n % 7], segs = []; let left = 9 + hash(n, 9) * 24; while (left > 3) { const l = 3 + hash(n * 7 + left | 0, 11) * 12 | 0; segs.push([Math.min(l, left | 0), hash(n, left | 0) * 3 | 0]); left -= l + 2; } return { ind, segs, n: segs.reduce((a, s) => a + s[0] + 1, 0) }; };
    let made = 0; while (code.length < 8) code.push(newLine(made++)); typed = still ? 99 : 0;
    const INK = [[242, 150, 240], [255, 205, 164], [206, 196, 255]];
    function drawCode(top) {
        code.forEach((l, r) => {
            const last = r === code.length - 1; let n = 0;
            const dot = (i, c) => { const X = Math.round(561 + r * 1.05 + i), Y = Math.round(322 + r * 3.35 - i * .055); if (W.layer[(Y + EXT) * PW + X] === SCREEN) put(X - x0, Y - top, ...c, 1); };
            dot(0, INK[2]);
            for (const [len, c] of l.segs) for (let j = 0; j <= len; j++, n++) if (j < len && (!last || n < typed)) dot(3 + l.ind + n, INK[c]);
            if (last && Math.floor(time * 2) % 2) dot(4 + l.ind + Math.min(typed, l.n), [255, 255, 255]);
        });
    }
    let petted = -99;
    function drawAwakeCat(top) {
        const happy = time - petted < 5, tail = happy ? 1.5 + 1.5 * Math.sin(time * 6) : Math.max(0, Math.sin(time * .55)) ** 6 * 3, ear = !happy && time % 9 > 8.5;
        const copy = (x, y, sx, sy) => { const X = x - x0, Y = y - top; if (X >= 0 && X < w && Y >= 0 && Y < h) buf[Y * w + X] = cur[(sy + EXT) * PW + sx]; };
        if (tail > .4) for (let x = 736; x < 757; x++) { const d = Math.round(tail * clamp((x - 736) / 12)); if (d) for (let y = 364; y < 386; y++) copy(x, y, x, Math.min(y + d, 387)); }
        if (ear) for (let y = 331; y < 339; y++) for (let x = 704; x < 712; x++) copy(x, y, x, y === 331 ? 329 : y - 1);
        if (happy) for (let i = 0; i < 3; i++) { const a = time - petted - i * .7; if (a > 0 && a < 2.6) heart(714 - x0 + i * 7 + Math.sin(a * 3 + i) * 2, 322 - top - a * 11, 1 - a / 2.6); }
    }
    const heart = (x, y, a) => ['.#.#.', '#####', '#####', '.###.', '..#..'].forEach((r, j) => [...r].forEach((c, i) => c === '#' && put(x + i, y + j, 255, 128, 140, a)));
    function drawSleepingCat(top, a) {
        const breath = Math.sin(time * 1.4) * .6, cx = 727, base = 386, on = new Set(), key = (x, y) => y * 1000 + x;
        for (let y = 362; y < base; y++) for (let x = 700; x < 750; x++) {
            const body = ((x - cx) / 17) ** 2 + ((y - 380) / (9.5 + breath)) ** 2 < 1, head = ((x - 710) / 6.2) ** 2 + ((y - 380) / 5.4) ** 2 < 1, ears = (y > 371 && y < 377) && (Math.abs(x - 706.5) < (y - 371) * .5 || Math.abs(x - 713) < (y - 371) * .5);
            if (body || head || ears) on.add(key(x, y));
        }
        for (const q of on) { const x = q % 1000, y = q / 1000 | 0, rim = !on.has(key(x, y - 1)), tail = y > 382 && y < 385 && x > 712 && x < 736; put(x - x0, y - top, ...(rim ? [255, 178, 140] : tail ? [82, 60, 112] : [44, 30, 72]), a); }
        put(707 - x0, 380 - top, 120, 92, 140, a); put(708 - x0, 380 - top, 120, 92, 140, a);
        for (let i = 0; i < 2; i++) { const s = ((time * .35 + i * .5) % 1); ['####', '..#.', '.#..', '####'].forEach((r, j) => [...r].forEach((c, n) => c === '#' && put(698 - x0 - s * 9 + n, 368 - top - s * 20 + j, 255, 244, 232, a * Math.sin(s * 3.14)))); }
    }
    const flies = [[388, 421], [502, 380], [592, 447], [700, 430], [756, 409], [806, 374], [450, 455], [650, 438], [540, 440]];
    function drawFlies(top, a) {
        flies.forEach(([fx, fy], i) => {
            const x = Math.round(fx + Math.sin(time * .23 + i * 2.1) * 13 + Math.sin(time * .61 + i) * 4) - x0, y = Math.round(fy + Math.sin(time * .31 + i * 1.7) * 8) - top;
            const g = a * (i < 6 ? .55 + .45 * Math.sin(time * .9 + i * 1.9) : Math.max(0, Math.sin(time * .5 + i * 1.9)));
            for (let dy = -6; dy <= 7; dy++) for (let dx = -6; dx <= 7; dx++) { const d = Math.hypot(dx - .5, dy - .5); if (d < 7) put(x + dx, y + dy, 255, 168, 40, g * .34 * (1 - d / 7)); }
            for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) put(x + dx, y + dy, 255, 226, 120, g);
        });
    }
    function drawBirds(top, a) {
        for (let i = 0; i < 5; i++) {
            const x = Math.round((time * 5 + i * 13 + (i % 2) * 5 + 330) % 620 + 230) - x0, y = Math.round(92 + Math.abs(i - 2) * 7 + Math.sin(time * .7 + i) * 2) - top, up = Math.floor(time * 3 + i * 1.3) % 3;
            for (const [dx, dy] of up === 0 ? [[-3, -2], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -2]] : up === 1 ? [[-3, 0], [-2, -1], [-1, -1], [0, 0], [1, -1], [2, -1], [3, 0]] : [[-3, 1], [-2, 0], [-1, -1], [0, 0], [1, -1], [2, 0], [3, 1]]) put(x + dx, y + dy, 74, 52, 118, a);
        }
    }
    const rings = [];
    function drawMeteor(a) {
        const c = still ? .5 : (time % 17) / 1.1; if (c > 1) return;
        const n = still ? 0 : Math.floor(time / 17), hx = (still || !n ? 490 - x0 + (1 - c) * 60 - 10 : w * (.35 + hash(n, 3) * .5)) - (n ? c * 70 : 0), hy = (still || !n ? 100 - cam - 12 + c * 25 : h * (.1 + hash(n, 4) * .25) + c * 34);
        for (let i = 0; i < 38; i++) put(hx + i, hy - i * .5, 255, 214 - i, 240, a * Math.sin(Math.min(1, c * 1.05) * 3.14) * (1 - i / 38));
    }
    const twinkle = (p, s = 1) => still ? .85 : .62 + .38 * Math.sin(time * s + p);

    let cam = 0;
    const camAt = s => s < S0 ? PH + (s - heroBottom) / u : s < S1 ? PH + .3 * (s - S0) / u : PH + M + PH + (s - contactBottom) / u;
    function draw() {
        const s = Math.max(0, scrollY); if (footer.getBoundingClientRect().top <= 0) return;
        cam = camAt(s); const top = Math.floor(cam), t = tAt(s), bTop = PH + M;
        if (top < PH + 100 || top + h > bTop - EXT) blend(t);
        for (let y = 0; y < h; y++) {
            const wy = top + y;
            if (wy >= bTop - EXT) pictureRow(y, Math.min(wy - bTop, PH - 1));
            else if (wy >= PH) openRow(y, wy - PH, t);
            else if (wy >= -EXT) pictureRow(y, wy);
            else { const c = t < 1 ? mix3(TOP[0], TOP[1], t) : mix3(TOP[1], TOP[2], t - 1); buf.fill(255 << 24 | c[2] << 16 | c[1] << 8 | c[0], y * w, y * w + w); }
        }
        // stars: the picture's own, and more wherever the sky or the lake that mirrors it goes on
        const dim = 1 - smooth(1.15, 1.85, t), inA = top < PH, inB = top + h > bTop;
        const tileTop = Math.floor(top / TILE) * TILE, tileLeft = Math.floor(x0 / TILE) * TILE;
        if (dim > .02) {
            for (let ty = tileTop; ty < top + h; ty += TILE) for (let tx = tileLeft; tx < x0 + w; tx += TILE) for (const n of night) {
                const wx = tx + n.x, wy = ty + n.y, X = wx - x0, Y = wy - top; if (X < 1 || Y < 1 || X > w - 2 || Y > h - 2) continue;
                const py = wy < PH ? wy : wy >= bTop - EXT ? wy - bTop : null; let a = n.b * dim * twinkle(n.p, .5 + n.c);
                if (py !== null) { if (py > 190 || (py >= 0 && wx > 330 && py > 0) || W.layer[(Math.max(py, -EXT) + EXT) * PW + col[X]] !== SKY) continue; a *= wx < 330 && py >= 0 ? .5 : .8; }
                else if (wy - PH < waterEnd) { const z = wy - PH; if (z < 60) continue; a *= .55; const j = Math.round(Math.sin(time * .8 + z * .55 + Math.sin(z * .21) * 3) * 2); put(X + j - 1, Y, 190, 190, 255, a * .5); put(X + j, Y, 220, 220, 255, a); put(X + j + 1, Y, 190, 190, 255, a * .5); continue; }
                const C = n.c < .12 ? [255, 214, 180] : n.c < .5 ? [186, 190, 255] : [246, 244, 255];
                put(X, Y, ...C, a);
                if (n.b > .7) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(X + dx, Y + dy, ...C, a * .45);
            }
            if (inA) for (const n of W.stars) put(n.x - x0, n.y - top, 236, 232, 255, n.b * dim * (n.b > .25 ? twinkle(n.p, .9) * 1.1 : 1));
            if (inA) for (const [x, y, a] of W.moon) put(x + moonX - x0, y + moonY - top, 255, 224, 150, a);
            if (top < PH || top > PH + waterEnd - h * .4) drawMeteor(dim);
        }
        if (top > PH - h && top < PH + waterEnd) for (let i = 0; i < 90; i++) { // light broken up by small waves
            const a = Math.max(0, Math.sin(time * (.5 + hash(i, 21) * .7) + i * 2.4)) ** 5 * .5, z = hash(i, 22) * 420 | 0, zz = z + Math.ceil((top - PH - z) / 420) * 420, X = (hash(i, 23) * w | 0), l = 3 + hash(i, 24) * 9 | 0;
            if (zz < 6 || zz > waterEnd) continue;
            for (let j = 0; j < l; j++) put(X + j, zz + PH - top, ...(hash(i, 25) < .3 ? [255, 170, 130] : [140, 124, 236]), a);
        }
        for (const r of rings) { const a = time - r.t; for (const d of [0, .45]) { const R = (a - d) * 16; if (R > 1) for (let q = 0; q < R * 5; q++) { const g = q / (R * 5) * 6.283, X = Math.round(r.x + Math.cos(g) * R), Y = Math.round(r.y + Math.sin(g) * R * .28), i = (Y + EXT) * PW + X; if (X >= x0 && Y > HORIZON && Y < PH && (X < 0 || W.layer[i] === WATER)) put(X - x0, Y - top, 255, 196, 190, (1 - a / 2.6) * .8); } } }
        if (inA) { drawCode(top); drawAwakeCat(top); drawFlies(top, 1); }
        if (inB) { drawCode(top - bTop); if (t > 1.5) { drawSleepingCat(top - bTop, smooth(1.6, 1.95, t)); drawBirds(top - bTop, smooth(1.6, 2, t)); } drawFlies(top - bTop, 1 - smooth(1.5, 2, t)); }
        cx.putImageData(data, 0, 0);
        cv.style.transform = `translate3d(0,${-Math.round((cam - top) * k) / k * u}px,0)`;
        root.style.setProperty('--dawn', smooth(1.3, 2, t).toFixed(2));
    }

    // --- Every capture stands on the water and its light falls on the waves -------------------
    const seen = new IntersectionObserver(es => es.forEach(e => { const m = mirrors.find(m => m.fig === e.target); if (m) { m.on = e.isIntersecting; if (m.on) m.paint(); } }), { rootMargin: '60px' });
    const mirrors = $$('.stop .shot').map(fig => {
        const c = el('canvas', 'lf-mirror'), g = c.getContext('2d'), off = document.createElement('canvas'), og = off.getContext('2d'), img = $('img', fig), H = 46;
        c.setAttribute('aria-hidden', 'true'); fig.append(c);
        const m = { fig, on: false, ready: false,
            size() {
                const n = Math.max(20, Math.round(fig.clientWidth / u)); c.width = off.width = n; c.height = off.height = H; c.style.height = H * u + 'px'; m.ready = false;
                if (!img.complete || !img.naturalWidth) return;
                og.setTransform(1, 0, 0, -1, 0, H); og.drawImage(img, 0, img.naturalHeight * .45, img.naturalWidth, img.naturalHeight * .55, 0, 0, n, H); og.setTransform(1, 0, 0, 1, 0, 0);
                og.globalCompositeOperation = 'multiply'; og.fillStyle = '#a99cf0'; og.fillRect(0, 0, n, H);
                og.globalCompositeOperation = 'destination-in'; const f = og.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#000b'); f.addColorStop(.35, '#0006'); f.addColorStop(1, '#0000'); og.fillStyle = f; og.fillRect(0, 0, n, H); og.globalCompositeOperation = 'source-over';
                m.ready = true; m.paint();
            },
            paint() {
                if (!m.ready) return; g.clearRect(0, 0, c.width, H);
                for (let y = 0; y < H; y++) { g.globalAlpha = (y * 7 + (y >> 2)) % 5 === 0 ? .25 : 1; g.drawImage(off, 0, y, c.width, 1, Math.round(Math.sin(time * 1.2 + y * .8 + Math.sin(y * .4) * 2) * (.6 + y / 14)), y, c.width, 1); }
            } };
        img.addEventListener('load', () => m.size()); seen.observe(fig); return m;
    });

    // --- Petting the cat, and ripples where you touch the lake --------------------------------
    cat.onclick = () => { petted = time; if (still) toast('The cat approves.'); };
    addEventListener('click', e => {
        if (still || scrollY > heroBottom || e.target.closest('a,button,dialog,p,h1')) return;
        const x = Math.floor(e.clientX / u) + x0, y = Math.floor(e.clientY / u + cam); if (y > HORIZON + 4 && y < PH && (x < 0 || W.layer[(y + EXT) * PW + x] === WATER)) { rings.push({ x, y, t: time }); if (rings.length > 5) rings.shift(); }
    });

    // --- Clockwork: ten pictures a second, plus one whenever the page moves -------------------
    let lastTick = 0, lastY = -1;
    const frame = now => {
        requestAnimationFrame(frame);
        const due = !still && now - lastTick > 95, moved = scrollY !== lastY;
        if (!due && !moved) return;
        if (due) {
            time += Math.min(.2, (now - lastTick) / 1000); lastTick = now;
            if (wait > 0) wait--; else if (++typed > code.at(-1).n) { code.shift(); code.push(newLine(made++)); typed = 0; wait = 6; }
            while (rings.length && time - rings[0].t > 2.6) rings.shift();
            for (const m of mirrors) if (m.on) m.paint();
        }
        if (moved) { lastY = scrollY; floatSound(); root.classList.toggle('lf-moved', scrollY > 40); }
        draw();
    };
    measure(); root.classList.add('lf-on'); requestAnimationFrame(frame);
    let queued; const again = () => { clearTimeout(queued); queued = setTimeout(measure, 80); };
    addEventListener('resize', again); new ResizeObserver(again).observe($('main')); document.fonts?.ready.then(again);
}
