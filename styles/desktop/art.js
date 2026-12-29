// Everything drawn for the desktop style: app icons, small line icons, wallpapers and the desk with four computers.
const svg = (box, inner, cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;

const LINES = {
    close: 'M6 6l12 12M18 6L6 18', min: 'M5 12h14', max: 'M6 6h12v12H6z', restore: 'M8 8V5h11v11h-3M5 8h11v11H5z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21', swap: 'M3 5h11v8H3zM7 17h3M8.5 13v4M17 9l4 3.5-4 3.5M21 12.5h-7',
    out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', style: 'M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.1-.5-1.4.3-2.4 1.7-2.4H18a3 3 0 0 0 3-3.2C20.7 7.1 16.8 3 12 3zM8 10h.1M12 7.5h.1M16 10h.1',
    page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M12 20V5M6 11l6-6 6 6', folder: 'M3 6h6l2 2h10v11H3z',
    icons: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', list: 'M4 6h16M4 12h16M4 18h16', cols: 'M4 5h16v14H4zM9.5 5v14M15 5v14', gallery: 'M4 4h16v10H4zM4 18h4M10 18h4M16 18h4',
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', key: 'M3 7h18v10H3zM7 11h.1M11 11h.1M15 11h.1M8 14h8', star: 'M12 4l2.4 5 5.6.7-4 3.9 1 5.4-5-2.7L7 19l1-5.4-4-3.9 5.6-.7z', flag: 'M6 21V4h11l-3 4 3 4H6', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18', theme: 'M12 3a9 9 0 0 0 0 18zM12 3a9 9 0 0 1 0 18',
};
export const line = n => svg('0 0 24 24', `<path d="${LINES[n]}"/>`, 'ln');

const ART = {
    files: '<path d="M4 13a4 4 0 0 1 4-4h10l5 5h17a4 4 0 0 1 4 4v4H4z" fill="#d98c10"/><path d="M10 12h28v14H10z" fill="#fff"/><path d="M13 16h18M13 20h12" stroke="#9db4cc" stroke-width="2"/><path d="M4 22a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v15a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ffc83d"/><path d="M4 33h40v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#f2ad1c"/>',
    about: '<rect x="5" y="8" width="38" height="33" rx="5" fill="#2b6fd6"/><path d="M5 13a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v3H5z" fill="#1c4f9f"/><rect x="19" y="10.5" width="10" height="3" rx="1.5" fill="#cfe1ff"/><circle cx="17" cy="25" r="5" fill="#ffd9b0"/><path d="M8.5 37c.5-5 4-7 8.5-7s8 2 8.5 7z" fill="#fff"/><path d="M30 23h9M30 28h9M30 33h6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
    skills: '<path d="M6 21h36v16a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#d8433b"/><path d="M4 17a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v8H4z" fill="#f2635a"/><path d="M17 14v-3a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v3" fill="none" stroke="#7d1f1a" stroke-width="3.5"/><rect x="20" y="21" width="8" height="8" rx="2" fill="#ffe2a8"/><path d="M6 32h36" stroke="#a92d26" stroke-width="2"/>',
    code: '<path d="M24 4l18 9v20l-18 11L6 33V13z" fill="#1f9a72"/><path d="M24 24l18-11v20L24 44z" fill="#13694d"/><path d="M24 24L6 13l18-9 18 9z" fill="#5fd3a6"/><path d="M14 9l18 10.5v7l-5 3v-7L9.5 11.5z" fill="#e9fff6"/>',
    blog: '<path d="M8 6h25l8 8v28H8z" fill="#fff"/><path d="M33 6l8 8h-8z" fill="#c5b3ea"/><path d="M8 6h5v36H8z" fill="#7a4fd0"/><path d="M18 17h12M18 23h17M18 29h17" stroke="#b9aeda" stroke-width="2.6" stroke-linecap="round"/><path d="M27 40l2-7 12-13 5 4.6L34 38z" fill="#ff9d3b"/><path d="M27 40l2-7 5 5z" fill="#33284f"/>',
    contact: '<rect x="4" y="10" width="40" height="29" rx="4" fill="#bfe0ff"/><path d="M4 36l15-13h10l15 13a4 4 0 0 1-4 3H8a4 4 0 0 1-4-3z" fill="#7fb9ee"/><path d="M4 13a4 4 0 0 1 4-3h32a4 4 0 0 1 4 3L26.5 27a4 4 0 0 1-5 0z" fill="#f4faff"/><circle cx="38" cy="12" r="7" fill="#e8413b"/><path d="M38 8.5v4M38 15.3v.1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    photos: '<rect x="11" y="5" width="33" height="27" rx="3" fill="#b9c8d6" transform="rotate(7 27 18)"/><rect x="4" y="12" width="37" height="30" rx="4" fill="#fff"/><path d="M8 16h29v18H8z" fill="#69bdf0"/><circle cx="30" cy="21.5" r="3" fill="#ffd24a"/><path d="M8 34v-5l8-8 8 8 5-4 8 7v2z" fill="#2c8f62"/>',
    term: '<rect x="4" y="7" width="40" height="34" rx="5" fill="#20262e"/><path d="M4 12a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v2H4z" fill="#48535f"/><path d="M11 21l6 5-6 5" fill="none" stroke="#7ce38b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 32h11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',
    mines: '<rect x="4" y="4" width="40" height="40" rx="6" fill="#8fa3b5"/><path d="M4 24h40M24 4v40" stroke="#6c8194" stroke-width="2"/><path d="M4 10a6 6 0 0 1 6-6h13v19H4z" fill="#d9e4ec"/><path d="M25 25h19v13a6 6 0 0 1-6 6H25z" fill="#d9e4ec"/><path d="M12 20V8l8 3.5-8 3.5" fill="#e8413b" stroke="#32404c" stroke-width="1.8"/><circle cx="34.5" cy="34.5" r="5" fill="#26313b"/><path d="M34.5 27v15M27 34.5h15M29.5 29.5l10 10M39.5 29.5l-10 10" stroke="#26313b" stroke-width="1.8"/><circle cx="33" cy="33" r="1.4" fill="#fff"/>',
    web: '<circle cx="24" cy="24" r="20" fill="#2f86e8"/><path d="M8 13c5 2 10 0 13 4s-3 6-2 10-4 6-7 5-6-4-8-7a20 20 0 0 1 4-12zM27 5c4 1 9 4 12 8-3 3-8 1-10-1s-4-4-2-7zM28 25c4-3 10-2 15 1a20 20 0 0 1-12 16c-3-3-1-6-3-9s-3-5 0-8z" fill="#7fdc9a"/>',
};
export const art = id => svg('0 0 48 48', ART[id], 'art');

const SKY = 'M0 300V262h42v-24h36v24h28v-58h30v-10h22v68h34v-34h48v34h18V170h8v-12h36v12h8v92h26v-46h40v46h18v-70l22-14 22 14v70h26v-32h34v-26h20v26h16v32h20V130h9v-22h9v-18h10V62l12-34 12 34v28h10v18h9v22h9v132h24v-88h12v-22l24-22 24 22v22h12v88h28v-52h46v52h20v-92h44v92h22v-40h34v-20h26v60h34v-34h50v34h60v38z';

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

let facets;
function polys() { // evening sky and lake folded out of triangles
    if (facets) return facets;
    const r = rnd(77), W = 14, H = 9, p = [], tone = ['#2a1b46', '#54306b', '#a34a77', '#ee7f5f', '#ffc27a'];
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) p.push([x * 1600 / W + (x % W ? (r() - .5) * 80 : 0), y * 1000 / H + (y % H ? (r() - .5) * 70 : 0)]);
    const at = (x, y) => p[y * (W + 1) + x], col = y => { const t = y < 610 ? y / 610 : Math.max(0, 1 - (y - 610) / 330), f = Math.min(3.99, t * 4), i = Math.floor(f); return mix(tone[i], tone[i + 1], f - i); };
    let s = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const t of [[at(x, y), at(x + 1, y), at(x, y + 1)], [at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)]]) {
        const c = mix(col((t[0][1] + t[1][1] + t[2][1]) / 3), r() > .5 ? '#ffffff' : '#160c30', r() * .13);
        s += `<path d="M${t.map(q => q.map(Math.round).join(' ')).join('L')}z" fill="${c}" stroke="${c}"/>`;
    }
    return facets = s;
}
let stars;
const starry = () => stars ??= (() => { const r = rnd(9); return Array.from({ length: 90 }, () => `M${Math.round(r() * 1600)} ${Math.round(r() * 480)}h.1`).join(''); })();

