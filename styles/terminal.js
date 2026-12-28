// Terminal: a prompt that really answers, pictures drawn as characters, a running list and a guessing game.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
const root = document.documentElement;
const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
    e.append(...kids.flat(3).filter(k => k != null)); return e;
};
const norm = s => s.toLowerCase().normalize('NFKD').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const slug = s => s.toLowerCase().replace(/[.’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function apart(a, b) { // how many typing slips lie between two words
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; }
    return row[b.length];
}

// --- Pictures drawn as characters -------------------------------------------------------
const RAMP = ' .:-~=+*x%#@';
const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const lum = ([r, g, b]) => (r * 0.299 + g * 0.587 + b * 0.114) / 255;
const small = document.createElement('canvas'), sx = small.getContext('2d', { willReadFrequently: true });
function sample(img, cols, rows, ratio, left) { // the picture, cropped from the top like object-fit: cover, at one pixel per cell
    small.width = cols; small.height = rows;
    const w = img.naturalWidth, h = img.naturalHeight, sw = Math.min(w, h * ratio), sh = Math.min(h, w / ratio);
    sx.imageSmoothingQuality = 'high'; sx.drawImage(img, (w - sw) * left, 0, sw, sh, 0, 0, cols, rows);
}
const side = c => { const i = $('img', c.parentNode); return i ? parseFloat(getComputedStyle(i).objectPosition) / 100 : 0.5; };
function sizeUp(c) { const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, W, H]; }
function drawChars(c, img) {
    const [x, W, H] = sizeUp(c); if (!W || !H) return;
    const cols = Math.max(44, Math.round(W / 6.6)), cw = W / cols, rows = Math.ceil(H / (cw * 1.75)), ch = H / rows, st = getComputedStyle(c);
    sample(img, cols, rows, W / H, side(c));
    const px = sx.getImageData(0, 0, cols, rows).data, v = new Float32Array(cols * rows), darkInk = lum(rgb(st.color)) < lum(rgb(st.backgroundColor));
    for (let i = 0; i < v.length; i++) v[i] = lum([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]);
    const sorted = [...v].sort((a, b) => a - b), lo = sorted[Math.floor(v.length * 0.03)], hi = sorted[Math.floor(v.length * 0.97)], span = Math.max(0.12, hi - lo);
    x.globalAlpha = 1; x.fillStyle = st.backgroundColor; x.fillRect(0, 0, W, H);
    x.fillStyle = st.color; x.font = `800 ${ch * 0.98}px Recursive,Consolas,monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        let t = Math.min(1, Math.max(0, (v[r * cols + k] - lo) / span)); if (darkInk) t = 1 - t;
        if (t < 0.05) continue;
        x.globalAlpha = t * 0.5; x.fillRect(k * cw, r * ch, cw + 0.4, ch + 0.4);
        x.globalAlpha = 0.45 + t * 0.55; x.fillText(RAMP[Math.round(t * (RAMP.length - 1))], (k + 0.5) * cw, (r + 0.54) * ch);
    }
    x.globalAlpha = 1;
}
function drawBlocks(c, img, cols) {
    const [x, W, H] = sizeUp(c); if (!W || !H) return;
    sample(img, cols, Math.max(2, Math.round(cols * H / W)), W / H, side(c));
    x.imageSmoothingEnabled = false; x.drawImage(small, 0, 0, W, H);
}
const pics = new Set();
async function sharpen(pic, on) {
    pic.want = on; if (!pic.ok || pic.on === on) return;
    pic.on = on; const turn = pic.turn = (pic.turn || 0) + 1, c = $('canvas', pic), img = pic.raw;
    if (!on) { drawChars(c, img); pic.classList.remove('on'); return; }
    if (!still) for (const cols of [26, 60, 130]) { drawBlocks(c, img, cols); await wait(75); if (pic.turn !== turn) return; }
    pic.classList.add('on');
}
function arm(pic, start) { // start: 'chars' waits to be focused, 'sharp' sharpens as soon as it has loaded
    const img = $('img', pic), c = el('canvas'); c.setAttribute('aria-hidden', 'true');
    const go = async () => { if (!img.naturalWidth || pic.ok || pic.raw || !pic.clientWidth) return;
        pic.raw = new Image(); pic.raw.src = img.currentSrc; try { await pic.raw.decode(); } catch { return; } // a plain copy: srcset gives the shown one a corrected size, which drawImage crops wrongly
        pic.append(c); pic.ok = true; pics.add(pic); drawChars(c, pic.raw); if (start === 'sharp') setTimeout(() => sharpen(pic, true), still ? 0 : 420); else if (pic.want) sharpen(pic, true); };
    img.complete ? go() : img.addEventListener('load', go, { once: true });
    return pic;
}
const picture = (p, start = 'sharp') => arm(el('div', { className: 'pic' }, el('img', { src: p.img, alt: `${p.title}, a picture of the site` })), start);
const redraw = () => pics.forEach(p => { if (!p.isConnected) pics.delete(p); else if (!p.on) drawChars($('canvas', p), p.raw); });

// --- Big letters made of the names of everything he built --------------------------------
function bigName(c, lines, words) {
    let cells = [], cw, ch, W, H, at = null, swept = still ? 1 : 0, cols = 0;
    const text = words.replace(/\s+/g, '');
    function plan() {
        W = c.clientWidth; const two = W < 560, rowsOf = two ? lines : [lines.join(' ')];
        cw = two ? Math.max(4.6, W / 68) : Math.max(5.4, W / 138); cols = Math.floor(W / cw); cw = W / cols; ch = cw * 1.5;
        const t = document.createElement('canvas'), x = t.getContext('2d', { willReadFrequently: true }), k = 4;
        const font = s => `1000 ${s}px Recursive,Consolas,monospace`;
        x.font = font(100); x.letterSpacing = '-6px';
        const sizes = rowsOf.map(s => { const m = x.measureText(s); return 100 * (W - 2) / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft); }); // each line fills the width
        let y = 0; const base = sizes.map((s, i) => { y += s * 0.745 + (i ? s * 0.09 : 0); return y; }), rows = Math.ceil((y + sizes.at(-1) * 0.03) / ch);
        H = rows * ch; c.style.height = H + 'px';
        t.width = cols * k; t.height = rows * k; x.setTransform(k / cw, 0, 0, k / ch, 0, 0);
        rowsOf.forEach((s, i) => { x.font = font(sizes[i]); x.letterSpacing = `${-sizes[i] * 0.06}px`; x.fillText(s, x.measureText(s).actualBoundingBoxLeft, base[i]); });
        const px = x.getImageData(0, 0, t.width, t.height).data; cells = []; let n = 0;
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
            let sum = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) sum += px[((r * k + b) * t.width + q * k + a) * 4 + 3];
            sum /= 255 * k * k; if (sum > 0.42) cells.push([q, r, sum, text[n++ % text.length]]);
        }
    }
    function draw() {
        const [x] = sizeUp(c), st = getComputedStyle(c), css = getComputedStyle(root), fg = st.color, bg = css.getPropertyValue('--hot'), pop = css.getPropertyValue('--pop'), popInk = css.getPropertyValue('--pop-ink');
        x.clearRect(0, 0, W, H); x.font = `700 ${ch * 0.86}px Recursive,Consolas,monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
        const edge = swept * (cols + 6);
        for (const [q, r, s, l] of cells) {
            if (q > edge) continue;
            const X = q * cw, Y = r * ch, d = at ? Math.hypot(X + cw / 2 - at[0], Y + ch / 2 - at[1]) : 1e9, lit = d < 62 || (swept < 1 && q > edge - 5), full = s > 0.42;
            if (full || lit) { x.fillStyle = lit ? pop : fg; x.fillRect(X, Y, cw + 0.3, ch + 0.3); }
            x.globalAlpha = full && !lit ? 0.42 : 1; x.fillStyle = lit ? popInk : full ? bg : fg; x.fillText(l, X + cw / 2, Y + ch * 0.55); x.globalAlpha = 1;
        }
    }
    let queued = false; const soon = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
    c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); at = [e.clientX - b.left, e.clientY - b.top]; soon(); });
    c.addEventListener('pointerleave', () => { at = null; soon(); });
    return {
        again() { plan(); draw(); }, draw,
        sweep() { const t0 = performance.now(); (function f(t) { swept = Math.min(1, Math.max(swept, (t - t0) / 900)); draw(); if (swept < 1) requestAnimationFrame(f); })(t0); },
        finish() { swept = 1; draw(); },
    };
}

