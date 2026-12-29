// The phone style: a flip phone with a working keypad, built from what is already on the page.
import { escapeHtml as esc } from '/cards.mjs';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const root = document.documentElement;
const text = (s, e) => $(s, e)?.textContent.trim().replace(/\s+/g, ' ') || '';
const two = n => String(n).padStart(2, '0');

// --- Small pictures, one letter per dot -------------------------------------------
const INK = { k: '#101a3c', w: '#ffffff', r: '#e0203a', b: '#2a49e0', c: '#6fc3ff', g: '#1f9d55', l: '#8be07a', y: '#ffd23e', o: '#f08a1c', s: '#aab6cf', p: '#ff9cc2', n: '#8a5a34' };
const ART = {
    projects: '.oooo......./oyyyyo....../oyyyyyoooooo/oyyyyyyyyyyo/okkkkkkkkkko/okccccccccko/okccwwccccko/okcwwwwccgko/okcccccgggko/okggggggggko/okkkkkkkkkko/.oooooooooo.',
    about: '....kkkk..../..kkkkkkkk../kkkkkkkkkkkk/...pppppp.../...pkppkp.../...pppppp.../....prrp..../.....pp...../..kkkwwkkk../.kkkkwwkkkk./.kkkkwkwkkk./.kkkkwwkkkk.',
    tools: '..........ss/ss.......sss/sss.....sss./.sss...sss../..sss.sss.../...sssss..../....sss...../...oosrr..../..ooo..rrr../.ooo....rrr./ooo......rrr/oo........rr',
    source: '............/kkkkkkkkkkkk/kssssssssssk/kkkkkkkkkkkk/kkkkkkkkkkkk/kklkkkllllkk/kkklkkkkkkkk/kkkklkkkkkkk/kkklkkkkkkkk/kklkkkkkkkkk/kkkkkkkkkkkk/............',
    messages: '............/bbbbbbbbbbbb/bwwwwwwwwwwb/bbwwwwwwwwbb/bwbwwwwwwbwb/bwwbwwwwbwwb/bwwwbwwbwwwb/bwwwwbbwwwwb/bwwwwwwwwwwb/bwwwwwwwwwwb/bbbbbbbbbbbb/............',
    call: '.gg........./ggll......../gglll......./ggll......../.ggl......../.ggg......../..ggg......./...gggg..l../....gggggll./.....gggglll/......ggggl./........gg..',
    write: '.........rr./........rppr/.......yyrr./......yyoy../.....yyoy.../....yyoy..../...yyoy...../..wwoy....../..kww......./............/.kkkkkkkkkk./............',
    clock: '...rrrrrr.../..rwwwwwwr../.rwwwkwwwwr./rwwwwkwwwwwr/rwwwwkwwwwwr/rwwwwkwwwwwr/rwwwwkkkkwwr/rwwwwwwwwwwr/rwwwwwwwwwwr/.rwwwwwwwwr./..rwwwwwwr../...rrrrrr...',
    snake: '............/.gggggggg.../.gggggggggg./........ggg./..ggggggggg./.ggggggggg../.ggg......../.ggggggg..../..gggglkgrr./....ggggg.../............/.r........r.',
    browser: '...bbbbbb.../..bccgcccb../.bcggggcccb./bcgggggcccrb/bccgggcccrrb/bcccgccrrccb/bccccrrgcccb/bcccrrgggccb/bccrrcgggccb/.brrcccgccb./..bccccccb../...bbbbbb...',
    settings: '....ssss..../.ss.ssss.ss./.ssssssssss./..ssskksss../sssskkkkssss/ssskkkkkksss/ssskkkkkksss/sssskkkkssss/..ssskksss../.ssssssssss./.ss.ssss.ss./....ssss....',
    styles: '....nnnnn.../..nnnnnnnn../.nnrrnnbbnn./.nnrrnnbbnnn/nnnnnnnnnnnn/nyynnnnnnggn/nyynnnnnnggn/nnnnnnnnnnnn/nnppnn.nnnn./.nppnn..nnn./..nnnnn...../...nnnn.....',
};
const dots = name => `<svg class="dots" viewBox="0 0 12 12" aria-hidden="true">${ART[name].split('/').flatMap((r, y) => [...r].map((c, x) => INK[c] ? `<path fill="${INK[c]}" d="M${x} ${y}h1v1h-1z"/>` : '')).join('')}</svg>`;

// Ordered dithering down to 64 colours, the way small phone screens showed photos.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function dither(ctx, w, h) {
    const d = ctx.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
        const p = i / 4, t = (BAYER[(p % w % 4) + 4 * ((p / w | 0) % 4)] + 0.5) / 16 - 0.5;
        for (let c = 0; c < 3; c++) a[i + c] = Math.max(0, Math.min(3, Math.round(a[i + c] / 85 + t))) * 85;
    }
    ctx.putImageData(d, 0, 0);
}
function photo(canvas, src) {
    const im = new Image(), w = canvas.width, h = canvas.height;
    im.onload = () => {
        const x = canvas.getContext('2d', { willReadFrequently: true }), k = Math.max(w / im.width, h / im.height);
        x.imageSmoothingQuality = 'high'; x.drawImage(im, (w - im.width * k) / 2, 0, im.width * k, im.height * k); dither(x, w, h);
    };
    im.src = src;
}

