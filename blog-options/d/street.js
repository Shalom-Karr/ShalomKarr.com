// The street around the kiosk: sky, town, weather, the car, the postbox and the footer.
import { DK, LT, at, beam, car, cloud, halo, l, lamp, man, many, moon, o, p, r, stars, town, word } from './kit.js';
import { INKS } from './covers.js';
import { $, still } from './core.js';
export const N = INKS.night;
const root = document.documentElement;
const svg = (box, cls, body, fit = 'xMidYMax slice') => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${body}</svg>`;

// The far side of the street, drawn wide so any screen can crop it.
export const backdrop = () => svg('0 0 1920 900', 'back', `<defs><linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101c46"/><stop offset=".55" stop-color="#2d3f86"/><stop offset=".82" stop-color="#a8628a"/><stop offset="1" stop-color="#f09a6c"/></linearGradient></defs><path d="M0 0h1920v760H0z" fill="url(#bs)"/>`
    + `<g transform="scale(6.4 2.4)">${stars('#fff', 0)}</g>` + many(110, i => o((i * 397) % 1920, (i * 173) % 380, .7 + (i % 5) * .35, '#fff', `opacity="${.35 + (i % 4) * .18}"`)) + moon(1660, 150, 46, '#fbe3b4') + `<g opacity=".28">${cloud(300, 230, 2.4, '#51609f')}${cloud(1330, 280, 2, '#6a5f98')}</g>`
    + `<g opacity=".55">${at(-40, 712, 2.5, town(0, '#3c3f7e', ''))}${at(760, 712, 2.3, town(0, '#3c3f7e', ''))}${at(1500, 712, 2.4, town(0, '#3c3f7e', ''))}</g>`
    + [[0, 190, 330, 3], [196, 150, 250, 5], [350, 170, 380, 7], [1400, 180, 360, 2], [1584, 150, 270, 9], [1738, 200, 410, 4]].map(([x, w, h, s]) => at(x, 740, 1, r(0, -h, w, h, '#18224f') + r(-5, -h - 10, w + 10, 12, '#0f1738') + many(Math.floor(h / 62), i => many(3, k => r(22 + k * (w - 62) / 2, -h + 26 + i * 60, 22, 34, (i * 3 + k * 5 + s) % 4 === 0 ? '#ffcf6b' : '#26356f', 2))))).join('')
    + '<path d="M0 736h1920v164H0z" fill="#232c55"/><path d="M0 736h1920v10H0z" fill="#56609a"/><path d="M0 826h1920v74H0z" fill="#0d1433"/><path d="M0 820h1920v8H0z" fill="#7d86bd"/>' + many(16, i => `<path d="M${i * 130 + 40} 746l-26 74h3l26-74z" fill="#171f42"/>`) + many(12, i => r(30 + i * 170, 862, 88, 6, '#f2c74b', 3)));

export const awning = (stripes = 14) => svg('0 0 1400 150', 'awning', `<defs><linearGradient id="aw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0720" stop-opacity=".42"/></linearGradient></defs>` + many(stripes, i => { const a = 60 + i * 1280 / stripes, b = a + 1280 / stripes, A = i * 1400 / stripes, B = A + 1400 / stripes; return p(`M${a} 0H${b}L${B} 98H${A}z`, i % 2 ? '#fff4e2' : '#d8383c') + p(`M${A} 98H${B}v22a${(B - A) / 2} 28 0 0 1-${B - A} 0z`, i % 2 ? '#eadbc6' : '#a92430'); }) + '<path d="M60 0h1280l60 98H0z" fill="url(#aw)"/>' + `<path class="snowcap" d="M44 20Q48-7 90-7q150-7 330-2t360-1 330-1 190 2q50 0 56 29q-10 18-30 6${many(26, i => `q-${12 + (i * 7) % 9} ${10 + (i * 11) % 13}-${24.600 * 2} ${(i % 2 ? 3 : -3)}`)}z" fill="#f6f9ff"/>`, 'none');

export const postbox = () => `<defs><linearGradient id="pb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b4f9c"/><stop offset=".6" stop-color="#2f74cc"/><stop offset="1" stop-color="#5a9ae6"/></linearGradient></defs>` + p('M22 300h20v22H22zM138 300h20v22h-20z', '#0f1c40') + p('M10 92q0-80 80-80t80 80v212H10z', 'url(#pb)') + p('M10 92q0-80 80-80 14 0 26 3-70 8-70 82v207H10z', DK) + r(4, 286, 172, 18, '#163c78', 3) + r(30, 84, 120, 62, '#163c78', 6) + r(36, 90, 108, 34, '#0a1738', 3) + p('M36 90h108v14H36z', '#2f74cc') + r(76, 98, 28, 8, '#dbe7f7', 4) + word(90, 138, 'LETTERS', 13, '#fff', 'font-weight="800" letter-spacing="2" font-family="Overpass,sans-serif"') + r(44, 170, 92, 62, '#fff6e4', 3) + word(90, 192, 'Next pickup', 11.500, '#1c2a55', 'font-weight="700" font-family="Overpass,sans-serif"') + word(90, 212, '24–48 hours', 13.500, '#b42a30', 'font-weight="800" font-family="Overpass,sans-serif"') + r(140, 176, 14, 20, '#dbe7f7', 2) + '<path class="snowcap" d="M12 78Q20 4 90 6t78 72q-10 10-20-4-10 14-22-6-16 14-32-4-16 16-34 2-12 14-24 4-10 14-24 8z" fill="#f6f9ff"/>';
export const postboxSVG = () => svg('0 0 180 324', 'postbox', postbox(), 'xMidYMax meet');
export const carSVG = () => svg('-70 -56 140 62', 'carart', car(0, 0, 1, N), 'xMidYMax meet');
export const lampSVG = () => svg('0 0 120 420', 'lampart', halo('st', 'l', 64, 40, 60, '#ffd98a', .8) + l('M64 420V56', '#0b1230', 8) + p('M50 420h28l-6-30H56z', '#0b1230') + p('M46 56h36l-7-34H53z', '#ffe3a0') + p('M50 22h28L64 6z', '#0b1230') + r(44, 55, 40, 6, '#0b1230') + r(2, 104, 116, 36, '#0b6b52', 5) + r(6, 108, 108, 28, 'none', 3, 'stroke="#fff" stroke-width="2"') + word(60, 129, 'Karr St', 19, '#fff', 'font-weight="800" font-family="Overpass,sans-serif"'), 'xMidYMax meet');