export async function start({ stage, stops, goTo, toast, honk }) {
    // --- What there is to show, read from the page itself ---------------------------------
    const featured = stops.slice(1, -1).map(s => ({ title: $('h2', s).textContent, text: $('p', s).textContent, img: $('img', s)?.getAttribute('src'), href: $('a.btn', s)?.href, go: $('a.btn', s)?.textContent, id: s.id }));
    const all = () => { const list = $$('#projects-grid > li > a').map(a => ({ title: $('h3', a).textContent, text: $('p', a)?.textContent.trim() || '', img: $('img', a)?.getAttribute('src'), href: a.href })), have = new Set(list.map(p => norm(p.title))); return [...list, ...featured.filter(p => !have.has(norm(p.title)))]; };
    const find = q => { const n = norm(q); if (!n) return; const list = [...featured, ...all()]; return list.find(p => norm(p.title) === n) || list.find(p => norm(p.title).startsWith(n)) || (n.length > 2 && list.find(p => norm(p.title).includes(n))) || undefined; };
    const nearest = (word, names) => { const w = norm(word); let best, d = Math.max(1, Math.floor(w.length / 3)) + 0.5; for (const n of names) { const a = Math.min(apart(w, norm(n)), ...(w.length > 3 ? n.split(/[ -]/).map(t => apart(w, norm(t)) + 0.4) : [])); if (a < d) { d = a; best = n; } } return best; };

    // --- Build the panes -------------------------------------------------------------------
    const first = stops[0], h1 = $('h1', first), intro = $(':scope > p', first), go = $('.go', first);
    const nameCanvas = el('canvas'); nameCanvas.setAttribute('aria-hidden', 'true');
    const log = el('div', { className: 'log', role: 'log', 'aria-label': 'Answers from the terminal' });
    const input = el('input', { type: 'text', placeholder: innerWidth < 680 ? 'Type here' : 'Type help, or press a word below', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go', 'aria-label': 'Type a command', autocapitalize: 'none' });
    const ghost = el('div', { className: 'ghost', 'aria-hidden': 'true' }), where = el('span', { textContent: '~ >' });
    const form = el('form', {}, el('label', {}, where, el('span', { className: 'field' }, ghost, input)), el('button', { className: 'btn', textContent: 'Run' }));
    const KEYS = [['Help', 'help'], ['Projects', 'projects'], ['Open a site', 'open'], ['Guess the site', 'guess'], ['About', 'about'], ['Skills', 'skills'], ['Open source', 'open-source'], ['Blog', 'blog'], ['Contact', 'contact'], ['List files', 'ls'], ['Ping Cleveland', 'ping cleveland'], ['Who am I?', 'whoami'], ['Colors', 'theme'], ['History', 'history'], ['Clear', 'clear']];
    const keys = el('div', { className: 'keys', role: 'group', 'aria-label': 'Commands you can press' }, KEYS.map(([t, c]) => el('button', { type: 'button', textContent: t, 'data-run': c })));
    const name = el('div', { className: 'name' }); name.append(nameCanvas, h1); intro.className = 'intro';
    const scroll = el('div', { className: 'scroll', tabIndex: 0, role: 'region', 'aria-label': 'Terminal' }, name, intro, go, log);
    const dock = el('div', { className: 'dock' }, form, keys), shell = el('div', { className: 'pane shell' }, scroll, dock);
    const viewTitle = el('h2', { textContent: featured[0].title }), viewLink = el('a', { target: '_blank', rel: 'noopener', textContent: 'Visit' }), viewHead = el('header', {}, viewTitle, viewLink), view = el('section', { className: 'pane view', 'aria-label': 'Picture' }, viewHead);
    const list = el('ol'), pause = el('button', { type: 'button', textContent: 'Pause' }), busy = el('section', { className: 'pane busy', 'aria-label': 'Running now', tabIndex: -1 }, el('header', {}, el('h2', { textContent: 'Running now' }), pause), list, el('p', { textContent: 'The sites are real. I made up the numbers.' }));
    first.classList.add('work'); first.append(shell, view, busy);
    const goes = $$('a', go); if (goes.length > 1) { go.append(goes[0]); goes[0].textContent = 'Drive down my street'; goes[0].classList.add('line'); goes[1].classList.remove('line'); }

    // --- Pictures: one pane holds the latest, small screens get it between the answers ------
    const beside = () => getComputedStyle(scroll).overflowY === 'auto';
    function show(p, how = 'sharp') {
        viewTitle.textContent = p.title; viewLink.hidden = !p.href; if (p.href) { viewLink.href = p.href; viewLink.setAttribute('aria-label', `Visit ${p.title}`); }
        $('.pic', view)?.remove(); $$('button', list).forEach(b => b.dataset.run === 'open ' + p.title ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
        if (p.img) { const pic = picture(p, how); view.append(pic); arm2(pic); }
    }
    const arm2 = pic => { if (!pic.ok && $('img', pic).complete) { /* it had no size before it joined the page */ const img = $('img', pic); img.dispatchEvent(new Event('load')); } };

    // --- The prompt ---------------------------------------------------------------------------
    const past = []; let turn = 0, here = '', typing = null, game = null;
    const p = (...t) => el('p', {}, t), chip = (t, c) => el('button', { type: 'button', className: 'cmd', textContent: t, 'data-run': c }), chips = (...c) => el('div', { className: 'chips' }, c);
    const linkTo = (t, href) => { const a = el('a', { className: 'cmd', href, textContent: t }); if (!href.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
    const names = items => el('div', { className: 'names' }, items), row = (t, c) => el('button', { type: 'button', textContent: t, 'data-run': c });
    const post = a => el('a', { href: a.getAttribute('href'), textContent: $('h3', a).textContent });
    const groups = () => $$('#skills dl > div').map(d => ({ name: $('dt', d).textContent, items: $$('dd span', d).map(s => s.textContent.trim()) }));
    const repos = () => $$('#opensource li:not(.wide)').map(li => ({ name: $('h3', li).textContent, lang: $('.repo span', li)?.textContent, href: $('.repo a', li)?.href }));

    const TONES = [['plasma', 'Plasma', 'orange, oxblood and lilac'], ['lake', 'Lake', 'blue water and a pink sky'], ['pickle', 'Pickle', 'green, brine and butter'], ['night', 'Night', 'dark, for late visitors']];
    const SW = { plasma: ['#ff6b2c', '#2a0710', '#d9caf1'], lake: ['#2050dc', '#b9dcf0', '#ffb9a3'], pickle: ['#a9c14b', '#17402c', '#f3dfa2'], night: ['#2a1a40', '#5a2f52', '#ff9d6b'] };
    function tone(t, keep) { if (t === 'plasma') delete root.dataset.tone; else root.dataset.tone = t; if (keep) try { localStorage.setItem('sk_terminal_tone', t); } catch { /* storage blocked */ } big?.draw(); redraw(); }

    const DIRS = { projects: () => all().map(x => row(x.title, 'open ' + x.title)), skills: () => groups().map(g => row(g.name, 'cat ' + g.name)), 'open-source': () => repos().map(r => el('a', { href: r.href, target: '_blank', rel: 'noopener', textContent: r.name })), blog: () => $$('#blog-posts a').map(post) };
    const dir = s => { const n = norm(s); return Object.keys(DIRS).find(d => norm(d) === n); };

    const CMDS = {
        help: ['See everything you can type', () => { const rows = HELP.map(c => el('tr', {}, el('th', { scope: 'row' }, el('span', { className: 'names' }, row(c, c.replace(/ [A-Z]+$/, '')))), el('td', {}, CMDS[c.split(' ')[0]][0]))); return [el('table', {}, el('tbody', {}, rows)), p('Press a word or type it. Tab finishes a word for you, and the up arrow brings back the last one.')]; }],
        projects: ['Everything I’ve built', () => { const a = all(); return [p('Press one to see it.'), names(a.map(x => row(x.title, 'open ' + x.title))), chips(linkTo('Go to the full list', '#projects'))]; }],
        open: ['Show one site, for example: open SK Music', arg => {
            if (!arg) return [p('Which one would you like to see?'), chips(featured.slice(0, 9).map(x => chip(x.title, 'open ' + x.title)), chip('Surprise me', 'open anything'))];
            if (/^(anything|random|surprise)$/i.test(arg)) { const f = featured.filter(x => x.img); return CMDS.open[1](f[Math.floor(Math.random() * f.length)].title); }
            const x = find(arg);
            if (!x) { const part = { about: 'about', contact: 'contact', skills: 'skills', blog: 'blog', projects: 'projects', opensource: 'open-source' }[norm(arg)]; if (part) return CMDS[part][1](); const g = nearest(arg, all().map(y => y.title)); return g ? [p(`I don’t have “${arg}”. Did you mean ${g}?`), chips(chip(`Open ${g}`, 'open ' + g), chip('See every project', 'projects'))] : [p(`I haven’t built anything called “${arg}”. Yet.`), chips(chip('See every project', 'projects'), chip('Ask me to build it', 'contact'))]; }
            show(x);
            const out = [el('h3', { textContent: x.title })]; if (x.img && !beside()) { const pic = picture(x); requestAnimationFrame(() => arm2(pic)); out.push(pic); }
            const i = featured.findIndex(f => norm(f.title) === norm(x.title)), next = featured[(i + 1) % featured.length];
            return [...out, p(x.text), chips(x.href ? linkTo(x.go || `Visit ${x.title}`, x.href) : null, chip(`Next: ${next.title}`, 'open ' + next.title))].filter(Boolean);
        }],
        guess: ['A game: name the site before it gets sharp', () => guess()],
        about: ['Who I am', () => [el('h3', { textContent: $('#about h2').textContent }), ...$$('#about div p').map(x => { const c = x.cloneNode(true); return c; }), chips(chip('What I work with', 'skills'), chip('Say hi', 'contact'))]],
        skills: ['What I work with', () => [...groups().map(g => p(el('b', { textContent: g.name + ': ' }), g.items.join(', ') + '.'))]],
        'open-source': ['Code you can read and use', () => [p('Press a name to read the code on GitHub.'), names(repos().map(r => el('a', { href: r.href, target: '_blank', rel: 'noopener', textContent: r.lang ? `${r.name} (${r.lang})` : r.name })))]],
        blog: ['The latest posts', () => [names($$('#blog-posts a').map(post)), chips(linkTo('Read the whole blog', '/blog/'))]],
        contact: ['Write, call or text me', () => [names($$('#contact .ways a').map(a => { const c = el('a', { href: a.getAttribute('href'), textContent: a.textContent.trim() }); if (a.target) { c.target = a.target; c.rel = 'noopener'; } return c; })), chips(linkTo('Write a message', '#contact')), p('You can also type say and a message, and I’ll put it in the form for you.')]],
        say: ['Start a message to me, for example: say nice site', arg => {
            if (!arg) return p('Say what? Try: say nice site');
            const box = $('#contact-form textarea'); box.value = box.value.trim() ? box.value.trim() + '\n' + arg : arg;
            return [p(`I put “${arg}” in the message box. Nothing is sent until you press “Send message”.`), chips(linkTo('Finish the message', '#contact'))];
        }],
        ls: ['List what’s here', arg => { const d = arg && !/^[~./]+$/.test(arg) ? dir(arg) : arg ? '' : here; if (d === undefined) return p(`There’s no folder called “${arg}”. Type ls to see what’s here.`); return names(d ? DIRS[d]() : [...Object.keys(DIRS).map(x => row(x + '/', 'cd ' + x)), row('about.txt', 'cat about.txt'), row('contact.txt', 'cat contact.txt')]); }],
        cd: ['Go into a folder, for example: cd projects', arg => { if (!arg || /^(~|\/|\.\.\/?)$/.test(arg)) { here = ''; prompt(); return p('You’re back at the start.'); } const d = dir(arg); if (!d) return [p(`There’s no folder called “${arg}”.`), chips(Object.keys(DIRS).map(x => chip('Go to ' + x, 'cd ' + x)))]; here = d; prompt(); return [p('You’re in the ' + d + ' folder. Here’s what’s inside.'), names(DIRS[d]()), chips(chip('Go back', 'cd ..'))]; }],
        cat: ['Read a file, for example: cat about.txt', arg => { const n = norm(arg || '').replace(/(txt|json|md)$/, ''); if (!n) return [p('Read which file?'), chips(chip('about.txt', 'cat about.txt'), chip('contact.txt', 'cat contact.txt'))]; if (CMDS[n] && ['about', 'contact', 'skills', 'blog'].includes(n)) return CMDS[n][1](); const g = groups().find(x => norm(x.name) === n); return g ? [el('h3', { textContent: g.name }), p(g.items.join(', ') + '.')] : CMDS.open[1](arg.replace(/\.txt$/, '')); }],
        top: ['See what’s running', () => { busy.scrollIntoView({ block: 'nearest' }); busy.focus({ preventScroll: true }); return p('That’s the “Running now” list. Press any row to see the site.'); }],
        ping: ['Check on Cleveland', arg => ping(arg || 'cleveland')],
        whoami: ['Who are you?', () => { const h = new Date().getHours(); return [p(`You’re a visitor${h < 5 ? ' who should probably be asleep' : h < 12 ? ' who gets going early' : h < 18 ? ' taking a good break' : ' with a nice evening ahead'}. You’ve run ${past.length} ${past.length === 1 ? 'command' : 'commands'}, and your window is ${Math.floor(innerWidth / 9.6)} letters wide.`), chips(chip('And who are you?', 'about'))]; }],
        theme: ['Change the colors', arg => { const t = arg && TONES.find(([k]) => k === norm(arg)); if (t) { tone(t[0], true); return p(`Colors set to ${t[1]}: ${t[2]}. I’ll remember that.`); } return [p(arg ? `I don’t have colors called “${arg}”. These are the ones I have.` : 'Pick your colors.'), chips(TONES.map(([k, n]) => { const b = chip('', 'theme ' + k); const s = el('span', { className: 'swatch' }, SW[k].map(c => { const i = el('i'); i.style.background = c; return i; })); s.setAttribute('aria-hidden', 'true'); b.append(s, n); return b; }))]; }],
        style: ['Pick a whole different website design', () => { $('#styles').showModal(); return p('Same website, different outfit.'); }],
        history: ['What you’ve typed so far', () => names([...new Set(past)].map(c => row(c, c)))],
        deploy: ['Pretend to put this site online', () => {
            const out = el('div'), say = ['Building the pages.', 'Checking every link.', 'Making the pictures smaller.', 'Sending it to Cloudflare.'];
            (async () => { for (const line of say) { if (!still) await wait(650); out.append(p(line)); } if (!still) await wait(500); out.append(p('Done. Nothing really happened, but it felt good.')); })();
            return out;
        }],
        news: ['What I’ve been coding lately, live from GitHub', () => {
            const out = el('div', {}, p('Asking GitHub.'));
            fetch('https://api.github.com/users/Shalom-Karr/repos?sort=pushed&per_page=8').then(x => x.ok ? x.json() : Promise.reject(new Error(x.status))).then(list => {
                const day = d => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
                out.replaceChildren(p('These changed most recently.'), ...list.map(x => p(el('a', { href: x.html_url, target: '_blank', rel: 'noopener', textContent: x.name }), ` on ${day(x.pushed_at)}${x.description ? '. ' + x.description : ''}`)));
            }).catch(() => out.replaceChildren(p('GitHub isn’t answering right now.'), chips(linkTo('See my GitHub page', 'https://github.com/Shalom-Karr'))));
            return out;
        }],
        honk: ['Honk', () => { honk(); return p('Beep beep.'); }],
        date: ['The date and time where you are', () => p(new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' }))],
        clear: ['Clear the screen', () => { log.replaceChildren(); game = null; scroll.scrollTop = 0; return null; }],
    };
    const HELP = ['projects', 'open NAME', 'guess', 'about', 'skills', 'open-source', 'blog', 'contact', 'say MESSAGE', 'ls', 'cd FOLDER', 'cat FILE', 'top', 'ping', 'whoami', 'theme', 'style', 'history', 'date', 'news', 'deploy', 'honk', 'clear'];
    const ALIAS = { './deploy.sh': 'deploy', activity: 'news', '?': 'help', man: 'help', dir: 'ls', cls: 'clear', colors: 'theme', colours: 'theme', color: 'theme', projects: 'projects', work: 'projects', hire: 'contact', email: 'contact', mail: 'contact', phone: 'contact', opensource: 'open-source', github: 'open-source', play: 'guess', game: 'guess', htop: 'top', ps: 'top', visit: 'open', show: 'open', more: 'cat', less: 'cat', time: 'date', styles: 'style', hello: 'hi', hey: 'hi', shalom: 'hi' };
    const REPLY = { hi: 'Hi! Good to see you. Type help, or press any word below.', pwd: () => '~' + (here ? '/' + here : ''), sudo: 'You don’t need permission here. Have a look around.', thanks: 'You’re welcome.', exit: 'You can close the tab, but I’d miss you.', echo: null };

    const prompt = () => { where.textContent = `~${here ? '/' + here : ''} >`; };
    const tooFar = () => { const b = shell.getBoundingClientRect(); return b.top < -8 || b.top > innerHeight * 0.4; };
    function reveal(entry) {
        const behavior = still ? 'auto' : 'smooth';
        if (beside()) { if (tooFar()) shell.scrollIntoView({ behavior }); scroll.scrollTo({ top: entry.offsetTop - 14, behavior }); }
        else scrollTo({ top: scrollY + entry.getBoundingClientRect().top - 14, behavior });
    }
    const answer = (from, line, out) => el('div', { className: 'entry' }, el('div', { className: 'ran' }, el('b', { textContent: from }), el('span', { textContent: line })), el('div', { className: 'out' }, out));
    function run(raw) {
        const line = raw.trim().replace(/\s+/g, ' ').slice(0, 200); input.value = ''; hint(); if (!line) return;
        if (game && /^[1-4]$/.test(line)) return game(Number(line) - 1);
        past.push(line); turn = past.length;
        const [w, ...rest] = line.split(' '), arg = rest.join(' '); let k = w.toLowerCase(), out; k = ALIAS[k] || k;
        const from = where.textContent;
        if (k === 'open' && norm(arg) === 'source') out = CMDS['open-source'][1]();
        else if (Object.hasOwn(CMDS, k)) out = CMDS[k][1](arg);
        else if (k === 'echo') out = p(arg || '…');
        else if (Object.hasOwn(REPLY, k)) out = p(typeof REPLY[k] === 'function' ? REPLY[k]() : REPLY[k]);
        else { const x = norm(line).length > 3 && find(line), g = nearest(w, Object.keys(CMDS)); out = x ? CMDS.open[1](x.title) : g ? [p(`I don’t know “${w}”. Did you mean ${g}?`), chips(chip(`Run ${[g, arg].join(' ').trim()}`, [g, arg].join(' ').trim()), chip('See all commands', 'help'))] : [p(`I don’t know “${line}”. These are good places to start.`), chips(chip('See all commands', 'help'), chip('Projects', 'projects'), chip('Guess the site', 'guess'))]; }
        if (out === null) return;
        const entry = answer(from, line, out);
        log.append(entry); requestAnimationFrame(() => reveal(entry));
        // shortcut: only the last 40 answers stay on the page, raise it if anyone scrolls further back
        while (log.children.length > 40) log.firstChild.remove();
    }
    async function press(cmd) { // a pressed word is typed into the prompt first, then runs
        endIntro(); if (typing) { typing = null; }
        const mine = typing = {}; if (!still) for (let i = 1; i <= cmd.length; i += Math.ceil(cmd.length / 14)) { input.value = cmd.slice(0, i); await wait(22); if (typing !== mine) return; }
        typing = null; run(cmd);
    }
    const words = () => { const v = input.value.toLowerCase(), t = all().map(x => x.title); return [...HELP.map(c => c.split(' ')[0]), 'help', 'ping cleveland', ...Object.keys(DIRS).flatMap(d => ['cd ' + d, 'ls ' + d]), 'cat about.txt', 'cat contact.txt', ...TONES.map(([k]) => 'theme ' + k), ...[...featured.map(f => f.title), ...t].map(x => 'open ' + x), ...(here ? t.map(x => 'cat ' + slug(x)) : [])].find(c => c.toLowerCase().startsWith(v) && c.length > v.length); };
    let rest = '';
    function hint() { rest = input.value.trim() ? (words() || '').slice(input.value.length) : ''; ghost.replaceChildren(el('span', { textContent: input.value }), rest); }
    input.addEventListener('input', hint);
    input.addEventListener('keydown', e => {
        if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); run('clear'); }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (rest && ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && input.selectionStart === input.value.length))) { e.preventDefault(); input.value += rest; hint(); }
        if (e.key === 'ArrowUp' && turn > 0) { e.preventDefault(); input.value = past[--turn]; hint(); }
        if (e.key === 'ArrowDown' && turn < past.length) { e.preventDefault(); input.value = past[++turn] || ''; hint(); }
        if (e.key === 'Escape') { input.value = ''; hint(); }
    });
    form.addEventListener('submit', e => { e.preventDefault(); endIntro(); typing = null; if (input.value.trim()) run(input.value); else input.focus(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-run]'); if (b) press(b.dataset.run); });
    addEventListener('keydown', e => { // typing anywhere near the prompt lands in the prompt; / brings you back to it from further down
        if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ' || $('dialog[open]') || document.activeElement?.closest('input,textarea,select')) return;
        if (e.key === '/') { e.preventDefault(); input.focus({ preventScroll: true }); if (tooFar()) shell.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
        else if (!tooFar() && [document.body, scroll].includes(document.activeElement)) input.focus({ preventScroll: true });
    });

    // --- Ping --------------------------------------------------------------------------------
    function ping(who) {
        const trip = el('div', { className: 'trip' }, 'You', el('span', {}, el('i')), who[0].toUpperCase() + who.slice(1)), out = el('div');
        trip.setAttribute('aria-hidden', 'true');
        const says = norm(who) === 'cleveland' ? ['Cleveland says hi.', 'The lake says hi too. It’s large.', 'Somebody is looking for parking.', 'Yes, still here. Go ahead and visit.'] : [`${who[0].toUpperCase() + who.slice(1)} is thinking about it.`, 'Still thinking.', 'No answer. Must be busy.', 'Cleveland answered instead, to be nice.'];
        const add = i => out.append(p(`Reply ${i + 1}: ${says[i]}`));
        (async () => { if (!still) trip.classList.add('go-on'); for (let i = 0; i < 4; i++) { if (!still) await wait(1400); add(i); } out.append(p('4 sent, 4 answered. That’s good service.')); const en = out.closest('.entry'); if (en && en === log.lastElementChild && beside()) scroll.scrollTo({ top: 1e6 }); })();
        return [trip, out];
    }

    // --- Guess the site ------------------------------------------------------------------------
    function guess() {
        const pool = shuffle(featured.filter(f => f.img)).slice(0, 5), LEVELS = [10, 18, 32, 64], box = el('div', { className: 'guess' }); let round = 0, score = 0;
        function deal() {
            const it = pool[round], options = shuffle([it, ...shuffle(featured.filter(f => f.img && f !== it)).slice(0, 3)]), say = el('p', { role: 'status' }); let level = 0, over = false, side;
            const img = el('img', { src: it.img, alt: 'A blurry picture of one of my sites' }), c = el('canvas'), pic = el('div', { className: 'pic' }, img, c); img.style.visibility = 'hidden';
            const paint = () => { if (img.naturalWidth) over ? pic.classList.add('on') : drawBlocks(c, img, LEVELS[level]); };
            const more = el('button', { type: 'button', className: 'btn', textContent: 'Make it sharper, for 1 point less' });
            const worth = () => { say.textContent = `Site ${round + 1} of 5. A right answer is worth ${4 - level} ${level === 3 ? 'point' : 'points'} now.`; more.hidden = level === 3; };
            const picks = options.map((o, i) => { const b = el('button', { type: 'button', className: 'cmd', textContent: `${i + 1}. ${o.title}` }); b.onclick = () => answer(i); return b; });
            function answer(i) {
                if (over) return; over = true; const right = options[i] === it, got = right ? 4 - level : 0; score += got;
                picks.forEach((b, k) => { b.disabled = true; if (options[k] === it) b.dataset.right = 'yes'; else if (k === i) b.dataset.right = 'no'; });
                img.style.visibility = ''; paint(); more.remove(); round++;
                say.textContent = right ? `Yes, it’s ${it.title}. ${got} ${got === 1 ? 'point' : 'points'}, ${score} so far.` : `It was ${it.title}. ${score} ${score === 1 ? 'point' : 'points'} so far.`;
                const end = round === pool.length, next = el('button', { type: 'button', className: 'btn', textContent: end ? 'See my score' : 'Next site' }), visit = it.href && linkTo(`Visit ${it.title}`, it.href);
                next.onclick = () => end ? finish() : deal(); side.append(next, visit || ''); if (!touch) next.focus({ preventScroll: true }); game = null;
            }
            more.onclick = () => { level++; paint(); worth(); if (level === 3 && !touch) picks[0].focus({ preventScroll: true }); };
            side = chips(picks, more); box.replaceChildren(say, pic, side); worth(); game = answer;
            img.complete ? requestAnimationFrame(paint) : img.addEventListener('load', paint); new ResizeObserver(paint).observe(pic);
        }
        function finish() {
            box.replaceChildren(el('h3', { textContent: `${score} out of 20` }), p(score > 16 ? 'You know my work better than I do.' : score > 10 ? 'Sharp eyes. The pictures weren’t.' : score > 4 ? 'Not bad for a pile of squares.' : 'The squares won this one.'), chips(chip('Play again', 'guess'), chip('See every project', 'projects'))); $('button', box)?.focus({ preventScroll: true });
        }
        deal(); return box;
    }

    // --- Running now ------------------------------------------------------------------------------
    const jobs = featured.map(f => ({ f, n: 8 + Math.random() * 80 })); let paused = still, seen = true;
    if (still) pause.remove();
    jobs.forEach(j => {
        j.bar = el('i'); j.num = el('span', { className: 'n' }); const b = el('span', { className: 'bar' }, j.bar); b.setAttribute('aria-hidden', 'true'); j.num.setAttribute('aria-hidden', 'true');
        j.li = el('li', {}, el('button', { type: 'button', 'data-run': 'open ' + j.f.title }, el('span', { className: 'nm', textContent: j.f.title }), b, j.num));
    });
    function tick(move) {
        for (const j of jobs) { if (move) j.n = Math.min(99, Math.max(3, j.n + (Math.random() - 0.5) * 34)); j.bar.style.transform = `scaleX(${j.n / 100})`; j.num.textContent = Math.round(j.n); }
        const was = new Map(jobs.map(j => [j, j.li.offsetTop])); jobs.sort((a, b) => b.n - a.n); list.append(...jobs.map(j => j.li));
        if (move) for (const j of jobs) { const d = was.get(j) - j.li.offsetTop; if (d) j.li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,.8,.3,1)' }); }
    }
    tick(false);
    setInterval(() => { if (!paused && seen && !document.hidden && !busy.matches(':hover') && !list.matches(':focus-within')) tick(true); }, 2600);
    pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? 'Carry on' : 'Pause'; });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(busy);

    // --- Featured sites: characters until you look at one --------------------------------------------
    const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); arm(e.target, 'chars'); } }), { rootMargin: '500px' });
    $$('.shot', stage).forEach(f => { f.classList.add('pic'); near.observe(f); });
    stops.slice(1).forEach(s => {
        const pic = $('.pic', s); if (!pic) return;
        if (!touch) { s.addEventListener('pointerenter', () => sharpen(pic, true)); s.addEventListener('pointerleave', () => { if (!s.matches(':focus-within')) sharpen(pic, false); }); }
        else pic.addEventListener('click', () => sharpen(pic, !pic.on));
        s.addEventListener('focusin', () => sharpen(pic, true)); s.addEventListener('focusout', () => { if (!s.matches(':hover')) sharpen(pic, false); });
    });
    if (touch) { const mid = new IntersectionObserver(es => es.forEach(e => sharpen($('.pic', e.target), e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); stops.slice(1).forEach(s => $('.pic', s) && mid.observe(s)); }
    const alive = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting))); alive.observe(stops.at(-1)); alive.observe(shell);

    // --- Portrait ---------------------------------------------------------------------------------------
    const face = $('.about > img'), frame = el('div', { className: 'pic' }); face.replaceWith(frame); frame.append(face); near.observe(frame);
    frame.addEventListener('pointerenter', () => sharpen(frame, true)); if (!touch) frame.addEventListener('pointerleave', () => sharpen(frame, false));
    if (touch || still) new IntersectionObserver(e => sharpen(frame, e[0].isIntersecting), { rootMargin: '-35% 0px -35% 0px' }).observe(frame);

    // --- Finder over every project -------------------------------------------------------------------------
    const grid = $('#projects-grid'), box = el('input', { type: 'text', placeholder: 'Type to find a project', 'aria-label': 'Find a project', autocomplete: 'off', spellcheck: false }), count = el('output'), none = el('p', { className: 'none', hidden: true, textContent: 'Nothing matches. Try fewer letters.' });
    const peek = el('div', {}), aside = el('div', { className: 'peek' }, peek), split = el('div', { className: 'split' }); aside.setAttribute('aria-hidden', 'true');
    grid.before(el('label', { className: 'find' }, el('span', { textContent: '>', ariaHidden: 'true' }), box, count), split); split.append(el('div', {}, grid, none), aside);
    let now = null, later;
    function look(a) {
        if (!a || a === now) return; now?.removeAttribute('data-now'); now = a; a.setAttribute('data-now', ''); clearTimeout(later);
        later = setTimeout(() => {
            if (!aside.offsetWidth) return;
            const it = { title: $('h3', a).textContent, img: $('img', a)?.getAttribute('src') }, say = el('div', { className: 'say' }, el('b', { textContent: it.title }), el('p', { textContent: $('p', a)?.textContent.trim() || '' }));
            if (!it.img) return peek.replaceChildren(say); const pic = picture(it); peek.replaceChildren(pic, say); arm2(pic);
        }, 90);
    }
    const lines = () => $$('li:not([hidden]) > a', grid);
    function sift() {
        const q = box.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
        for (const li of grid.children) { const t = li.textContent.toLowerCase(), hit = q.every(w => t.includes(w)); if (li.hidden === hit) li.hidden = !hit; n += hit; }
        count.textContent = `${n} of ${grid.children.length}`; none.hidden = n > 0; if (!now?.isConnected || now.parentNode.hidden) look(lines()[0]);
    }
    box.addEventListener('input', sift);
    box.addEventListener('keydown', e => {
        const l = lines(), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (d && l.length) { e.preventDefault(); look(l[(l.indexOf(now) + d + l.length) % l.length]); const r = now.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 60) now.scrollIntoView({ block: 'center' }); }
        if (e.key === 'Enter' && now && !now.parentNode.hidden) { e.preventDefault(); now.click(); }
    });
    for (const ev of ['pointerover', 'focusin']) grid.addEventListener(ev, e => look(e.target.closest('a')));
    new MutationObserver(sift).observe(grid, { childList: true }); // the list is refreshed from the database after load
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); const a = now; now = null; look(a || lines()[0]); } }, { rootMargin: '300px' }).observe(split);
    count.textContent = `${grid.children.length} of ${grid.children.length}`;

    // --- Status line -------------------------------------------------------------------------------------------
    const clock = el('span'), PARTS = [['Prompt', '#top'], ['Sites', '#stop-aba'], ['About', '#about'], ['Every project', '#projects'], ['Skills', '#skills'], ['Open source', '#opensource'], ['Blog', '#blog'], ['Contact', '#contact']];
    const tabs = el('nav', { 'aria-label': 'Parts of this page' }, PARTS.map(([t, h]) => el('a', { href: h, textContent: t }))), status = el('div', { className: 'status' }, tabs, el('p', {}, 'Press ', el('kbd', { textContent: '/' }), ' to type'), el('p', {}, clock));
    document.body.append(status);
    const time = () => { clock.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }; time(); setInterval(time, 15e3);
    const marks = [shell, stops[1], ...PARTS.slice(2).map(([, h]) => $(h))]; let cur = -1, waiting = false;
    function track() {
        waiting = false; let i = 0; marks.forEach((m, k) => { if (m.getBoundingClientRect().top < innerHeight * 0.45) i = k; });
        document.body.classList.toggle('at-prompt', shell.getBoundingClientRect().bottom > innerHeight * 0.55);
        if (i === cur) return; cur = i; [...tabs.children].forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        const a = tabs.children[i]; tabs.scrollTo({ left: a.offsetLeft - (tabs.clientWidth - a.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    }
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(track); } }, { passive: true }); track();

    // --- Start ---------------------------------------------------------------------------------------------------
    let big, saved; try { saved = localStorage.getItem('sk_terminal_tone'); } catch { /* storage blocked */ }
    if (TONES.some(([k]) => k === saved) && saved !== 'plasma') root.dataset.tone = saved;
    let endIntro = () => {};
    const full = intro.textContent;
    if (!still && scrollY < 200) { // the sentence keeps its place on the page while it is typed, so nothing jumps
        const said = el('span'), un = el('span', { className: 'un', textContent: full }), skip = el('button', { type: 'button', className: 'cmd skip-type', textContent: 'Skip the typing' }); intro.replaceChildren(said, un); let i = 0;
        const t = setInterval(() => { i += 2; said.textContent = full.slice(0, i); un.textContent = full.slice(i); if (i >= full.length) endIntro(); }, 26);
        const any = () => endIntro();
        endIntro = () => { clearInterval(t); intro.textContent = full; skip.remove(); removeEventListener('keydown', any); removeEventListener('pointerdown', any); big?.finish(); endIntro = () => {}; };
        addEventListener('keydown', any); addEventListener('pointerdown', any); shell.append(skip);
    }
    show(featured[0], 'chars'); view.addEventListener('pointerenter', () => sharpen($('.pic', view), true));
    await Promise.race([Promise.all(['1000', '800', '700'].map(w => document.fonts.load(`${w} 40px Recursive`, 'Shalom'))), wait(2500)]).catch(() => {});
    big = bigName(nameCanvas, ['Shalom', 'Karr'], all().map(x => x.title).join('')); big.again(); still || scrollY > 200 ? big.finish() : big.sweep(); redraw();
    if (innerWidth > 680) log.append(answer('~ >', 'ls', CMDS.ls[1]()));
    let width = innerWidth, height = innerHeight, tid;
    addEventListener('resize', () => { clearTimeout(tid); tid = setTimeout(() => { if (innerWidth !== width || Math.abs(innerHeight - height) > 160) { width = innerWidth; height = innerHeight; big.again(); redraw(); } track(); }, 160); });
    return {};
}