// --- Things the visitor can choose ------------------------------------------------
const SHELLS = [['Ruby', '#c5152f'], ['Bubblegum', '#ec6f9f'], ['Esrog', '#e3bd1c'], ['Silver', '#aeb8c6'], ['Midnight', '#2b3a86'], ['Shabbos suit', '#2a2b33']];
const sky = (x, w, h, ...stops) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([at, c]) => g.addColorStop(at, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const PAPERS = [
    ['Cleveland', (x, w, h) => {
        sky(x, w, h, [0, '#101c66'], [0.5, '#7a3a9c'], [0.8, '#ff8a5c'], [1, '#ffd27a']);
        dither(x, w, h);
        x.fillStyle = '#0a1038'; // the terminal tower in the middle, its neighbours around it
        for (const [a, t, b] of [[0, 96, 12], [10, 86, 10], [20, 74, 9], [31, 90, 8], [38, 66, 13], [40, 58, 9], [42, 50, 5], [44, 40, 1], [52, 82, 9], [61, 60, 12], [65, 54, 4], [74, 78, 11], [85, 70, 8], [93, 92, 14], [105, 84, 15]]) x.fillRect(a, t, b, h - t);
        x.fillStyle = '#ffdc6a'; for (let i = 0; i < 90; i++) { const a = (i * 37) % w, b = 72 + (i * 53) % 44; if (x.getImageData(a, b, 1, 1).data[0] === 10) x.fillRect(a, b, 1, 1); }
    }],
    ['Lake Erie', (x, w, h) => {
        sky(x, w, h, [0, '#1b4fa8'], [0.55, '#8fd0f4'], [0.56, '#1f6f9c'], [1, '#0a2a55']);
        x.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) x.fillRect((i * 47) % w, h * 0.58 + (i * 29) % 52, 3 + i % 5, 1);
        x.beginPath(); x.moveTo(86, 66); x.lineTo(86, 92); x.lineTo(70, 92); x.fill(); x.beginPath(); x.moveTo(89, 71); x.lineTo(89, 92); x.lineTo(100, 92); x.fill();
        x.fillStyle = '#c5152f'; x.beginPath(); x.moveTo(67, 94); x.lineTo(104, 94); x.lineTo(98, 100); x.lineTo(74, 100); x.fill(); dither(x, w, h);
    }],
    ['Night sky', (x, w, h) => {
        sky(x, w, h, [0, '#02030f'], [1, '#26358f']); x.fillStyle = '#fff6c9'; x.beginPath(); x.arc(94, 34, 11, 0, 7); x.fill(); dither(x, w, h);
        x.fillStyle = '#0a0f38'; x.beginPath(); x.arc(89, 31, 10, 0, 7); x.fill(); x.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) x.fillRect((i * 71) % w, (i * 43) % h, 1, 1);
    }],
    ['Tablecloth', (x, w, h) => { x.fillStyle = '#7c1230'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff22'; for (let i = 0; i < w; i += 20) x.fillRect(i, 0, 10, h); for (let i = 0; i < h; i += 20) x.fillRect(0, i, w, 10); }],
];
// Each tune is [notes above A4, length in beats]; null is a rest.
const TUNES = [
    ['Chasuna', 0.13, [[-5, 1], [-4, 1], [-1, 1], [0, 1], [2, 2], [0, 1], [-1, 1], [-4, 2], [-5, 2], [-1, 1], [0, 1], [2, 1], [3, 1], [2, 2], [-5, 2], [-4, 1], [-1, 1], [-4, 1], [-5, 1], [-5, 4]]],
    ['Waiting on hold', 0.24, [[3, 1], [7, 1], [10, 2], [8, 1], [7, 1], [5, 2], [2, 1], [5, 1], [8, 2], [7, 1], [5, 1], [3, 2]]],
    ['Just a beep', 0.12, [[15, 1], [null, 1], [15, 1], [null, 8]]],
    ['Silent, I’m in shul', 0, []],
];
let sound, playing = [];
function beep(at, note, long, level = 0.045) {
    const o = sound.createOscillator(), g = sound.createGain();
    o.type = 'square'; o.frequency.value = 440 * 2 ** (note / 12);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + 0.008); g.gain.setValueAtTime(level, at + long * 0.8); g.gain.linearRampToValueAtTime(0, at + long);
    o.connect(g).connect(sound.destination); o.start(at); o.stop(at + long + 0.02); playing.push(o); o.onended = () => { playing = playing.filter(x => x !== o); };
}
const hush = () => { playing.forEach(o => o.stop()); playing = []; };
function play(i, times = 1) {
    hush(); sound ??= new AudioContext(); sound.resume();
    let t = sound.currentTime + 0.05; const [, beat, notes] = TUNES[i];
    for (let n = 0; n < times; n++) for (const [note, len] of notes) { if (note !== null) beep(t, note, len * beat); t += len * beat; }
}

const set = { shell: 0, paper: 0, tune: 0, keys: false, best: 0 };
try { Object.assign(set, JSON.parse(localStorage.getItem('sk_phone'))); } catch { /* storage blocked */ }
const keep = () => { try { localStorage.setItem('sk_phone', JSON.stringify(set)); } catch { /* storage blocked */ } };
const paint = () => root.style.setProperty('--c', (SHELLS[set.shell] || SHELLS[0])[1]);

