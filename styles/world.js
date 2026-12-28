// Karr Street: the 3D street behind the home page. Each building is a project; scrolling drives the car.
// The page's text lives in index.html, so everything here is decoration and may fail without losing content.
import * as T from '/assets/three-188.js';

const GAP = 27, PX = 44;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 560;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Cleveland's own clock and calendar set the light and the weather.
const cle = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', month: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).map(p => [p.type, Number(p.value)]));
const month = cle.month, winter = month === 12 || month <= 2, autumn = month >= 10 && month <= 11;
const halfDay = 6.1 - 1.5 * Math.cos((month - 0.5) / 12 * 2 * Math.PI);
const noon = month >= 3 && month <= 10 ? 13.4 : 12.4;
const hour = cle.hour + cle.minute / 60;
export const nightNow = smooth((Math.abs(hour - noon) - halfDay + 0.6) / 1.2);

const lit = [];
const lambert = (color, extra) => new T.MeshLambertMaterial({ color, ...extra });
const mats = {};
const flat = c => mats[c] ??= lambert(c);

function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.round(w); c.height = Math.round(h);
    return [c, c.getContext('2d')];
}
function tex(c) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
function glowing(color, glow, day = 0, night = 1) {
    const m = lambert(0xffffff, { map: tex(color), emissive: 0xffffff, emissiveMap: tex(glow), emissiveIntensity: day });
    lit.push([m, day, night]);
    return m;
}
function box(g, w, h, d, color, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof color === 'object' ? color : flat(color));
    m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m);
    return m;
}
function shape(g, points, depth, color, x = 0, y = 0, z = 0) {
    const s = new T.Shape(points.map(p => new T.Vector2(...p)));
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), typeof color === 'object' ? color : flat(color));
    m.position.set(x, y, z); m.castShadow = true; g.add(m);
    return m;
}
function tube(g, r, h, color, x, y, z, r2 = r, seg = 20) {
    const m = new T.Mesh(new T.CylinderGeometry(r2, r, h, seg), typeof color === 'object' ? color : flat(color));
    m.position.set(x, y + h / 2, z); m.castShadow = true; g.add(m);
    return m;
}
function snow(g, w, d, x, y, z) {
    if (winter) box(g, w, 0.28, d, 0xf7fbff, x, y, z);
}