// The same stretch of Lake Erie at four times of day, each drawn its own way.
let uid = 0;
export function wallpaper(os) {
    const id = 'w' + ++uid, open = `<svg class="wall" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`;
    const grad = (n, stops) => `<linearGradient id="${id + n}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    if (os === 'windows') return open + `<defs>${grad('a', [[0, '#3f9be6'], [.75, '#c9ebfb'], [1, '#fff3d6']])}${grad('b', [[0, '#8ed6ea'], [1, '#1674b5']])}${grad('c', [[0, '#3fa66b'], [1, '#0d5a4a']])}${grad('d', [[0, '#1f8a63'], [1, '#063f3b']])}</defs>
<path d="M0 0h1600v620H0z" fill="url(#${id}a)"/><circle cx="400" cy="560" r="230" fill="#fff" opacity=".22"/><circle cx="400" cy="560" r="120" fill="#fff" opacity=".6"/>
<g fill="#fff"><path opacity=".9" d="M820 250a46 46 0 0 1 78-34 70 70 0 0 1 130-10 52 52 0 0 1 88 44z"/><path opacity=".6" d="M1230 370a34 34 0 0 1 58-24 50 50 0 0 1 94-6 38 38 0 0 1 60 30z"/><path opacity=".55" d="M90 210a34 34 0 0 1 58-24 50 50 0 0 1 94-6 38 38 0 0 1 60 30z"/></g>
<path d="${SKY}" transform="translate(500 420) scale(.62)" fill="#6fb0d8"/><path d="M0 604h1600v400H0z" fill="url(#${id}b)"/>
<path d="M250 640h300M300 668h220M200 704h380M330 742h170M900 650h240M1000 690h300M760 730h260M600 790h360" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".38"/>
<path d="M0 760c230-60 420 20 620 90s420 40 980-30v180H0z" fill="url(#${id}c)"/>
<path d="M880 1000c100-190 300-330 720-350v350z" fill="url(#${id}d)"/>
<g><path d="M1290 690l16-290h68l16 290z" fill="#fff"/><path d="M1340 400h34l16 290h-50z" fill="#d5e4ec"/><path d="M1302 470h76l4 62h-84zM1295 596h90l5 62h-99z" fill="#e2473f"/><path d="M1294 386h92v16h-92z" fill="#24323f"/><path d="M1308 334h64v52h-64z" fill="#ffe48a"/><path d="M1302 334l38-40 38 40z" fill="#e2473f"/><path d="M1328 640h26v50h-26z" fill="#24323f"/></g>
<path d="M0 900c300-90 620 10 900 30s500-30 700-70v140H0z" fill="#0b4d43"/></svg>`;
    if (os === 'mac') {
        const c = ['#ffd9a0', '#ffb27d', '#fb8676', '#e65c80', '#b8458f', '#7c3a98', '#48308c', '#251f63'];
        return open + `<defs>${grad('a', [[0, '#6fb7d9'], [.5, '#ffe0b8'], [1, '#ffb98a']])}${c.map((k, i) => grad('g' + i, [[0, k], [1, mix(k, c[Math.min(7, i + 1)], .85)]])).join('')}</defs><path d="M0 0h1600v1000H0z" fill="url(#${id}a)"/><circle cx="1060" cy="330" r="150" fill="#fff6df"/>` +
            c.map((_, i) => { const y = 330 + i * 78, a = 90 - i * 5, s = i % 2 ? 1 : -1; return `<path d="M0 ${y + s * a * .5}C${230 + i * 34} ${y - s * a} ${470 + i * 22} ${y - s * a * .8} ${760 + i * 16} ${y + s * a * .3}S${1250 + i * 12} ${y + s * a * 1.5} 1600 ${y - s * a * .4}V1000H0z" fill="url(#${id}g${i})"/>`; }).join('') + '</svg>';
    }
    if (os === 'linux') return open + polys() + `<path d="${SKY}" transform="translate(300 330)" fill="#1d1238"/><path d="${SKY}" transform="matrix(1 0 0 -.45 300 762)" fill="#1d1238" opacity=".45"/><path d="M0 626h1600v6H0z" fill="#1d1238"/><path d="M0 626h330v-14H0zM1180 626h420v-16h-420z" fill="#1d1238"/></svg>`;
    return open + `<path d="M0 0h1600v1000H0z" fill="var(--t-wall)"/><path d="${starry()}" stroke="var(--t-soft)" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="1230" cy="250" r="88" fill="var(--t-b)"/><circle cx="1196" cy="226" r="80" fill="var(--t-wall)"/>
<g fill="none" stroke-width="4" stroke-linejoin="round"><path d="${SKY}" transform="translate(-60 380) scale(1.04)" stroke="var(--t-a)" fill="var(--t-deep)"/><path d="${SKY}" transform="translate(760 446) scale(.82)" stroke="var(--t-c)" fill="var(--t-deep)"/></g>
<path d="M0 692h1600v308H0z" fill="var(--t-deep)"/><path d="M0 692h1600" stroke="var(--t-a)" stroke-width="4"/><path d="M340 730h420M420 760h250M300 796h470M480 836h160M900 742h360M980 780h210M880 826h430M1090 726h260M1130 870h190M380 880h330" stroke="var(--t-b)" stroke-width="4" stroke-linecap="round" stroke-dasharray="70 26 18 34" opacity=".7"/></svg>`;
}

// --- The desk ------------------------------------------------------------------
const shot = (n, s) => `<img src="/img/work/${n}-700.webp" alt="" style="${s}" width="700" height="438">`;
const mini = {
    windows: () => `${wallpaper('windows')}<i class="mw" style="left:9%;top:9%;width:61%;height:62%"><b></b>${shot('aba', '')}</i><i class="mw" style="left:45%;top:34%;width:46%;height:46%"><b></b>${shot('games', '')}</i><i class="mtask">${['files', 'web', 'contact', 'photos'].map(art).join('')}</i>`,
    omarchy: () => `${wallpaper('omarchy')}<i class="mbar"></i><i class="mw on" style="left:2.5%;top:10%;width:46.5%;height:86%">${shot('music', '')}</i><i class="mw" style="left:51%;top:10%;width:46.5%;height:41.5%">${shot('luach', '')}</i><i class="mw mt" style="left:51%;top:54.5%;width:46.5%;height:41.5%"><u></u><u></u><u></u><u></u></i>`,
    linux: () => `${wallpaper('linux')}<i class="mbar"></i><i class="mside">${['files', 'web', 'contact', 'term', 'photos'].map(art).join('')}</i><i class="mw" style="left:23%;top:17%;width:66%;height:66%"><b></b>${shot('kollel', '')}</i>`,
    mac: () => `${wallpaper('mac')}<i class="mbar"></i><i class="mw" style="left:10%;top:12%;width:60%;height:58%"><b></b>${shot('silver', '')}</i><i class="mw" style="left:49%;top:29%;width:41%;height:46%"><b></b>${shot('goldstein', '')}</i><i class="mdock">${['files', 'web', 'photos', 'contact', 'term', 'blog'].map(art).join('')}</i>`,
};
const keys = (w, d) => svg(`0 0 ${w} ${d}`, `<path class="kb" d="M10 0h${w - 20}l10 ${d - 6}v6H0v-6z"/><path class="kk" d="${[.2, .42, .64].map((f, r) => `M${20 - f * 9} ${f * d}h${w - 40 + f * 18}`).join('')}"/>`, 'keys');
const bodies = {
    windows: s => `<div class="screen">${s}</div><i class="neck"></i><i class="foot"></i>${keys(300, 34)}`,
    omarchy: s => `<div class="screen">${s}</div>${svg('0 0 400 58', '<path d="M42 0h316l38 44H4z" fill="#30343d"/><path d="M62 7h276M56 16h288M49 25h302" stroke="#111419" stroke-width="6.5" stroke-dasharray="15 4"/><path d="M158 32h84l5 10h-94z" fill="#22262d"/><path d="M4 44h392v5q0 6-8 6H12q-8 0-8-6z" fill="#15181d"/><path d="M160 44h80v3h-80z" fill="#4a505c"/>', 'deck')}`,
    linux: s => `<div class="crt"><div class="screen">${s}</div><i class="knobs"></i></div><i class="crt-neck"></i><div class="case"><i></i><em>It runs on this too</em></div>`,
    mac: s => `<div class="screen">${s}</div><i class="chin"></i><i class="neck"></i><i class="foot"></i>${keys(260, 30)}`,
};
export const PCS = {
    windows: ['Windows', 'Start menu, taskbar and windows you can drag'],
    omarchy: ['Omarchy', 'Windows line up by themselves. Great with a keyboard'],
    linux: ['Linux', 'See everything at once, then jump in'],
    mac: ['Mac', 'A dock that swells and a search for everything'],
};
export const desk = () => `
<div class="d-title"><h2 id="d-h" tabindex="-1">Pick a computer</h2><p>Hi, I’m Shalom Karr. I build websites, apps and Windows tools in Cleveland, Ohio. Everything I’ve made is on all four of these, so take whichever feels like home.</p></div>
<div class="d-clock">${svg('0 0 200 200', `<circle cx="100" cy="104" r="92" fill="#0d3a4a" opacity=".18"/><circle cx="100" cy="100" r="94" fill="#e8483f"/><circle cx="100" cy="100" r="80" fill="#fffef8"/><path d="${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, l = i % 3 ? 66 : 60; return `M${100 + Math.sin(a) * l} ${100 - Math.cos(a) * l}L${100 + Math.sin(a) * 72} ${100 - Math.cos(a) * 72}`; }).join('')}" stroke="#17303d" stroke-width="5" stroke-linecap="round"/><path id="hh" d="M100 106V60" stroke="#17303d" stroke-width="9" stroke-linecap="round"/><path id="hm" d="M100 110V38" stroke="#17303d" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#e8483f"/>`)}</div>
<ul class="d-row">${Object.entries(PCS).map(([id, [n, t]]) => `<li><button type="button" class="pick p-${id}" data-pc="${id}"><span class="machine" aria-hidden="true">${bodies[id](`<span class="mini m-${id}">${mini[id]()}</span>`)}</span><span class="tag"><b>${n}</b><span>${t}</span></span></button></li>`).join('')}</ul>
<div class="d-extra"><button type="button" class="d-btn" data-do="page">${line('page')}Just show me the page</button><button type="button" class="d-btn" data-open-styles>${line('style')}Change the style</button></div>`;