// --- The phone itself -------------------------------------------------------------
const LETTERS = { 1: '.,?!’-1', 2: 'abc2', 3: 'def3', 4: 'ghi4', 5: 'jkl5', 6: 'mno6', 7: 'pqrs7', 8: 'tuv8', 9: 'wxyz9', 0: ' 0' };
const HANDSET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h3.6l1.7 4.4-2.2 1.7a13 13 0 0 0 6.3 6.3l1.7-2.2 4.4 1.7V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.700a2 2 0 0 1 2-2.2z"/></svg>';
const key = (k, inner, name) => `<button type="button" class="k k-${k === '*' ? 'star' : k === '#' ? 'hash' : k}" data-k="${k}"${name ? ` aria-label="${name}"` : ''}>${inner}</button>`;
const pad = [...'123456789*0#'].map(k => key(k, `<b>${k}</b>${k > 1 ? `<i>${LETTERS[k].slice(0, -1)}</i>` : k === '0' ? '<i>space</i>' : k === '#' ? '<i>Aa1</i>' : k === '1' ? '<i>.,?!</i>' : ''}`)).join('');
const slab = '<span class="slab"></span>'.repeat(5);
const PHONE = `<div class="fp" id="phone">
<div class="fp-turn">
  <div class="fp-shade"></div>
  <div class="fp-base">${slab}<div class="face" inert>
    <div class="nav">${key('l', '<i class="dash"></i>', 'Left soft key')}${key('send', `${HANDSET}Send`)}
      <div class="ring">${key('up', '', 'Up')}${key('left', '', 'Left')}${key('ok', 'OK')}${key('right', '', 'Right')}${key('down', '', 'Down')}</div>
      ${key('r', '<i class="dash"></i>', 'Right soft key')}${key('end', `${HANDSET}End`)}</div>
    <div class="pad">${pad}</div></div></div>
  <div class="fp-lid">${slab}
    <div class="inner" inert><span class="ear"></span><div class="glass"><div class="scr">
      <div class="bar"><span class="sig" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="who"></span><span class="now"></span><span class="bat" aria-hidden="true"></span></div>
      <div class="view"></div><div class="soft"><button type="button" data-k="l" tabindex="-1"></button><button type="button" data-k="r" tabindex="-1"></button></div></div></div></div>
    <button type="button" class="outer" aria-label="Open the phone"><span class="pane"><span class="t"></span><span class="d"></span><span class="n"></span></span><span class="nocam"><i></i>No camera</span><span class="mark">SK</span></button></div>
  <div class="fp-hinge"><i></i><i></i><i></i></div>
</div><p class="sr" role="status"></p></div>`;

const DIAGRAM = `<svg class="diagram" viewBox="0 0 420 560" role="img" aria-label="Line drawing of the open phone with letters A to F beside its parts">
<g class="ln"><rect x="110" y="14" width="200" height="248" rx="26"/><rect x="128" y="44" width="164" height="190" rx="8"/><path d="M190 29h40M128 64h164M128 212h164M140 226h34M246 226h34"/><rect x="104" y="258" width="212" height="22" rx="11"/><path d="M160 258v22M260 258v22"/><rect x="110" y="276" width="200" height="270" rx="26"/>
<circle cx="210" cy="342" r="42"/><circle cx="210" cy="342" r="16"/><path d="M210 310l-6 7h12zM210 374l-6-7h12zM178 342l7-6v12zM242 342l-7-6v12z"/><rect x="124" y="300" width="36" height="28" rx="9"/><rect x="260" y="300" width="36" height="28" rx="9"/><rect x="124" y="354" width="36" height="28" rx="9"/><rect x="260" y="354" width="36" height="28" rx="9"/>
${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${124 + c * 60}" y="${398 + r * 34}" width="52" height="27" rx="8"/><text x="${150 + c * 60}" y="${417 + r * 34}">${'123456789*0#'[r * 3 + c]}</text>`).join('')).join('')}</g>
<g class="lead"><path d="M210 140H50M142 314H50M226 342h144M142 368H50M278 368l30 26h62M280 446h90"/></g>
<g class="tag">${[['A', 38, 140], ['B', 38, 314], ['C', 382, 342], ['D', 38, 368], ['E', 382, 394], ['F', 382, 446]].map(([t, x, y]) => `<circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 6}">${t}</text>`).join('')}</g></svg>`;

export function start({ stage, stops, toast }) {
    const first = stops[0], saved = () => $$('#projects-grid li').map(li => ({ name: text('h3', li), about: text('p', li), img: $('img', li)?.getAttribute('src'), url: $('a', li).href, go: 'Open site' }));
    paint();

    // --- Around the phone
    const go = $('.go', first), take = $('.btn', go);
    take.textContent = 'Open the phone'; take.href = '#phone'; take.classList.add('flip');
    first.append(el(`<div class="spot">${PHONE}<button type="button" class="btn line flip under">Open the phone</button></div>`), el(`<div class="things">