export function footer() {
    const f = $('[data-foot]'); if (!f) return;
    f.innerHTML = svg('0 0 1920 420', 'footart', `<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1f22"/><stop offset=".35" stop-color="#101c46"/><stop offset="1" stop-color="#3b4b97"/></linearGradient></defs><path d="M0 0h1920v420H0z" fill="url(#fs)"/>` + many(70, i => o((i * 397) % 1920, 90 + (i * 131) % 190, .8 + (i % 4) * .4, '#fff', 'opacity=".6"')) + many(5, i => at(-20 + i * 420, 352, 1.36 - (i % 2) * .16, r(-20, -14, 330, 16, '#0a1230') + town(0, '#0a1230', '#ffcf6b'))) + '<path d="M0 350h1920v70H0z" fill="#0a1230"/>' + many(12, i => r(30 + i * 170, 388, 88, 5, '#f2c74b', 3)));
    f.insertAdjacentHTML('beforeend', `<div class="fcar">${carSVG()}</div>`);
    if (!still) new IntersectionObserver(([e]) => e.isIntersecting && f.classList.add('drive'), { threshold: .3 }).observe(f);
}

// Snow from December to March, rain in spring and autumn, a clear night in summer. The visitor can change it.
const KINDS = ['snow', 'rain', 'clear'];
export function weather(canvas) {
    const mo = new Date().getMonth(), asked = new URLSearchParams(location.search).get('weather');
    let kind = KINDS.includes(asked) ? asked : mo === 11 || mo < 3 ? 'snow' : mo > 4 && mo < 8 ? 'clear' : 'rain', bits = [], on = true, id = 0, last = 0;
    const g = canvas.getContext('2d'), b = $('[data-weather]');
    const seed = () => { const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight; bits = Array.from({ length: kind === 'clear' ? 22 : Math.min(170, w / 8) }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, z: .4 + Math.random() * .6, t: i })); };
    function draw(dt) {
        const w = canvas.width, h = canvas.height; g.clearRect(0, 0, w, h);
        for (const q of bits) {
            if (kind === 'snow') { q.y += dt * 46 * q.z; q.x += Math.sin(q.t += dt) * dt * 14 + dt * 8; g.fillStyle = `rgba(255,255,255,${.35 + q.z * .5})`; g.beginPath(); g.arc(q.x, q.y, q.z * 2.9, 0, 7); g.fill(); }
            else if (kind === 'rain') { q.y += dt * 640 * q.z; q.x -= dt * 90 * q.z; g.strokeStyle = `rgba(205,222,255,${.16 + q.z * .3})`; g.lineWidth = q.z * 1.6; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + 3, q.y - 20 * q.z); g.stroke(); }
            else { q.t += dt; q.x += Math.sin(q.t * .7) * dt * 16; const y = h * .55 + (q.y / h) * h * .4 + Math.sin(q.t) * 10; g.fillStyle = `rgba(255,226,130,${(.5 + .5 * Math.sin(q.t * 2)) * .85})`; g.beginPath(); g.arc(q.x, y, 2.2, 0, 7); g.fill(); }
            if (q.y > h + 10) { q.y = -10; q.x = Math.random() * w; } if (q.x > w + 10) q.x = -5; if (q.x < -10) q.x = w + 5;
        }
    }
    const loop = now => { id = 0; if (now - last > 30) { draw(Math.min(.05, (now - last) / 1000)); last = now; } go(); }, go = () => { if (on && !still && !document.hidden && !id) id = requestAnimationFrame(loop); };
    const show = () => { root.dataset.weather = kind; const next = KINDS[(KINDS.indexOf(kind) + 1) % 3]; if (b) { $('span', b).textContent = { snow: 'Make it snow', rain: 'Make it rain', clear: 'Clear the sky' }[next]; } seed(); draw(0); go(); };
    b?.addEventListener('click', () => { kind = KINDS[(KINDS.indexOf(kind) + 1) % 3]; show(); });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }).observe(canvas);
    document.addEventListener('visibilitychange', go); new ResizeObserver(() => { if (canvas.clientWidth !== canvas.width || canvas.clientHeight !== canvas.height) { seed(); draw(0); } }).observe(canvas);
    show();
}
// Grain for paper, made once.
{ const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'), d = g.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 46; } g.putImageData(d, 0, 0); root.style.setProperty('--grain', `url(${c.toDataURL()})`); }
footer();
// A page change the browser cuts short is not an error.
addEventListener('unhandledrejection', e => { if (/Transition was skipped/.test(e.reason?.message)) e.preventDefault(); });