// Paint a wall once for daylight and once for what glows after dark.
function wall(w, h, base, draw, brick) {
    const [c, a] = canvas(w * PX, h * PX), [e, b] = canvas(w * PX, h * PX);
    a.scale(PX, PX); b.scale(PX, PX);
    a.fillStyle = base; a.fillRect(0, 0, w, h);
    b.fillStyle = '#000'; b.fillRect(0, 0, w, h);
    if (brick) {
        for (let y = 0, r = 0; y < h; y += 0.24, r++) for (let x = (r % 2) * -0.3; x < w; x += 0.6) {
            a.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${rnd() * 0.09})`; a.fillRect(x, y, 0.57, 0.21);
        }
    }
    const pen = {
        a, b,
        rect(x, y, ww, hh, color, glow) { a.fillStyle = color; a.fillRect(x, y, ww, hh); if (glow) { b.fillStyle = glow; b.fillRect(x, y, ww, hh); } },
        window(x, y, ww, hh, o = {}) {
            const { frame = '#f6f3ea', glass = '#9fcbdc', glow = '#ffd488', arch, bars = 1, rows = 1 } = o;
            const path = (q, p) => {
                q.beginPath();
                if (arch) { q.moveTo(x - p, y + hh + p); q.lineTo(x - p, y + ww / 2); q.arc(x + ww / 2, y + ww / 2, ww / 2 + p, Math.PI, 0); q.lineTo(x + ww + p, y + hh + p); }
                else q.rect(x - p, y - p, ww + 2 * p, hh + 2 * p);
                q.closePath(); q.fill();
            };
            a.fillStyle = frame; path(a, 0.13);
            const s = a.createLinearGradient(x, y, x + ww, y + hh);
            s.addColorStop(0, '#e6f6fb'); s.addColorStop(0.45, glass); s.addColorStop(1, glass);
            a.fillStyle = s; path(a, 0); b.fillStyle = glow; path(b, 0);
            for (const [q, f] of [[a, frame], [b, '#000']]) {
                q.fillStyle = f;
                for (let i = 1; i <= bars; i++) q.fillRect(x + ww * i / (bars + 1) - 0.04, y, 0.08, hh);
                for (let i = 1; i <= rows; i++) q.fillRect(x, y + hh * i / (rows + 1) - 0.04, ww, 0.08);
            }
        },
        door(x, y, ww, hh, color, glow = '#ffd488') {
            a.fillStyle = '#f6f3ea'; a.fillRect(x - 0.12, y - 0.12, ww + 0.24, hh + 0.12);
            a.fillStyle = color; a.fillRect(x, y, ww, hh);
            pen.rect(x + 0.22, y + 0.25, ww - 0.44, hh * 0.45, '#9fcbdc', glow);
            a.fillStyle = '#ffd76a'; a.fillRect(x + ww - 0.26, y + hh * 0.56, 0.1, 0.24);
        },
    };
    draw?.(pen);
    return glowing(c, e);
}
function front(g, w, h, mat, y = 0, z = 0.02, x = 0) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(x, y + h / 2, z); m.receiveShadow = true; g.add(m);
    return m;
}
function sign(g, text, w, h, { bg = '#fff', fg = '#16211e', y = 0, x = 0, z = 0.3, weight = 800, border, day = 0.12, night = 0.95, size = 0.6, depth = 0.22 } = {}) {
    const k = small ? 60 : 90, [c, a] = canvas(w * k, h * k);
    a.fillStyle = bg; a.fillRect(0, 0, c.width, c.height);
    if (border) { a.strokeStyle = border; a.lineWidth = k * 0.09; a.strokeRect(k * 0.12, k * 0.12, c.width - k * 0.24, c.height - k * 0.24); }
    const lines = text.split('\n'); let f = h * k * size / lines.length;
    a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillStyle = fg;
    const set = () => { a.font = `${weight} ${f}px Overpass, Arial, sans-serif`; };
    for (set(); Math.max(...lines.map(l => a.measureText(l).width)) > c.width * 0.9; set()) f *= 0.95;
    lines.forEach((l, i) => a.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * f * 1.14 + f * 0.06));
    if (depth) box(g, w, h, depth, bg, x, y, z - depth / 2 - 0.01);
    const m = front(g, w, h, glowing(c, c, day, night), y, z, x);
    return m;
}
function awning(g, w, y, c1, c2, x = 0) {
    const n = Math.round(w / 0.9), [c, a] = canvas(n * 32, 64);
    for (let i = 0; i < n; i++) { a.fillStyle = i % 2 ? c1 : c2; a.fillRect(i * 32, 0, 32, 64); }
    const m = new T.Mesh(new T.PlaneGeometry(w, 2), lambert(0xffffff, { map: tex(c), side: T.DoubleSide }));
    m.rotation.x = -0.95; m.position.set(x, y, 0.85); m.castShadow = true; g.add(m);
}
function shell(g, w, h, d, color, mat, trim = '#f6f3ea') {
    box(g, w, h, d, color, 0, 0, -d / 2); front(g, w, h, mat);
    box(g, w + 0.5, 0.45, d + 0.5, trim, 0, h, -d / 2); snow(g, w + 0.3, d + 0.3, 0, h + 0.45, -d / 2);
}
function gable(g, w, h, d, color, y) {
    const r = shape(g, [[-w / 2 - 0.5, 0], [w / 2 + 0.5, 0], [0, h]], d + 0.8, color, 0, y, -d - 0.4);
    if (winter) for (const s of [-1, 1]) {
        const len = Math.hypot(w / 2 + 0.5, h), m = box(g, len, 0.25, d + 0.9, 0xf7fbff);
        m.position.set(s * (w / 4 + 0.25), y + h / 2 + 0.12, -d / 2); m.rotation.z = -s * Math.atan2(h, w / 2 + 0.5);
    }
    return r;
}

const spin = []; // [object, axis, speed]
const puffs = [], tickers = [], bob = [], sway = [], wings = [], snaps = [];

// One builder per stop, in the order of the list in index.html.
const shops = {
    home(g) {
        const m = wall(11, 5, '#f3e3c3', p => {
            p.door(1.6, 2, 1.5, 3, '#00664f'); p.window(4, 1.7, 1.7, 1.9); p.window(7.7, 1.4, 2.4, 1); p.rect(7.3, 2.6, 3.1, 2.4, '#fff', '#6b5836');
            p.a.fillStyle = '#cfd6d3'; for (let i = 1; i < 5; i++) p.a.fillRect(7.3, 2.6 + i * 0.48, 3.1, 0.05);
        });
        box(g, 11, 5, 8, '#f3e3c3', 0, 0, -4); front(g, 11, 5, m); gable(g, 11, 3.6, 8, '#a4493a', 5);
        const top = wall(3, 2, '#f3e3c3', p => p.window(0.75, 0.4, 1.5, 1.4)); front(g, 3, 2, top, 5.4, 0.45);
        box(g, 1, 3.4, 1, '#8b3f33', 3, 6.2, -5); snow(g, 1.1, 1.1, 3, 9.6, -5);
        sign(g, 'KARR', 2.2, 0.7, { bg: '#00664f', fg: '#fff', y: 3.45, x: 0.1, border: '#fff' });
        box(g, 3.4, 0.06, 3, '#c9ccc6', 3.3, 0.16, 1.5);
    },
    music(g) {
        shell(g, 12, 8, 8, '#4a2f6b', wall(12, 8, '#5b3a82', p => {
            p.window(0.9, 4, 6.6, 3, { bars: 2, rows: 0, frame: '#ffcf4a' }); p.door(8.7, 4.2, 1.7, 3.8, '#ffcf4a');
            for (const x of [1.4, 4.6, 8.6]) p.window(x, 1, 1.9, 1.6);
            for (let i = 0; i < 8; i++) for (const q of [p.a, p.b]) { q.fillStyle = ['#e8474c', '#31a7d6', '#ffcf4a', '#35b37e'][i % 4]; q.fillRect(1.1 + i * 0.8, 5.9, 0.62, 0.62); }
        }, true), '#ffcf4a');
        sign(g, 'SK Music', 7, 1.15, { bg: '#1d1230', fg: '#ffcf4a', y: 4.15, x: -1.6, z: 0.4 });
        const [c, a] = canvas(512, 512); a.translate(256, 256);
        for (let r = 256; r > 90; r -= 7) { a.fillStyle = (r / 7 | 0) % 2 ? '#17141c' : '#2a2531'; a.beginPath(); a.arc(0, 0, r, 0, 7); a.fill(); }
        a.fillStyle = '#e8474c'; a.beginPath(); a.arc(0, 0, 90, 0, 7); a.fill(); a.fillStyle = '#fff'; a.font = '900 60px Overpass, Arial'; a.textAlign = 'center'; a.fillText('SK', 0, -18); a.beginPath(); a.arc(0, 26, 10, 0, 7); a.fill();
        a.fillStyle = 'rgba(255,255,255,.16)'; for (const s of [0, Math.PI]) { a.beginPath(); a.moveTo(0, 0); a.arc(0, 0, 250, s + 0.3, s + 0.75); a.fill(); }
        const disc = new T.Mesh(new T.CircleGeometry(3, 48), glowing(c, c, 0.05, 0.55)); disc.position.set(0, 11.5, -1.6); g.add(disc); spin.push([disc, 'z', -1.6]);
        const back = tube(g, 3.02, 0.25, '#17141c', 0, 0, 0, 3.02, 40); back.rotation.x = Math.PI / 2; back.position.set(0, 11.5, -1.76);
        box(g, 0.4, 1, 0.4, '#1d1230', -1.4, 8.4, -1.9); box(g, 0.4, 1, 0.4, '#1d1230', 1.4, 8.4, -1.9);
    },
    aba(g) {
        shell(g, 14, 7, 8, '#e9f2f4', wall(14, 7, '#f4fafb', p => {
            for (const x of [0.8, 4, 9.5]) p.window(x, 3.4, 2.4, 2.4, { frame: '#1f7f95' });
            p.door(7.1, 3.5, 1.8, 3.5, '#1f7f95'); ['#e8474c', '#ffc21a', '#35b37e', '#31a7d6'].forEach((c, i) => p.rect(i * 3.5, 6.4, 3.5, 0.6, c));
        }), '#1f7f95');
        sign(g, 'On Target ABA', 8.6, 1.5, { fg: '#1f5f75', x: 1.2, y: 4.1 });
        [[1.9, '#e8474c'], [1.35, '#ffffff'], [0.85, '#e8474c'], [0.35, '#ffffff']].forEach(([r, c], i) => { const m = new T.Mesh(new T.CircleGeometry(r, 40), flat(c)); m.position.set(-4.9, 6.2, 0.4 + i * 0.03); g.add(m); });
        for (const [x, c] of [[-5.4, '#ffc21a'], [-4.5, '#31a7d6']]) { const b = new T.Mesh(new T.SphereGeometry(0.42, 16, 12), flat(c)); b.position.set(x, 0.6, 1.8); b.castShadow = true; g.add(b); }
    },
    silver(g) {
        const face = wall(12, 6.4, '#eef3fc', p => {
            for (const x of [0.9, 9.1]) p.window(x, 1.9, 2, 3.3, { arch: true, rows: 2, frame: '#7f9fd8', glass: '#c9d8f6', glow: '#ffe6c0' });
            p.window(3.6, 1.5, 1.3, 1.6, { frame: '#7f9fd8' }); p.window(7.1, 1.5, 1.3, 1.6, { frame: '#7f9fd8' }); p.door(5.2, 3, 1.6, 3.4, '#8f7cc8');
        });
        box(g, 12, 6.4, 8, '#dfe7f6', 0, 0, -4); front(g, 12, 6.4, face); gable(g, 12, 3.8, 8, '#7f9fd8', 6.4);
        sign(g, 'Silverblue Connections', 7.4, 1, { bg: '#10254f', fg: '#fff', y: 6.15, z: 0.75 });
        for (const x of [-4.1, 4.1]) { box(g, 2.6, 0.7, 0.8, '#8f7cc8', x, 0.05, 0.6); for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), flat(['#b9a6ea', '#8fc6f0', '#ffffff'][i % 3])); b.position.set(x - 1 + i * 0.4, 0.92, 0.65); g.add(b); } }
        const fly = new T.Group();
        for (const s of [-1, 1]) { const w = new T.Group(), q = new T.Shape(); q.moveTo(0, 0); q.bezierCurveTo(0.6, 1.9, 2.5, 2.3, 2.5, 1.1); q.bezierCurveTo(2.5, 0.3, 1.4, 0, 1, -0.05); q.bezierCurveTo(2, -0.4, 1.9, -1.6, 1, -1.5); q.bezierCurveTo(0.4, -1.4, 0.1, -0.7, 0, 0); const m = new T.MeshLambertMaterial({ color: 0x6fa3ee, emissive: 0x7f9fff, emissiveIntensity: 0.1, side: T.DoubleSide }); lit.push([m, 0.15, 0.7]); w.add(new T.Mesh(new T.ShapeGeometry(q, 16), m)); w.scale.x = s; fly.add(w); wings.push([w, s]); }
        box(fly, 0.16, 1.7, 0.16, '#10254f', 0, -0.9); fly.position.set(2.6, 11.6, 0); fly.rotation.set(-0.35, 0, -0.25); fly.scale.setScalar(0.85); g.add(fly);
    },
    video(g) {
        shell(g, 13, 6.8, 8, '#23303a', wall(13, 6.8, '#2f6f57', p => {
            p.rect(0.7, 2.6, 6.6, 3.5, '#f6f3ea', '#5c6b60'); p.rect(0.95, 2.85, 6.1, 3, '#1c4f8f', '#9fd2ff');
            for (const q of [p.a, p.b]) { q.fillStyle = '#ffd76a'; q.beginPath(); q.arc(5.7, 3.7, 0.55, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(3.3, 3.5); q.lineTo(3.3, 5.1); q.lineTo(4.7, 4.3); q.fill(); }
            p.door(10.4, 3, 1.7, 3.8, '#23303a'); p.window(8.1, 3, 1.6, 2);
        }), '#f6f3ea');
        sign(g, 'Camp Movie Maker', 9.4, 1.3, { bg: '#f6f3ea', fg: '#1d4a3a', y: 4.75 });
        const clap = new T.Group(); box(clap, 4.4, 2.8, 0.4, '#23303a', 0, 0); const arm = new T.Group(); const bar = box(arm, 4.4, 0.7, 0.42, '#23303a', 2.2, 0); for (let i = 0; i < 4; i++) { box(arm, 0.5, 0.71, 0.44, '#f6f3ea', 0.6 + i * 1.1, 0); box(clap, 0.5, 0.3, 0.42, '#f6f3ea', -1.6 + i * 1.1, 2.45); } arm.position.set(-2.2, 2.9, 0); arm.rotation.z = 0.3; clap.add(arm); clap.position.set(-3, 7.25, -2.4); g.add(clap); snaps.push(arm);
        for (const [x, y, r] of [[3, 9.1, 1.35], [5, 8.7, 0.95]]) { const m = tube(g, r, 0.4, '#8fa39b', 0, 0, 0, r, 28); m.rotation.x = Math.PI / 2; m.position.set(x, y, -2.4); for (let i = 0; i < 5; i++) { const h = new T.Mesh(new T.CircleGeometry(r * 0.2, 14), flat('#23303a')); h.position.set(x + Math.cos(i * 1.257) * r * 0.58, y + Math.sin(i * 1.257) * r * 0.58, -2.18); g.add(h); } }
    },
    dinner(g) {
        shell(g, 12, 7.4, 8, '#8f3b2e', wall(12, 7.4, '#a6483a', p => {
            p.window(0.8, 3.9, 4, 2.5, { bars: 2, rows: 0 }); p.window(7.2, 3.9, 4, 2.5, { bars: 2, rows: 0 }); p.door(5.2, 3.9, 1.6, 3.5, '#2b2320');
            for (const x of [1.4, 5, 8.6]) p.window(x, 0.7, 2, 1.1);
        }, true));
        awning(g, 11.4, 4, '#ffffff', '#c7392f'); sign(g, 'Dinner Done', 7, 1.2, { bg: '#2b2320', fg: '#ffe2a6', y: 4.65, z: 0.4 });
        for (const x of [-3.6, 3.6]) { tube(g, 0.06, 1, '#2b2320', x, 0.1, 2.1); tube(g, 0.75, 0.08, '#f6f3ea', x, 1.1, 2.1); for (const s of [-1, 1]) box(g, 0.45, 0.6, 0.45, '#2b2320', x + s * 1.15, 0.1, 2.1); }
        tube(g, 0.4, 1.6, '#6e7b78', 3.8, 7.8, -4);
        for (let i = 0; i < 5; i++) { const p = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), lambert(0xffffff, { transparent: true, opacity: 0.5 })); g.add(p); puffs.push([p, i / 5, 3.8, 9.6, -4]); }
    },
    shul(g) {
        const face = wall(14, 8.5, '#e6d7b4', p => {
            for (const x of [1.1, 3.6, 8.9, 11.4]) p.window(x, 2.4, 1.5, 4.2, { arch: true, bars: 1, rows: 3, glow: '#ffcf70' });
            p.window(6, 4.1, 2, 4.4, { arch: true, bars: 1, rows: 0, frame: '#6b4226', glass: '#8a5a35', glow: '#7a4a22' });
        }, true);
        box(g, 14, 8.5, 10, '#d8c79f', 0, 0, -5); front(g, 14, 8.5, face); gable(g, 14, 3.6, 10, '#c9b78c', 8.5);
        for (const s of [-1, 1]) {
            tube(g, 1.7, 0.6, '#f6f3ea', s * 6.2, 8.5, -1.4, 1.7, 24); tube(g, 1.4, 1.6, '#e6d7b4', s * 6.2, 9.1, -1.4, 1.4, 24);
            const d = new T.Mesh(new T.SphereGeometry(1.6, 24, 12, 0, 7, 0, Math.PI / 2), flat(winter ? '#eef4f6' : '#3f8f80')); d.position.set(s * 6.2, 10.7, -1.4); d.castShadow = true; g.add(d);
        }
        for (let i = 0; i < 3; i++) box(g, 5 - i * 0.8, 0.2, 2 - i * 0.6, '#cfcabb', 0, i * 0.2 + 0.05, 1 - i * 0.3);
        sign(g, 'Khal Yereim', 6.4, 1.1, { bg: '#e6d7b4', fg: '#6b4226', y: 8.7, z: 0.6, depth: 0 });
    },
    kollel(g) {
        shell(g, 13, 8.4, 8, '#7a3327', wall(13, 8.4, '#8c3d30', p => {
            for (const y of [1, 4.7]) for (const x of [0.8, 3.5, 8.1, 10.8]) {
                p.window(x, y, 1.6, 2.4, { rows: 0, bars: 0 });
                for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) for (const q of [p.a, p.b]) { q.fillStyle = ['#5a2d1c', '#2d4b6b', '#7a5b22', '#3d5f3b'][(i + r) % 4]; q.fillRect(x + 0.08 + i * 0.21, y + 0.25 + r * 0.8, 0.17, 0.5); }
            }
            p.door(5.75, 4.7, 1.6, 3.7, '#24382f');
        }, true));
        sign(g, 'Torah Life Kollel', 7.6, 1.1, { bg: '#24382f', fg: '#f2deae', y: 3.75, z: 0.35 }); box(g, 3, 0.25, 1.4, '#f6f3ea', 0, 3.3, 0.7);
    },
    handy(g) {
        shell(g, 13, 6, 8, '#d9822b', wall(13, 6, '#f0a044', p => {
            p.rect(0.9, 1.9, 6.4, 4.1, '#e9ece8', '#7d6a45'); p.a.fillStyle = '#b9c0bb'; for (let i = 1; i < 7; i++) p.a.fillRect(0.9, 1.9 + i * 0.58, 6.4, 0.06);
            p.door(10.4, 2.3, 1.6, 3.7, '#24382f'); p.window(8, 2.5, 1.8, 1.8);
        }), '#24382f');
        sign(g, 'Y.S. Handymen', 8, 1.3, { bg: '#24382f', fg: '#ffc21a', y: 6.6, x: -1.6, z: 0.1 });
        const w = new T.Group(); box(w, 0.8, 5, 0.5, '#aeb9bd', 0, -2.5); const ring = new T.Mesh(new T.TorusGeometry(0.95, 0.4, 10, 24, 4.6), flat('#aeb9bd')); ring.rotation.z = 2.4; ring.position.y = 3.2; w.add(ring); const eye = new T.Mesh(new T.TorusGeometry(0.6, 0.3, 10, 24), flat('#aeb9bd')); eye.position.y = -2.9; w.add(eye);
        w.position.set(4.7, 9.4, -2.6); w.rotation.z = -0.5; w.traverse(o => { o.castShadow = true; }); g.add(w);
        for (const s of [0, 0.8]) { const l = box(g, 0.1, 5.6, 0.1, '#e7c14a', -6.2 + s, 0, 0.9); l.rotation.x = -0.2; } for (let i = 0; i < 8; i++) box(g, 0.8, 0.08, 0.1, '#e7c14a', -5.8, 0.5 + i * 0.62, 1.38 - i * 0.123);
    },
    news(g) {
        shell(g, 10, 12, 8, '#33506b', wall(10, 12, '#3f6283', p => {
            for (let y = 0.8; y < 6.6; y += 1.9) for (let x = 0.7; x < 9; x += 1.8) p.window(x, y, 1.2, 1.3, { bars: 0, rows: 0, frame: '#d7e3ea', glow: rnd() < 0.65 ? '#ffe3a8' : '#1c2733' });
            p.window(0.8, 9.1, 5.4, 2.4, { bars: 2, rows: 0, frame: '#d7e3ea' }); p.door(7.2, 8.9, 1.6, 3.1, '#c7392f');
        }), '#d7e3ea');
        const text = 'SK NEWS   •   LIVE FEED   •   TEXT ALERTS   •   CHATS   •   ', [c, a] = canvas(2048, 96); a.fillStyle = '#1a0a08'; a.fillRect(0, 0, 2048, 96); a.fillStyle = '#ff9a3c'; a.font = '900 66px Overpass, Arial'; a.textBaseline = 'middle'; a.fillText(text, 10, 53, 2030);
        const m = glowing(c, c, 0.7, 1); for (const t of [m.map, m.emissiveMap]) { t.wrapS = T.RepeatWrapping; t.repeat.x = 0.5; }
        box(g, 10.6, 1.25, 0.5, '#1a0a08', 0, 3.55, 0.25); front(g, 10.4, 1.05, m, 3.65, 0.52); tickers.push(m);
        sign(g, 'SK News', 6, 1.6, { bg: '#c7392f', fg: '#fff', y: 12.7, z: -0.4 }); tube(g, 0.09, 4, '#d7e3ea', 3.8, 12.4, -4); box(g, 2, 0.1, 0.1, '#d7e3ea', 3.8, 15, -4); box(g, 1.2, 0.1, 0.1, '#d7e3ea', 3.8, 15.7, -4);
    },
    led(g) {
        shell(g, 11, 7, 8, '#23303a', wall(11, 7, '#2c3c48', p => {
            p.window(0.7, 3.2, 6.8, 3, { bars: 1, rows: 0, frame: '#e9f0f2', glow: '#5b7484' }); p.door(8.5, 3.1, 1.6, 3.9, '#e9f0f2');
            [['104', 1], ['2118', 3.4], ['36', 6]].forEach(([n, x]) => { for (const q of [p.a, p.b]) { q.fillStyle = '#eafcff'; q.font = '800 1.05px Overpass, Arial'; q.fillText(n, x, 5.1); } });
        }), '#e9f0f2');
        sign(g, 'AddressIt LED', 6.6, 1.1, { bg: '#23303a', fg: '#eafcff', y: 4.8, z: 0.3 });
        sign(g, '216', 7.4, 4, { bg: '#0f171d', fg: '#7ff0ff', y: 7.7, z: -0.6, size: 0.95, weight: 900, day: 0.9, night: 1.3 });
    },
    games(g) {
        shell(g, 13, 7, 8, '#a8265e', wall(13, 7, '#c93475', p => {
            for (let y = 0; y < 2; y++) for (let x = 0; x < 13; x++) p.rect(x, 6 + y * 0.5, 1, 0.5, (x + y) % 2 ? '#fff' : '#23132b');
            p.window(0.9, 2.8, 4.2, 2.7, { bars: 1, rows: 0, glow: '#8df0ff', frame: '#ffcf4a' }); p.window(8, 2.8, 4.2, 2.7, { bars: 1, rows: 0, glow: '#c9a2ff', frame: '#ffcf4a' }); p.door(5.7, 2.9, 1.7, 3.1, '#23132b', '#ffcf4a');
        }), '#ffcf4a');
        sign(g, 'SK Games', 8, 1.6, { bg: '#23132b', fg: '#ffcf4a', y: 4.7, border: '#8df0ff', day: 0.4 });
        const pawn = (x, c) => { const pts = [[0, 0], [1.3, 0], [1.3, 0.4], [0.9, 0.7], [0.5, 1.9], [0.8, 2.1], [0.8, 2.3], [0.4, 2.45], [0.75, 2.9], [0.8, 3.3], [0.5, 3.85], [0, 4]].map(p => new T.Vector2(...p)); const m = new T.Mesh(new T.LatheGeometry(pts, 28), flat(c)); m.position.set(x, 7.45, -3); m.castShadow = true; g.add(m); };
        const rook = (x, c) => { const pts = [[0, 0], [1.4, 0], [1.4, 0.4], [0.95, 0.8], [0.8, 2.9], [1.2, 3.2], [1.2, 3.8], [0, 3.8]].map(p => new T.Vector2(...p)); const m = new T.Mesh(new T.LatheGeometry(pts, 28), flat(c)); m.position.set(x, 7.45, -3); m.castShadow = true; g.add(m); for (let i = 0; i < 6; i++) box(g, 0.45, 0.5, 0.45, c, x + Math.cos(i * 1.047) * 0.9, 11.2, -3 + Math.sin(i * 1.047) * 0.9); };
        rook(-3.4, '#f6f3ea'); pawn(0, '#23132b'); pawn(3.4, '#f6f3ea');
    },
    tools(g) {
        shell(g, 13, 5.4, 7, '#c22f2a', wall(13, 5.4, '#d93a33', p => {
            p.rect(0, 0.2, 13, 0.18, '#8f1f1c'); p.window(0.8, 1.8, 3.4, 2.4, { bars: 1, rows: 0 }); p.window(8.8, 1.8, 3.4, 2.4, { bars: 1, rows: 0 }); p.door(5.7, 1.9, 1.6, 3.5, '#f6f3ea');
        }), '#aeb9bd');
        box(g, 13.4, 1.7, 7.4, '#c22f2a', 0, 5.85, -3.5); for (const x of [-4, 4]) { box(g, 1.1, 1.5, 0.3, '#e3e8e6', x, 5.1, 0.35); box(g, 0.5, 3, 0.5, '#aeb9bd', x, 7.5, -3.5); } const h = tube(g, 0.45, 8.8, '#23303a', 0, 0, 0); h.rotation.z = Math.PI / 2; h.position.set(0, 10.4, -3.5); snow(g, 13, 7, 0, 7.55, -3.5);
        sign(g, 'SK Tools', 5.6, 1.5, { bg: '#fff', fg: '#c22f2a', y: 5.95, z: 0.5 });
    },
    jtech(g) {
        shell(g, 13, 6.6, 8, '#1d5fa8', wall(13, 6.6, '#2a74c4', p => {
            p.window(0.8, 2.6, 5, 3, { bars: 2, rows: 0 }); p.window(8.9, 2.6, 3.2, 3, { bars: 1, rows: 0 }); p.door(6.6, 2.7, 1.6, 3.9, '#fff');
        }), '#ffffff');
        sign(g, 'JTech Forums', 8, 1.3, { fg: '#1d5fa8', y: 4.75 });
        const f = new T.Group(); box(f, 3, 4.2, 0.6, '#2b3338', 0, 0, 0); box(f, 3, 4.2, 0.6, '#38434a', 0, 4.35, 0).rotation.x = 0;
        const [c, a] = canvas(256, 256); a.fillStyle = '#bfe9ff'; a.fillRect(0, 0, 256, 256); a.fillStyle = '#1d3b56'; a.font = '800 92px Overpass, Arial'; a.textAlign = 'center'; a.fillText('9:41', 128, 120); a.font = '700 38px Overpass, Arial'; a.fillText('1 new post', 128, 190);
        front(f, 2.4, 2.6, glowing(c, c, 0.3, 1), 5.3, 0.32); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) box(f, 0.62, 0.55, 0.14, '#e3eaec', -0.8 + k * 0.8, 0.35 + r * 0.8, 0.34);
        f.position.set(0, 7, -3); f.rotation.y = -0.22; g.add(f); bob.push(f);
    },
    filter(g) {
        shell(g, 13, 8, 8, '#8d979b', wall(13, 8, '#a7b1b5', p => {
            for (let x = 0; x < 13; x += 1.3) p.rect(x, 0, 0.04, 8, '#8d979b'); for (let y = 0; y < 8; y += 1.33) p.rect(0, y, 13, 0.04, '#8d979b');
            for (const x of [0.8, 10.6]) { p.rect(x, 3.2, 1.6, 2.6, '#38434a', '#7a1f1a'); p.a.fillStyle = '#c9d2d5'; for (let i = 0; i < 4; i++) p.a.fillRect(x + 0.2 + i * 0.36, 3.2, 0.1, 2.6); }
        }), '#6e797e');
        const v = new T.Group(); const ring = (r, d, c, z) => { const m = tube(v, r, d, c, 0, 0, 0, r, 48); m.rotation.x = Math.PI / 2; m.position.set(0, 0, z); }; ring(2.75, 0.4, '#5a666b', 0.1); ring(2.35, 0.7, '#c9d2d5', 0.3); ring(1.7, 0.2, '#9aa5a9', 0.75);
        for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.SphereGeometry(0.14, 10, 8), flat('#6e797e')); m.position.set(Math.cos(i * 0.5236) * 2.02, Math.sin(i * 0.5236) * 2.02, 0.68); v.add(m); }
        const wheel = new T.Group(); wheel.add(new T.Mesh(new T.TorusGeometry(0.95, 0.12, 10, 32), flat('#ffc21a'))); for (let i = 0; i < 3; i++) { const b = box(wheel, 2.3, 0.14, 0.14, '#ffc21a', 0, -0.07); b.rotation.z = i * 1.047; } wheel.position.z = 1.05; v.add(wheel); spin.push([wheel, 'z', 0.6]);
        v.position.set(0, 3, 0); g.add(v); sign(g, 'ShalomKarr Filter', 9.4, 1.2, { bg: '#23303a', fg: '#fff', y: 6.3 });
    },
    lot(g) {
        box(g, 16, 0.12, 9, winter ? '#eef4f6' : '#b08a5a', 0, 0.02, -4.5);
        for (let i = -4; i <= 4; i++) { box(g, 0.14, 1.3, 0.14, '#fff', i * 1.9, 0, 0.3); if (i < 4) for (const y of [0.45, 0.95]) box(g, 1.9, 0.16, 0.08, i % 2 ? '#fff' : '#ff7a2f', i * 1.9 + 0.95, y, 0.3); }
        for (const x of [-3.7, 3.7]) box(g, 0.35, 6.6, 0.35, '#8a6a42', x, 0, -1.2);
        sign(g, 'YOUR PROJECT\nHERE', 9.4, 3.9, { bg: '#ff7a2f', fg: '#16211e', y: 2.7, z: -0.85, border: '#16211e', size: 0.66, weight: 900, day: 0.2, night: 0.9 });
        const crane = new T.Group(); box(crane, 0.9, 15, 0.9, '#ffc21a'); const arm = new T.Group(); box(arm, 14, 0.7, 0.7, '#ffc21a', 4, 0); box(arm, 1.8, 1.4, 1.2, '#8d979b', -3, -0.7); box(arm, 0.06, 5, 0.06, '#23303a', 8, -5); box(arm, 1.6, 1.2, 1.6, '#a6483a', 8, -6.2); arm.position.y = 15; crane.add(arm); crane.position.set(4.6, 0, -7); g.add(crane); sway.push(arm);
        for (const x of [-6, -5]) { tube(g, 0.32, 0.9, '#ff7a2f', x, 0.1, 1.4, 0.06, 12); }
    },
};


function makeCar() {
    const car = new T.Group(), body = new T.Group(), paint = lambert('#ffc21a'); car.add(body);
    const ex = (pts, depth, color, bevel) => {
        const s = new T.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p);
        const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 }), typeof color === 'object' ? color : flat(color)); m.position.z = -depth / 2; m.castShadow = true; body.add(m); return m;
    };
    ex([[-2.2, 0.5], [-2.3, 1.25], [-2.2, 1.45, -1.9, 1.48], [-1.55, 2.25], [-1.4, 2.5, -1.05, 2.5], [0.5, 2.5], [0.8, 2.5, 0.95, 2.3], [1.45, 1.5], [2.15, 1.38], [2.45, 1.3, 2.45, 1], [2.45, 0.5]], 1.7, paint, 0.14);
    ex([[-1.6, 1.55], [-1.2, 2.3], [-0.2, 2.3], [-0.2, 1.55]], 2.02, '#22343f'); ex([[0, 1.55], [0, 2.3], [0.6, 2.3], [1.15, 1.55]], 2.02, '#22343f');
    box(body, 4.6, 0.16, 2.06, '#23303a', 0.08, 0.42);
    const [c, a] = canvas(512, 128); a.fillStyle = '#16211e'; a.font = '900 108px Overpass, Arial'; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText('KARR', 256, 70);
    const d = new T.Mesh(new T.PlaneGeometry(1.9, 0.47), lambert(0xffffff, { map: tex(c), transparent: true })); d.position.set(-0.1, 1.12, 1.0); body.add(d);
    const lamp = new T.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0xffe9a8, emissiveIntensity: 0.1 }); lit.push([lamp, 0.1, 1.4]); const tail = new T.MeshLambertMaterial({ color: 0xc7392f, emissive: 0xff2a1c, emissiveIntensity: 0.1 }); lit.push([tail, 0.1, 1.2]);
    for (const z of [-0.68, 0.68]) { box(body, 0.14, 0.26, 0.42, lamp, 2.55, 0.92, z); box(body, 0.14, 0.26, 0.36, tail, -2.4, 0.95, z); }
    const beam = new T.Mesh(new T.ConeGeometry(1.9, 7.5, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffeeb0, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.rotation.z = Math.PI / 2; beam.position.set(6.2, 0.95, 0); body.add(beam);
    const wheels = []; for (const x of [-1.45, 1.5]) for (const z of [-0.92, 0.92]) { const w = new T.Group(); const t = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.36, 22), flat('#1d2427')); t.rotation.x = Math.PI / 2; w.add(t); const h = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.38, 6), flat('#e3e8e6')); h.rotation.x = Math.PI / 2; w.add(h); w.position.set(x, 0.5, z); car.add(w); wheels.push(w); }
    const shade = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: 0x0b1420, transparent: true, opacity: 0.28, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.scale.set(2.8, 1.35, 1); shade.position.y = 0.03; car.add(shade);
    return { car, body, wheels, beam, paint, shade };
}

export async function startWorld({ canvas: el, stage, ids, onPick, found = [] }) {
    await Promise.all(['800 40px Overpass', '900 40px Overpass'].map(f => document.fonts.load(f))).catch(() => {});
    const renderer = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75));
    renderer.shadowMap.enabled = !small; renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 1, 320);
    scene.fog = new T.Fog(0xdff1fa, 60, 210);
    const hemi = new T.HemisphereLight(0xffffff, 0x9aa891, 2), sun = new T.DirectionalLight(0xfff1d6, 2.4), glow = new T.PointLight(0xffc97a, 0, 30, 1.6);
    sun.castShadow = !small; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 34, bottom: -22, near: 1, far: 130 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06;
    scene.add(hemi, sun, sun.target, glow);

    const L = ids.length * GAP, mid = (ids.length - 1) * GAP / 2, len = L + 260;
    const ground = (w, d, color, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), flat(color)); m.rotation.x = -Math.PI / 2; m.position.set(mid, y, z); m.receiveShadow = true; scene.add(m); return m; };
    ground(len, 260, winter ? '#e8f0f4' : autumn ? '#a9a765' : '#8dbb6a', -0.02, -60);
    ground(len, 9.4, '#474f54', 0.01, 8.3); ground(len, 3.5, '#cfd3cd', 0.05, 1.85); ground(len, 2.6, '#cfd3cd', 0.05, 14.3);
    box(scene, len, 0.16, 0.25, '#e6e8e3', mid, 0, 3.6); box(scene, len, 0.16, 0.25, '#e6e8e3', mid, 0, 13);
    const many = (geo, mat, list, shadow) => { const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(); list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, color], i) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (color) m.setColorAt(i, new T.Color(color)); }); m.castShadow = !!shadow; m.frustumCulled = false; scene.add(m); return m; };
    const cube = new T.BoxGeometry(1, 1, 1);
    many(cube, flat('#ffc21a'), Array.from({ length: Math.ceil(len / 5) }, (_, i) => [mid - len / 2 + i * 5, 0.03, 8.3, 2.4, 0.03, 0.18]));
    if (winter) many(new T.SphereGeometry(1, 9, 6), flat('#f7fbff'), Array.from({ length: Math.ceil(len / 2.2) }, (_, i) => [mid - len / 2 + i * 2.2 + rnd(), 0, i % 2 ? 3.35 : 13.3, 1 + rnd() * 0.7, 0.25 + rnd() * 0.3, 0.5]));

    const groups = ids.map((id, i) => { const g = new T.Group(); shops[id](g); g.position.x = i * GAP; g.traverse(o => { o.userData.stop = i; }); scene.add(g); return g; });

    // Street furniture, back streets and the Cleveland skyline.
    const trunks = [], leaves = [], posts = [], heads = [], houses = [], roofs = [], towers = [];
    const leaf = winter ? ['#eef5f8', '#dfeaf0'] : autumn ? ['#d9822b', '#c7392f', '#e7b13a'] : ['#4f9a54', '#3f8a55', '#6bad5b'];
    for (let i = 0; i < ids.length + 4; i++) {
        const x = i * GAP + GAP / 2;
        trunks.push([x, 1.3, 1.3, 0.32, 2.6, 0.32]); for (let k = 0; k < 3; k++) leaves.push([x + (k - 1) * 0.8, 3.6 + (k % 2) * 1, 1.2 + (rnd() - 0.5), 1.5, 1.5, 1.5, rnd() * 3, leaf[(i + k + 20) % leaf.length]]);
        for (const s of [-6.6, 6.6]) { posts.push([x + s, 2.9, 3, 0.14, 5.8, 0.14], [x + s, 5.8, 3.55, 0.12, 0.12, 1.2]); heads.push([x + s, 5.68, 4.1, 0.5, 0.18, 0.34]); }
    }
    for (let x = -2; x < L + 90; x += 9.5) for (const z of [-26, -40]) {
        const w = 6 + rnd() * 2.4, h = 4 + rnd() * 3, X = x + rnd() * 3, col = ['#e8d9b8', '#c98f6b', '#b7c7cd', '#d9b7a0', '#a9b89a'][rnd() * 5 | 0];
        houses.push([X, h / 2, z, w, h, 7, 0, col]); roofs.push([X, h + 1.3, z, w * 0.78, 2.6, 5.6, Math.PI / 4, winter ? '#f2f7fa' : ['#7a4a3c', '#5b6468', '#8b5a44'][rnd() * 3 | 0]]);
    }
    for (let i = 0; i < 46; i++) { const h = 10 + rnd() * 24; towers.push([4 + i * (L + 86) / 46 + rnd() * 6, h / 2, -112 - rnd() * 16, 8 + rnd() * 7, h, 9]); }
    many(cube, flat('#7b5a40'), trunks, true); many(new T.IcosahedronGeometry(1, 1), lambert(0xffffff), leaves, true); many(cube, flat('#2b3a37'), posts, true);
    const headMat = new T.MeshLambertMaterial({ color: 0xfff3d0, emissive: 0xffdf9a, emissiveIntensity: 0 }); lit.push([headMat, 0, 1.3]); many(cube, headMat, heads);
    many(cube, lambert(0xffffff), houses); many(new T.ConeGeometry(0.92, 1, 4), lambert(0xffffff), roofs); many(cube, flat('#8fa9bb'), towers);
    const cx = mid + 24, town = new T.Group(); [[15, 26, 0], [10, 14, 26], [7, 8, 40], [4.4, 6, 48]].forEach(([w, h, y]) => box(town, w, h, w, '#c9b48e', 0, y)); const cone = tube(town, 2.4, 11, '#8b6f4a', 0, 54, 0, 0.05, 8); cone.castShadow = false; box(town, 13, 50, 12, '#7f9db3', 26, 0, -6); shape(town, [[-6.5, 0], [6.5, 0], [0, 9]], 12, '#7f9db3', 26, 50, -12); box(town, 12, 36, 12, '#93afc0', -24, 0, -4); town.position.set(cx, 0, -128); scene.add(town);

    // Light pools under the lamps, and soft halos around them.
    const [hc, ha] = canvas(128, 128), hg = ha.createRadialGradient(64, 64, 0, 64, 64, 64); hg.addColorStop(0, 'rgba(255,226,160,1)'); hg.addColorStop(0.3, 'rgba(255,214,140,.35)'); hg.addColorStop(1, 'rgba(255,214,140,0)'); ha.fillStyle = hg; ha.fillRect(0, 0, 128, 128);
    const halo = new T.MeshBasicMaterial({ map: tex(hc), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const pool = halo.clone(); many(new T.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), pool, heads.map(h => [h[0], 0.09, 5.4])); many(new T.PlaneGeometry(3.2, 3.2), halo, heads.map(h => [h[0], 5.6, 4.35]));

    // The start of the street: an overhead road sign.
    const gantry = new T.Group(); for (const z of [3, 13.6]) box(gantry, 0.4, 9.6, 0.4, '#9aa5a9', 0, 0, z); box(gantry, 0.35, 0.35, 11, '#9aa5a9', 0, 9.3, 8.3); gantry.position.x = GAP * 0.52 - 2; const gs = new T.Group(); sign(gs, `Karr Street\n${ids.length - 2} shops`, 7, 3, { bg: '#00664f', fg: '#fff', border: '#fff', size: 0.62, day: 0.15, night: 0.6 }); gs.position.set(3.4, 6.4, 3); gantry.add(gs); scene.add(gantry);

    const { car, body, wheels, beam, paint, shade } = makeCar(); scene.add(car);
    car.traverse(o => { o.userData.car = true; });
    const others = ['#d93a33', '#2a74c4', '#f6f3ea'].map((c, i) => { const g = new T.Group(); box(g, 4.4, 0.95, 1.9, c, 0, 0.45); box(g, 2.5, 0.85, 1.7, '#22343f', i === 2 ? 0.4 : 0.1, 1.38); box(g, 2.3, 0.12, 1.6, c, i === 2 ? 0.4 : 0.1, 2.2); for (const x of [-1.4, 1.4]) { const w = tube(g, 0.45, 2, '#1d2427', x, 0, 0, 0.45, 16); w.rotation.x = Math.PI / 2; w.position.y = 0.45; } for (const z of [-0.6, 0.6]) { box(g, 0.1, 0.22, 0.4, headMat, -2.22, 0.85, z); } g.position.set(60 + i * 130, 0, 6); scene.add(g); return g; });

    // Hidden donuts: [stop, x, y, z]. Clicking one collects it.
    const icing = ['#ff7fb0', '#7a4a2c', '#8fd3f0', '#ffd76a'];
    const donut = (k, size) => {
        const g = new T.Group(); const a = new T.Mesh(new T.TorusGeometry(0.62, 0.32, 12, 28), flat('#e0a562')), b = new T.Mesh(new T.TorusGeometry(0.62, 0.325, 12, 28), flat(icing[k % 4])); b.scale.set(1, 1, 0.62); b.position.z = 0.15; g.add(a, b);
        for (let i = 0; i < 12; i++) { const m = box(g, 0.05, 0.16, 0.05, ['#ffffff', '#ffc21a', '#31a7d6'][i % 3]); const t = i * 2.4; m.position.set(Math.cos(t) * (0.5 + (i % 3) * 0.11), Math.sin(t) * (0.5 + (i % 3) * 0.11), 0.43); m.rotation.z = i; }
        g.scale.setScalar(size); return g;
    };
    const hidden = [[0, 3, 10.7, -5], [2, -5.2, 1.1, 1.9], [4, 6.2, 13.1, -1.4], [6, 5.6, 8.6, 0.2], [8, -4.4, 13.2, -2], [11, -6.4, 0.9, 2], [13, 5, 7.9, 0], [15, -7.4, 1.1, 1.6]].map(([i, dx, y, z], k) => { const g = donut(k, 0.9); g.position.set(i * GAP + dx, y, z); g.visible = !found.includes(k); g.traverse(o => { o.userData = { donut: k }; }); scene.add(g); return g; });
    let race = null, dive = null;
    function startRace(tell) {
        const end = (ids.length - 1) * GAP - 4, things = [];
        for (let X = 34, k = 0; X < end - 14; X += 15 + rnd() * 9 - Math.min(4, X / 90), k++) {
            const lane = rnd() < 0.5 ? 0 : 1, kind = rnd() < 0.68 ? 'barrel' : 'donut', g = new T.Group();
            if (kind === 'barrel') { tube(g, 0.62, 1.35, '#ff7a2f', 0, 0, 0, 0.5, 16); for (const y of [0.35, 0.85]) tube(g, 0.6, 0.2, '#ffffff', 0, y, 0, 0.57, 16); if (rnd() < 0.3) { const o = g.clone(); o.position.z = lane ? 4.6 : -4.6; } }
            else { const d = donut(k, 1.1); d.position.y = 1.5; g.add(d); }
            g.position.set(X, 0, lane ? 6 : 10.6); scene.add(g); things.push({ g, lane, kind, x: X });
        }
        race = { x: -4, v: 0, lane: 0, z: 10.6, y: 0, vy: 0, t: 0, hits: 0, got: 0, end, things, tell, go: 3 }; others.forEach(o => { o.visible = false; });
    }
    function stopRace() { if (!race) return; race.things.forEach(o => scene.remove(o.g)); race = null; others.forEach(o => { o.visible = true; }); car.position.z = 10.6; }
    function stepRace(dt, t) {
        const q = race;
        if (q.go > 0) { q.go -= dt; q.tell({ count: Math.ceil(q.go) }); if (q.go > 0) return; }
        q.t += dt; q.v = Math.min(q.v + dt * 13, 23 + q.t * 0.45); q.x += q.v * dt; q.z = mix(q.z, q.lane ? 6 : 10.6, 1 - Math.exp(-dt * 11));
        if (q.y > 0 || q.vy > 0) { q.y += q.vy * dt; q.vy -= 30 * dt; if (q.y <= 0) { q.y = 0; q.vy = 0; } }
        for (const o of q.things) {
            if (o.kind === 'donut') o.g.children[0].rotation.y = t * 2;
            if (o.done) { if (o.kind === 'barrel') { o.g.position.x += 20 * dt; o.g.position.y += o.up * dt; o.up -= 26 * dt; o.g.rotation.z -= 9 * dt; } continue; }
            if (Math.abs(o.x - q.x) < 2.5 && Math.abs(o.g.position.z - q.z) < 1.8) {
                if (o.kind === 'donut') { o.done = true; o.g.visible = false; q.got++; } else if (q.y < 1.25) { o.done = true; o.up = 11; q.hits++; q.v *= 0.35; }
            }
        }
        q.tell({ time: q.t, hits: q.hits, got: q.got, done: q.x / q.end });
        if (q.x >= q.end) { const { t: time, hits, got, tell } = q; stopRace(); x = want * GAP; tell({ over: true, time, hits, got }); }
    }

    const N = still ? 0 : winter ? (small ? 500 : 1300) : 0;
    let flakes; if (N) { const p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = (rnd() - 0.5) * 70; p[i * 3 + 1] = rnd() * 26; p[i * 3 + 2] = rnd() * 40 - 14; } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3)); flakes = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.2, map: tex(hc), transparent: true, opacity: 0.95, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes); }

    let night = nightNow, goal = nightNow, x = -4, vx = 0, want = 0, wide = 1, hop = 0, running = false, last = 0, seen = true, px = 0, py = 0, qx = 0, qy = 0;
    const C = (d, n) => new T.Color(d).lerp(new T.Color(n), night);
    function light() {
        for (const [m, d, n] of lit) m.emissiveIntensity = mix(d, n, night);
        const dusk = 1 - Math.abs(night * 2 - 1), low = C('#dff1fa', '#46568f').lerp(new T.Color('#ffb37a'), dusk * 0.7), top = C('#57aee6', '#101f47').lerp(new T.Color('#7a6fb8'), dusk * 0.5);
        scene.fog.color.copy(low); stage.style.setProperty('--low', '#' + low.getHexString()); stage.style.setProperty('--top', '#' + top.getHexString()); stage.style.setProperty('--night', night.toFixed(2)); stage.classList.toggle('is-night', night > 0.5);
        hemi.intensity = mix(2.1, 0.85, night); hemi.color.copy(C('#ffffff', '#8ea6ff')); hemi.groundColor.copy(C('#a9b49c', '#3a4468')); sun.intensity = mix(2.5, 0.55, night); sun.color.copy(C('#fff1d6', '#9fb4ff')).lerp(new T.Color('#ff9a5c'), dusk * 0.6);
        glow.intensity = night * 70; halo.opacity = night * 0.55; pool.opacity = night * 0.5; beam.material.opacity = night * 0.13; paint.emissive.copy(paint.color); paint.emissiveIntensity = night * 0.42;
    }
    function size() {
        const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; wide = clamp((camera.aspect - 0.7) / 0.7); camera.updateProjectionMatrix(); draw(0);
    }
    function draw(dt, t = 0) {
        const f = clamp(want, 0, ids.length - 1), i = Math.min(Math.floor(f), ids.length - 2), target = (i + smooth((f - i - 0.18) / 0.64)) * GAP;
        const before = x; x = still || !dt ? target : mix(x, target, 1 - Math.exp(-dt * 4.2)); const v = dt ? (x - before) / dt : 0, acc = dt ? (v - vx) / dt : 0; vx = v;
        if (race && dt) stepRace(dt, t);
        const on = !!race, rx = on ? race.x : 0, intro = on ? 0 : 1 - smooth(f / 0.6), cx = on ? rx + mix(4, 9, wide) : x - mix(0, 4.6, wide) + intro * wide * 1;
        const up = (on ? race.y : 0) + Math.sin(hop * Math.PI) * 0.8; car.position.set(on ? rx : x - mix(1.5, 3.4, wide), up, on ? race.z : 10.6); shade.position.y = 0.03 - up; for (const w of wheels) w.rotation.z -= on ? race.v * dt / 0.5 : (x - before) / 0.5;
        body.rotation.z = mix(body.rotation.z, clamp(acc * 0.0022, -0.07, 0.07), 0.15); hop = Math.max(0, hop - dt * 2.2); body.position.y = (still ? 0 : Math.sin(t * 9) * 0.012 + Math.min(Math.abs(v), 20) * 0.001 * Math.sin(t * 34));
        qx = mix(qx, px, 0.06); qy = mix(qy, py, 0.06);
        const far = mix(52, 36.5, wide) + Math.min(Math.abs(v), 26) * 0.12 + intro * 5; camera.position.set(cx + qx * 2.2, mix(10.5, 7.2, wide) + qy * 1 + intro * 1.5, far); camera.lookAt(cx + qx * 0.6, mix(2, 4.3, wide) + (1 - wide) * intro * 9, 0);
        if (dive) {
            dive.k = Math.min(1, dive.k + dt / 0.95); const k = dive.k * dive.k * (3 - 2 * dive.k), X = dive.i * GAP;
            camera.position.lerp(new T.Vector3(X, 2.4, 3.4), k); camera.lookAt(mix(cx, X, k), mix(mix(2, 4.3, wide), 2.2, k), mix(0, -6, k)); if (dive.k > 0.55) stage.classList.add('inside');
            if (dive.k === 1) { const f = dive.then; dive = null; f(); }
        }
        const sx = on ? cx : x; sun.position.set(sx - 24, 40, 42); sun.target.position.set(sx, 0, 0); glow.position.set(Math.round(sx / GAP) * GAP, 6, 7.5); hidden.forEach((h, k) => { h.rotation.y = t * 1.3 + k; });
        if (dt) {
            for (const [o, a, s] of spin) o.rotation[a] += s * dt; for (const m of tickers) { m.map.offset.x = m.emissiveMap.offset.x = (t * 0.05) % 1; } for (const o of bob) o.rotation.y = -0.22 + Math.sin(t * 0.9) * 0.16; for (const a of snaps) a.rotation.z = 0.08 + Math.abs(Math.sin(t * 0.9)) * 0.42; for (const [w, k] of wings) w.rotation.y = -k * (0.45 + Math.sin(t * 3.4) * 0.5); for (const o of sway) o.rotation.y = Math.sin(t * 0.25) * 0.35 - 0.3;
            for (const [p, o, a, b, c] of puffs) { const k = (t * 0.22 + o) % 1; p.position.set(a + k * 1.6, b + k * 4, c); p.scale.setScalar(0.5 + k * 1.6); p.material.opacity = 0.45 * (1 - k); }
            others.forEach((o, k) => { o.position.x -= dt * (7 + k * 1.5); if (o.position.x < x - 90) o.position.x = x + 110 + k * 60; });
            if (flakes) { const p = flakes.geometry.attributes.position; for (let k = 0; k < N; k++) { let y = p.getY(k) - dt * (1.6 + (k % 7) * 0.22); if (y < 0) y = 26; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(t * 0.7 + k) * dt * 0.5); } p.needsUpdate = true; flakes.position.x = cx; }
        }
        if (Math.abs(goal - night) > 0.004) { night = still || !dt ? goal : mix(night, goal, 1 - Math.exp(-dt * 2.6)); light(); }
        renderer.render(scene, camera);
    }
    const loop = now => { if (!running) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; draw(dt, now / 1000); requestAnimationFrame(loop); };
    const go = () => { const on = seen && !document.hidden && !still; if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) running = false; };
    light(); size(); go();
    new ResizeObserver(size).observe(stage);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(stage);
    document.addEventListener('visibilitychange', go);
    const ray = new T.Raycaster(), hit = e => { const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); return ray.intersectObjects([car, ...hidden.filter(h => h.visible), ...groups.filter(g => Math.abs(g.position.x - x) < 60)], true)[0]?.object.userData; };
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2; const h = hit(e); el.style.cursor = h ? 'pointer' : ''; });
    el.addEventListener('click', e => { if (race) return; const h = hit(e); if (!h) return; if ('donut' in h) { hidden[h.donut].visible = false; onPick('donut', h.donut); if (!running) draw(0); } else if (h.car) { hop = still ? 0 : 1; onPick('car'); } else onPick(h.stop); });
    return { drive(f) { want = f; if (!running) draw(0); }, night(on) { goal = on ? 1 : 0; if (!running) draw(0); }, isNight: () => goal > 0.5, hop() { hop = 1; }, enter(i, then) { if (still || race) return then(); if (!dive) dive = { i, k: 0, then }; }, paint(c) { paint.color.set(c); paint.emissive.set(c); if (!running) draw(0); },
        race: { start: startRace, stop: stopRace, lane(n) { if (race) race.lane = n; }, hop() { if (race && race.y === 0) race.vy = 11.5; } } };
}