<a class="box" href="#projects"><span class="lidtop"></span><span class="front"><b>Shalom Karr</b><span class="sub">The flip phone edition</span><svg viewBox="0 0 120 150" aria-hidden="true"><path class="a" d="M36 74 26 14q-1-9 8-10l42-4q9-1 10 8l4 62z"/><path class="b" d="m35 22 42-4 4 40-40 4z"/><path class="a" d="M36 76h56l8 62q1 9-8 9H42q-9 0-9-9z"/><path class="b" d="M48 88h34v14H48zM47 108h9v7h-9zM61 108h9v7h-9zM75 108h9v7h-9zM47 120h9v7h-9zM61 120h9v7h-9zM75 120h9v7h-9zM47 132h9v7h-9zM61 132h9v7h-9zM75 132h9v7h-9z"/></svg><span class="count"><b></b> projects inside</span></span></a>
<nav class="booklet" aria-label="Owner’s manual"><p>Owner’s manual</p><a href="#manual">How it works</a><a href="#about">About the maker</a><a href="#skills">What I work with</a><a href="#opensource">Open source</a><a href="#blog">From the blog</a><a href="#contact">Come say hi</a></nav>
<svg class="plug" viewBox="0 0 520 260" aria-hidden="true"><path class="cord" d="M0 60C90 60 60 210 170 214s120-70 210-64"/><path class="cord hi" d="M0 58C90 58 60 208 170 212s120-70 210-64"/><rect class="jack" x="-4" y="50" width="26" height="20" rx="4"/><rect class="prong" x="452" y="128" width="34" height="8" rx="2"/><rect class="prong" x="452" y="160" width="34" height="8" rx="2"/><rect class="brick" x="374" y="108" width="82" height="80" rx="14"/><path class="shine" d="M388 118h52"/></svg></div>`));
    go.after(el(`<div class="slip"><p>Numbers to know</p></div>`));
    for (const a of $$('.ways a').slice(0, 3)) $('.slip').append(a.cloneNode(true));
    const manual = el(`<li class="how" id="manual"><div class="pg">${DIAGRAM}</div><div class="pg"><h2>Owner’s manual</h2><p>Every part of this website is on the phone, and all of it is printed below too. Use whichever you like.</p><dl>
<div><dt>A</dt><dd><b>Screen.</b> You can tap it. Nobody in 2005 could.</dd></div><div><dt>B</dt><dd><b>Soft keys.</b> Each one does what the word above it says.</dd></div><div><dt>C</dt><dd><b>Arrows and OK.</b> Move around, then pick.</dd></div><div><dt>D</dt><dd><b>Send.</b> Goes to the page for calling or texting me.</dd></div><div><dt>E</dt><dd><b>End.</b> Back to the home screen, from anywhere.</dd></div><div><dt>F</dt><dd><b>Number keys.</b> Shortcuts in the menu, letters in a message.</dd></div></dl>
<p class="note"><b>On a computer</b> your keyboard works too: arrows, Enter, Backspace, the numbers, * and #. In a message, just type.</p></div></li>`);
    first.after(manual);
    const end = $('.stop.end h2'); if (end) end.textContent = 'This line is free';
    for (const [id, name] of [['about', 'about'], ['projects', 'projects'], ['skills', 'tools'], ['opensource', 'source'], ['blog', 'messages'], ['contact', 'write']]) {
        const s = document.getElementById(id), b = el(`<button type="button" class="on-phone" data-phone="${name}">${dots(name)}${id === 'contact' ? 'Write it on the keypad instead' : 'See this on the phone'}</button>`);
        id === 'about' ? $('div', s).append(b) : id === 'contact' ? $('.ways', s).after(b) : ($('h2 + p', s) || $('h2', s)).after(b);
    }

    // --- Screen and keys
    const fp = $('#phone'), body = $('.fp-turn', fp), inner = $('.inner', fp), face = $('.face', fp), outer = $('.outer', fp), view = $('.view', fp), softs = $$('.soft button', fp), sr = $('.sr', fp), who = $('.who', fp);
    fp.tabIndex = -1;
    let open = false, stack = [], cur, alarm = null, ringing = false, message = '', clockAt = '', ringer;
    const say = t => { sr.textContent = t; };

    function show(v) {
        cur?.leave?.(); hush(); cur = v; v.i ??= 0;
        view.className = 'view ' + (v.kind || ''); who.textContent = v.title || 'SK Mobile';
        view.innerHTML = v.html(); view.scrollTop = 0;
        softs.forEach((b, i) => { const t = i ? v.r ?? 'Back' : v.l ?? ''; b.textContent = t; b.disabled = !t; });
        v.ready?.(); mark(v.i); clock(true);
        const on = rows()[v.i]; say([v.title || 'Home screen', on?.textContent.trim() || view.textContent.trim().replace(/\s+/g, ' ').slice(0, 400)].join('. '));
    }
    const rows = () => $$('[data-i]', view);
    function mark(i, talk) {
        const all = rows(); if (!all.length) return;
        cur.i = (i + all.length) % all.length;
        all.forEach((r, n) => r.classList.toggle('sel', n === cur.i));
        const r = all[cur.i]; if (cur.loose) return; const top = r.offsetTop, low = top + r.offsetHeight;
        if (top < view.scrollTop) view.scrollTop = cur.i ? top : 0; else if (low > view.scrollTop + view.clientHeight) view.scrollTop = low - view.clientHeight;
        cur.moved?.(cur.i); if (talk) say(r.textContent.trim());
    }
    const push = v => { stack.push(v); show(v); }, back = () => { if (stack.length > 1) stack.pop(); show(stack.at(-1)); }, home = () => { stack = [HOME()]; show(stack[0]); };
    const swap = v => { stack[stack.length - 1] = v; show(v); };

    function press(k) {
        if (!open) return;
        if (ringing) return stopAlarm();
        if (set.keys && !['snake'].includes(cur.kind)) { sound ??= new AudioContext(); sound.resume(); beep(sound.currentTime, 12 + ('123456789*0#'.indexOf(k) + 1), 0.06, 0.025); }
        navigator.vibrate?.(8);
        if (k === 'end') return home();
        if (cur.key?.(k)) return;
        if (k === 'send') return push(VIEWS.call());
        if (k === 'r') return back();
        const all = rows();
        if (k === 'up' || k === 'down') { const d = k === 'up' ? -1 : 1; all.length && !cur.loose ? mark(cur.i + d, true) : view.scrollBy({ top: d * 64 }); }
        if ((k === 'ok' || k === 'l') && cur.l) all[cur.i]?.click();
    }

    // --- Every screen. A row is a real link or button, so tapping and OK do the same thing.
    const row = (i, label, more = '', href) => href ? `<a class="row" data-i="${i}" tabindex="-1" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${label}${more}</a>` : `<button type="button" class="row" data-i="${i}" tabindex="-1">${label}${more}</button>`;
    const list = (title, items, extra) => ({ title, l: 'Select', kind: 'list', items, html: () => items.map((x, i) => row(i, `<span>${esc(x.t)}</span>`, x.s ? `<small>${esc(x.s)}</small>` : '', x.href)).join('') || '<p>Nothing here yet.</p>', ...extra });

    const ICONS = [['projects', 'Projects'], ['about', 'About me'], ['tools', 'Tools'], ['source', 'Open code'], ['messages', 'Messages'], ['call', 'Call or text'], ['write', 'Write'], ['clock', 'Clock'], ['snake', 'Snake'], ['settings', 'Settings'], ['browser', 'Browser'], ['styles', 'Styles']];
    const HOME = () => ({
        kind: 'home', l: 'Menu', r: 'Call me', html: () => `<canvas width="120" height="130"></canvas><p class="big"></p><p class="day"></p><p class="mail">${dots('messages')}<span>${$$('#blog-posts li').length} messages</span></p>`,
        ready: () => { const c = $('canvas', view); (PAPERS[set.paper] || PAPERS[0])[1](c.getContext('2d', { willReadFrequently: true }), 120, 130); },
        key: k => { if (/^[\d*#]$/.test(k)) push(DIAL(k)); else if (k === 'r' || k === 'send') push(VIEWS.call()); else push(MENU()); return true; },
    });
    const MENU = () => ({
        title: 'Menu', l: 'Select', kind: 'menu', html: () => ICONS.map(([id, t], i) => row(i, dots(id), `<span>${t}</span>`)).join(''),
        moved: i => { who.textContent = 'Menu'; }, pick: i => open_(ICONS[i][0]),
        key: k => { const step = { left: -1, right: 1, up: -3, down: 3 }[k], n = '123456789*0#'.indexOf(k); if (step) return mark((cur.i + step + 12) % 12, true), true; if (k.length === 1 && n >= 0) return open_(ICONS[n][0]), true; },
    });
    const open_ = id => { if (id === 'styles') return $('#styles').showModal(); push(VIEWS[id]()); };

    const DIAL = n => ({
        title: 'Dial', kind: 'dial', l: 'Call', r: 'Clear', html: () => `<output>${esc(n)}</output><p>Press Send to call.</p>`,
        key: k => {
            if (/^[\d*#]$/.test(k)) n = (n + k).slice(0, 14); else if (k === 'r') { n = n.slice(0, -1); if (!n) return back(), true; }
            else if (['l', 'ok', 'send'].includes(k)) return n.replace(/\D/g, '').endsWith('2164516698') ? (swap(VIEWS.call()), press('send')) : swap(NOTE('No service', 'This phone has one number saved, and it’s Shalom’s. He picks up. Want it?', 'Call or text', () => swap(VIEWS.call()))), true;
            else return true;
            if (n === '*#06#') return swap(NOTE('About phone', 'Serial number: 1 of 1.\nMemory: ' + saved().length + ' projects and a snake.\nInternet: no.')), true;
            $('output', view).textContent = n; say(n.at(-1)); return true;
        },
    });
    const NOTE = (title, t, l, act) => ({ title, l, kind: 'note', html: () => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`, key: k => { if (act && (k === 'l' || k === 'ok')) return act(), true; } });

    const PROJECT = (all, i) => {
        const p = all[i];
        return { title: `${i + 1} of ${all.length}`, l: p.url && p.go, kind: 'detail', loose: true,
            html: () => `${p.img ? '<canvas width="150" height="92"></canvas>' : ''}<h3>${esc(p.name)}</h3><p>${esc(p.about)}</p>${p.url ? row(0, `<span>${esc(p.go)}</span>`, '', p.url) : ''}`,
            ready: () => { if (p.img) photo($('canvas', view), p.img); }, key: k => { const d = { left: -1, right: 1 }[k]; if (d) return stack.at(-2).i = (i + d + all.length) % all.length, swap(PROJECT(all, (i + d + all.length) % all.length)), true; } };
    };
    const listed = (title, all) => list(title, all.map(p => ({ t: p.name, s: p.sub })), { pick: i => push(PROJECT(all, i)) });
    const starred = () => stops.slice(1).filter(s => !s.classList.contains('end')).map(s => ({ name: text('h2', s), about: text('p', s), img: $('img', s)?.getAttribute('src'), url: $('a.btn', s)?.href, go: 'Open site' }));

    let rung = 0;
    const VIEWS = {
        projects: (full = false) => ({ ...listed(full ? '\u2039 Every project' : 'Favorites \u203a', full ? saved() : starred()), key: k => { if (k === 'left' || k === 'right') return swap(VIEWS.projects(!full)), true; } }),
        about: () => ({ title: 'About me', kind: 'detail', html: () => `<canvas width="150" height="110"></canvas>${$$('#about p').map(p => `<p>${esc(p.textContent)}</p>`).join('')}`, ready: () => photo($('canvas', view), $('#about img').getAttribute('src')) }),
        tools: () => ({ title: 'Tools', kind: 'detail', html: () => $$('#skills dl > div').map(d => `<h3>${esc(text('dt', d))}</h3><p>${$$('dd span', d).map(s => esc(s.textContent)).join(', ')}</p>`).join('') }),
        source: () => listed('Open source', $$('#opensource li').map(li => ({ name: text('h3', li), about: text('p', li), url: $('.repo a', li)?.href, go: 'Source code', sub: $$('.repo span', li).map(s => s.textContent).join(', ') }))),
        messages: () => { const all = $$('#blog-posts li'); return list('Messages', all.map(li => ({ t: text('h3', li), s: 'Shalom, ' + text('time', li).replace(/, \d+$/, '') })), { pick: i => push({ title: 'Shalom', l: 'Read it all', kind: 'chat', loose: true, html: () => `<time>${esc(text('time', all[i]))}</time><p>${esc(text('h3', all[i]))}</p><p>${esc(text('p', all[i]))}</p>${row(0, '<span>Read it all</span>', '', $('a', all[i]).href)}` }) }); },
        call: () => list('Call or text', $$('#contact .ways a').map(a => ({ t: a.textContent.trim(), href: a.getAttribute('href') })).sort((a, b) => /^(tel|sms):/.test(b.href) - /^(tel|sms):/.test(a.href)), { l: 'Select', key: k => { if (k === 'send') return rows().find(a => a.href?.startsWith('tel:'))?.click(), true; } }),
        write: WRITE, clock: CLOCK, snake: SNAKE,
        browser: () => ({ title: 'Browser', kind: 'note', l: 'Try again', html: () => `${dots('browser')}<p>${['Browser: not installed.<br>Baruch Hashem.', 'Still not installed.', 'Tried again. Nothing.<br>Have you called a friend?', 'You could play Snake.'][rung % 4]}</p>`, key: k => { if (k === 'l' || k === 'ok') return rung++, show(cur), true; if (k === 'r') rung = 0; } }),
        settings: () => list('Settings', [{ t: 'Phone color', s: SHELLS[set.shell][0] }, { t: 'Wallpaper', s: PAPERS[set.paper][0] }, { t: 'Ringtone', s: TUNES[set.tune][0] }, { t: 'Key sounds', s: set.keys ? 'On' : 'Off' }, { t: 'Website style' }], { pick: i => {
            const again = () => { stack.pop(); const v = VIEWS.settings(); v.i = i; swap(v); };
            if (i === 3) { set.keys = !set.keys; keep(); const v = VIEWS.settings(); v.i = 3; swap(v); }
            else if (i === 4) $('#styles').showModal();
            else if (i === 0) push(list('Phone color', SHELLS.map(([t]) => ({ t })), { i: set.shell, moved: n => root.style.setProperty('--c', SHELLS[n][1]), leave: paint, pick: n => { set.shell = n; keep(); paint(); again(); } }));
            else if (i === 1) push(list('Wallpaper', PAPERS.map(([t]) => ({ t })), { i: set.paper, pick: n => { set.paper = n; keep(); home(); } }));
            else push(list('Ringtone', TUNES.map(([t], n) => ({ t, s: n === set.tune ? 'Chosen' : 'OK to play and choose' })), { i: set.tune, pick: n => { set.tune = n; keep(); rows().forEach((r, m) => { $('small', r).textContent = m === n ? 'Chosen' : 'OK to play and choose'; }); play(n); } }));
        } }),
    };

    // --- Writing with the number keys
    function WRITE() {
        let last = '', turn = 0, at = 0, mode = message ? 1 : 0;
        const MODES = ['Abc', 'abc', '123'];
        const draw = () => { const p = $('.paper', view); p.innerHTML = esc(message) + '<i></i>'; $('.mode', view).textContent = MODES[mode]; view.scrollTop = 1e6; softs[1].textContent = message ? 'Clear' : 'Back'; };
        const add = c => { message = (message + (mode === 0 ? c.toUpperCase() : c)).slice(0, 300); };
        const settle = () => { if (last && mode === 0) mode = 1; if (/[.?!]\s$/.test(message)) mode = 0; last = ''; };
        return {
            title: 'New message', kind: 'write', l: 'Send', html: () => '<p class="to"><span>To: Shalom</span><span class="mode"></span></p><p class="paper"></p>', ready: draw,
            type: c => { settle(); if (c === 'back') message = message.slice(0, -1); else { add(c); if (mode === 0) mode = 1; if (/[.?!]\s$/.test(message)) mode = 0; } draw(); },
            key: k => {
                if (LETTERS[k]) {
                    const same = k === last && Date.now() - at < 1100 && mode !== 2, set_ = mode === 2 ? k : LETTERS[k];
                    if (same) { turn = (turn + 1) % set_.length; message = message.slice(0, -1); } else { settle(); turn = 0; }
                    add(set_[turn]); last = k; at = Date.now();
                } else if (k === '#') { last = ''; mode = (mode + 1) % 3; } else if (k === '*') { settle(); add('*'); } else if (k === 'right') settle();
                else if (k === 'r' && message) { message = message.slice(0, -1); last = ''; if (!message) mode = 0; }
                else if (k === 'l' || k === 'ok' || k === 'send') {
                    if (!message.trim()) return say('Write something first.'), $('.paper', view).dataset.empty = 'Write something first.', true;
                    const phone = $('#contact .ways a[href^="sms:"]').getAttribute('href'), m = message.trim();
                    push(list('Send it how?', [{ t: 'Put it in the form', s: 'Add your name and send' }, { t: 'Send as a text', s: 'Opens your texting app', href: `${phone}?&body=${encodeURIComponent(m)}` }], { pick: i => {
                        if (i) return; const box = $('#contact-form [name=message]');
                        if (!box.value.includes(m)) box.value = [box.value.trim(), m].filter(Boolean).join('\n\n');
                        $('#contact').scrollIntoView(); $('#contact-form [name=from_name]').focus({ preventScroll: true }); toast('Your message is in the form');
                    } }));
                    return true;
                } else return k !== 'r';
                draw(); return true;
            },
        };
    }

    // --- Clock and alarm
    function CLOCK() {
        const at = alarm ? [...alarm] : [7, 30, 0]; let field = 0;
        const draw = () => { $$('.set b', view).forEach((b, i) => { b.textContent = i === 2 ? ['AM', 'PM'][at[2]] : i ? two(at[1]) : at[0] || 12; b.classList.toggle('sel', i === field); }); $('.state', view).textContent = alarm ? `Alarm is on for ${tell(alarm)}` : 'Alarm is off'; softs[0].textContent = alarm && String(alarm) === String(at) ? 'Turn off' : 'Set alarm'; softs[0].disabled = false; };
        return {
            title: 'Clock', kind: 'clock', l: 'Set alarm', html: () => `<svg viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<path class="tick" d="M0-44v${i % 3 ? 4 : 8}" transform="rotate(${i * 30})"/>`).join('')}<path class="h" d="M0 5v-28"/><path class="m" d="M0 6v-42"/><path class="s" d="M0 10v-48"/></svg><p class="set"><b></b>:<b></b> <b></b></p><p class="state"></p>`, ready: draw,
            key: k => {
                const d = { up: 1, down: -1 }[k];
                if (d) at[field] = field === 0 ? (at[0] + d + 12) % 12 : field === 1 ? (at[1] + d * 5 + 60) % 60 : 1 - at[2];
                else if (k === 'left' || k === 'right') field = (field + (k === 'left' ? 2 : 1)) % 3;
                else if (/^\d$/.test(k)) { if (field === 0) { const n = Number(`${at[0] === 1 ? 1 : ''}${k}`); at[0] = (n <= 12 ? n : Number(k)) % 12; } else if (field === 1) at[1] = (at[1] % 6) * 10 + Number(k); }
                else if (k === 'l' || k === 'ok') alarm = alarm && String(alarm) === String(at) ? null : [...at];
                else return false;
                draw(); say(`${tell(at)}. ${$('.state', view).textContent}`); return true;
            },
        };
    }
    const tell = a => `${a[0] || 12}:${two(a[1])} ${['AM', 'PM'][a[2]]}`;
    function stopAlarm() { ringing = false; clearTimeout(ringer); hush(); fp.classList.remove('ringing'); clock(true); show(cur); }
    function ring() {
        ringing = true; alarm = null; fp.classList.add('ringing'); play(set.tune, 6); ringer = setTimeout(() => ringing && stopAlarm(), 30000);
        view.className = 'view note'; view.innerHTML = `${dots('clock')}<p>Good morning!<br>Any key stops it.</p>`; softs[0].textContent = 'Stop'; softs[0].disabled = false; softs[1].textContent = ''; say('Alarm. Any key stops it.');
    }

    // --- Snake
    let seen = true;
    function SNAKE() {
        const W = 20, H = 16, Z = 6; let body_, dir, want, food, timer, over, score, paused;
        const drop = () => { do food = [Math.random() * W | 0, Math.random() * H | 0]; while (body_.some(([x, y]) => x === food[0] && y === food[1])); };
        const draw = () => {
            const x = $('canvas', view)?.getContext('2d'); if (!x) return;
            x.fillStyle = '#c3dc8e'; x.fillRect(0, 0, W * Z, H * Z); x.fillStyle = '#1c3310';
            body_.forEach(([a, b], i) => i ? x.fillRect(a * Z + 0.5, b * Z + 0.5, Z - 1, Z - 1) : x.fillRect(a * Z, b * Z, Z, Z));
            x.fillStyle = '#c5152f'; x.fillRect(food[0] * Z + 1, food[1] * Z + 1, Z - 2, Z - 2);
            $('.score', view).textContent = over ? `Oy. ${score} points. Best: ${set.best}` : paused ? 'Paused' : timer ? `Points: ${score}` : `Arrows to turn. Best: ${set.best}`;
        };
        const stop = () => { clearInterval(timer); timer = 0; };
        const fresh = () => { stop(); body_ = [[8, 8], [7, 8], [6, 8], [5, 8]]; dir = [1, 0]; want = []; score = 0; over = paused = false; drop(); draw(); label(); };
        const label = () => { softs[0].textContent = over ? 'Again' : timer ? 'Pause' : 'Play'; softs[0].disabled = false; };
        const step = () => {
            if (!seen || document.hidden || $('dialog[open]')) { stop(); paused = true; draw(); return label(); }
            const w = want.shift(); if (w && (w[0] !== -dir[0] || w[1] !== -dir[1])) dir = w;
            const n = [(body_[0][0] + dir[0] + W) % W, (body_[0][1] + dir[1] + H) % H], ate = n[0] === food[0] && n[1] === food[1];
            if (!ate) body_.pop();
            if (body_.some(([x, y]) => x === n[0] && y === n[1])) { stop(); over = true; if (score > set.best) { set.best = score; keep(); } draw(); label(); return say($('.score', view).textContent); }
            body_.unshift(n); if (ate) { score++; drop(); } draw();
        };
        const run = () => { if (over) fresh(); paused = false; timer = setInterval(step, 150); draw(); label(); };
        return {
            title: 'Snake', kind: 'snake', l: 'Play', html: () => `<p class="score"></p><canvas width="${W * Z}" height="${H * Z}"></canvas>`, ready: fresh, leave: stop,
            key: k => {
                const d = { up: [0, -1], 2: [0, -1], down: [0, 1], 8: [0, 1], left: [-1, 0], 4: [-1, 0], right: [1, 0], 6: [1, 0] }[k];
                if (d) { if (!timer && !over) run(); if (want.length < 3) want.push(d); return true; }
                if (k === 'l' || k === 'ok') { timer ? (stop(), paused = true, draw(), label()) : run(); return true; }
                return k !== 'r' && k !== 'send';
            },
        };
    }

    // --- Time, on both screens
    function clock(now) {
        const d = new Date(), h = d.getHours(), t = `${h % 12 || 12}:${two(d.getMinutes())}`, s = $('.clock .s', view);
        if (s) { s.setAttribute('transform', `rotate(${d.getSeconds() * 6})`); $('.m', view).setAttribute('transform', `rotate(${d.getMinutes() * 6})`); $('.h', view).setAttribute('transform', `rotate(${h * 30 + d.getMinutes() / 2})`); }
        if (!now && t === clockAt) return;
        const fresh = t !== clockAt && clockAt; clockAt = t;
        $('.now', fp).textContent = t; $('.outer .t', fp).textContent = t; $('.outer .d', fp).textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        $('.outer .n', fp).textContent = ringing ? 'Alarm! Open me' : `${$$('#blog-posts li').length} messages`;
        const big = $('.home .big', fp); if (big) { big.innerHTML = `${t}<small>${h < 12 ? 'AM' : 'PM'}</small>`; $('.day', view).textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
        if (fresh && alarm && alarm[0] === h % 12 && alarm[1] === d.getMinutes() && alarm[2] === (h >= 12 ? 1 : 0)) { ring(); $('.outer .n', fp).textContent = 'Alarm! Open me'; }
        $('.front .count b').textContent = $$('#projects-grid li').length;
    }

    // --- Open and close
    function flip(to = !open, focus = true) {
        if (to === open) return; open = to; fp.classList.toggle('open', open); first.classList.toggle('opened', open);
        inner.inert = face.inert = !open; outer.inert = open;
        if (open) { fp.tabIndex = 0; fp.setAttribute('role', 'application'); fp.setAttribute('aria-label', 'Flip phone. Arrow keys move, Enter picks, Escape goes back.'); if (ringing) stopAlarm(); if (!stack.length) home(); else show(cur); }
        else { cur?.leave?.(); hush(); if (cur?.kind === 'snake') home(); fp.tabIndex = -1; fp.removeAttribute('role'); fp.removeAttribute('aria-label'); say('The phone is closed.'); }
        $$('.flip').forEach(b => { b.textContent = open ? 'Close the phone' : 'Open the phone'; });
        if (open && focus) fp.focus({ preventScroll: true });
    }
    const near = () => { const r = $('.spot').getBoundingClientRect(); if (r.top < -10 || r.bottom > innerHeight + 10) scrollTo({ top: scrollY + (innerWidth < 1100 ? fp.getBoundingClientRect().top - 8 : first.getBoundingClientRect().top) }); };
    document.addEventListener('click', e => {
        const f = e.target.closest('.flip, .outer'), b = e.target.closest('[data-phone]');
        if (f) { e.preventDefault(); flip(); if (open) near(); }
        if (b) { flip(true); fp.focus({ preventScroll: true }); near(); stack = [HOME()]; push(VIEWS[b.dataset.phone]()); }
    });
    fp.addEventListener('mousedown', e => { if (open && e.target.closest('button,a,.view')) { e.preventDefault(); fp.focus({ preventScroll: true }); } });
    fp.addEventListener('click', e => {
        const k = e.target.closest('[data-k]'), r = e.target.closest('[data-i]');
        if (k) press(k.dataset.k);
        else if (r && cur.pick) { const i = Number(r.dataset.i); if (i !== cur.i) mark(i); cur.pick(i); }
        else if (ringing) stopAlarm();
        else if (cur?.kind === 'home' && e.target.closest('.view')) push(MENU());
    });
    const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Escape: 'r', Backspace: 'r' };
    fp.addEventListener('keydown', e => {
        if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
        const own = e.target.closest('button');
        if (own && (e.key === 'Enter' || e.key === ' ')) return; // a keypad button reached with Tab works by itself
        if (cur.type && !ringing && (e.key.length === 1 || e.key === 'Backspace')) { e.preventDefault(); if (e.key === 'Backspace' && !message) return press('r'); return cur.type(e.key === 'Backspace' ? 'back' : e.key); }
        if (e.key === 'Escape' && cur.kind === 'home' && !ringing) { flip(false); outer.focus({ preventScroll: true }); return; }
        const k = KEYS[e.key] || (/^[\d*#]$/.test(e.key) ? e.key : e.key === ' ' ? 'ok' : '');
        if (!k) return; e.preventDefault();
        if (e.key === 'Escape' && cur.type) { back(); return; }
        const b = $(`.face [data-k="${k}"]`, fp); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110);
        press(k);
    });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(fp);
    clock(true); setInterval(clock, 1000);
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
