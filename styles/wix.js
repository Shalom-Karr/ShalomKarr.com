// "Wix" style: puts a small website editor around the page. Every change stays in this browser (localStorage) and is
// re-applied from one plain object, so undo, redo and "Start over" are only swaps of that object.
const root = document.documentElement, KEY = 'sk_wix_v1';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width:1000px)');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const FORM = 'input,textarea,select,label,#contact-submit';

const COLOURS = { bubblegum: ['Bubblegum', '#ffb1d8', '#ff5b2e', '#97d3ff', '#0a2e23'], pool: ['Swimming pool', '#8be4f2', '#1c49e0', '#ffd84f', '#062a52'], picnic: ['Picnic', '#ffd34d', '#c71432', '#a9dd9b', '#430a19'], grape: ['Grape soda', '#c9b3ff', '#ffcf3d', '#ff9a7a', '#2b0f45'], garden: ['Garden', '#b5e08f', '#146b3a', '#ffb4c2', '#12301a'], night: ['Night light', '#3c35a8', '#ff9d66', '#74e0d0', '#151a3d'] };
const FONTS = { loud: ['Loud and wide', '800 1.05rem Unbounded'], soft: ['Soft and round', '400 1.45rem "Bagel Fat One"'], story: ['Storybook', '400 1.45rem Gloock'], groovy: ['Groovy', '400 1.4rem Shrikhand'], neat: ['Neat and tidy', '700 1.45rem "Familjen Grotesk"'] };
const GALLERY = { collage: ['Collage', 'Big pictures, then small ones'], grid: ['Grid', 'Three across, all the same size'], slides: ['Slides', 'One long row to swipe'], list: ['List', 'Small pictures, one under another'] };

const flower = (n, c, dip, r = 50) => { // scalloped edge as polygon points around 50,50
    const p = [];
    for (let i = 0; i < 180; i++) { const t = i / 180 * Math.PI * 2, d = r * (1 - dip + dip * Math.abs(Math.cos(t * n / 2))); p.push([c + d * Math.cos(t), c + d * Math.sin(t)]); }
    return p;
};
const pts = p => p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ');
const burst = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * Math.PI * 2, d = i % 2 ? 33 : 50; return [50 + d * Math.cos(t), 50 + d * Math.sin(t)]; });
const ART = {
    smile: ['Smile', `<polygon points="${pts(flower(10, 50, 0.13))}" fill="var(--c)"/><path d="M30 55q20 26 40 0" fill="none" stroke="var(--dk)" stroke-width="6" stroke-linecap="round"/><path d="M38 34v9M62 34v9" stroke="var(--dk)" stroke-width="7" stroke-linecap="round"/>`],
    burst: ['Star', `<polygon points="${pts(burst)}" fill="var(--b)"/>`],
    heart: ['Heart', '<path d="M50 90C8 60 2 40 8 24 16 4 42 6 50 28 58 6 84 4 92 24 98 40 92 60 50 90Z" fill="var(--b)"/>'],
    squiggle: ['Squiggle', '<path d="M6 60C14 20 28 20 34 50s18 30 24 0 20-30 36-6" fill="none" stroke="var(--b)" stroke-width="11" stroke-linecap="round"/>'],
    blob: ['Blob', '<path d="M54 4C84 0 100 26 95 50s-4 44-34 46S8 84 5 56 24 8 54 4Z" fill="var(--c)"/>'],
    sun: ['Half sun', '<path d="M4 74a46 46 0 0 1 92 0Z" fill="var(--b)"/><path d="M4 86h92" stroke="var(--c)" stroke-width="7" stroke-linecap="round"/>'],
    arrow: ['Arrow', '<path d="M8 26C40 8 78 28 78 78M56 62l22 22 16-26" fill="none" stroke="var(--dk)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'],
    coffee: ['Coffee', '<path d="M14 36h56v32a20 20 0 0 1-20 20H34a20 20 0 0 1-20-20Z" fill="var(--b)"/><path d="M70 44h8a11 11 0 0 1 0 24h-8" fill="none" stroke="var(--b)" stroke-width="7"/><path d="M32 26q-7-8 0-16M50 26q-7-8 0-16" fill="none" stroke="var(--dk)" stroke-width="5" stroke-linecap="round"/>'],
    checks: ['Checkers', `<rect width="100" height="100" fill="#fff"/>${Array.from({ length: 25 }, (_, i) => i % 2 ? '' : `<rect x="${i % 5 * 20}" y="${(i / 5 | 0) * 20}" width="20" height="20" fill="var(--dk)"/>`).join('')}`],
};
const art = k => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${ART[k][1]}</svg>`;
const PATHS = {
    screen: 'M3 5h18v11H3zM9 20h6M12 16v4', phone: 'M7 3h10v18H7zM11 18h2', undo: 'M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3', redo: 'm16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h3', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    plus: 'M12 5v14M5 12h14', paint: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z', letters: 'M4 19 9 5l5 14M6 14h6M17 11v8M14 13h6', gallery: 'M4 4h10v9H4zM17 4h3v9h-3zM4 16h4v4H4zM11 16h9v4h-9z', pick: 'm5 4 14 7-6 2-2 6z', help: 'M9 9a3 3 0 1 1 4 3q-1 .6-1 2M12 18v.1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
    fresh: 'M5 12a7 7 0 1 0 2-5M4 4l3 3-3 3', move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3', tools: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', pen: 'm4 20 1-5L16 4l4 4L9 19z', close: 'm6 6 12 12M18 6 6 18',
};
const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }; // html is always from this file, never from the visitor

// --- What the visitor changed ---
const fresh = () => ({ colours: 'bubblegum', fonts: 'loud', gallery: 'collage', at: { wide: {}, phone: {} }, words: {}, gone: [], added: [] });
const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
function clean(raw) { // saved data may be old or edited by hand: keep only what has the right shape
    const s = fresh(); if (!raw || typeof raw !== 'object') return s;
    if (Object.hasOwn(COLOURS, raw.colours)) s.colours = raw.colours;
    if (Object.hasOwn(FONTS, raw.fonts)) s.fonts = raw.fonts;
    if (Object.hasOwn(GALLERY, raw.gallery)) s.gallery = raw.gallery;
    for (const d of ['wide', 'phone']) for (const [k, p] of Object.entries(raw.at?.[d] ?? {})) s.at[d][k] = tidy(p ?? {});
    for (const [k, t] of Object.entries(raw.words ?? {})) if (typeof t === 'string') s.words[k] = t.slice(0, 200);
    if (Array.isArray(raw.gone)) s.gone = raw.gone.filter(k => typeof k === 'string');
    if (Array.isArray(raw.added)) s.added = raw.added.filter(a => a && /^add-\w+$/.test(a.id) && (a.kind === 'words' || Object.hasOwn(ART, a.kind))).map(a => ({ id: a.id, kind: a.kind, home: HOMES.includes(a.home) ? a.home : HOMES[0], top: num(a.top, 0, 100, 40), left: num(a.left, 0, 90, 40) }));
    return s;
}
const tidy = p => ({ x: num(p.x, -120, 120, 0), y: num(p.y, -900, 900, 0), r: num(p.r, -360, 360, 0), s: num(p.s, 0.25, 4, 1), w: p.w == null ? null : num(p.w, 4, 100, null), z: p.z == null ? null : num(p.z, 1, 25, null) });
// Projects come and go, so the places a sticker can live and the layouts are read from the page, never from a list
const SECTIONS = $$('main>section[id]:not(.street)').map(s => s.id);
$('.stop.first').id ||= 'stop-home';
const HOMES = [...$$('.stop[id]').map(s => s.id), ...SECTIONS];
const ROWS = ['bleed', 'over', 'pair', 'centre', 'two', 'flip', 'wide', 'tile', 'tall'], PAIRS = ['pair', 'two', 'tile', 'tall'];
function layouts(stops) {
    const list = stops.filter(s => !s.matches('.first,.end')), pic = s => s?.querySelector('.shot'); let row = 0;
    for (let i = 0; i < list.length; i++) {
        if (!pic(list[i])) { list[i].dataset.l = 'text'; continue; }
        while (PAIRS.includes(ROWS[row % ROWS.length]) && !pic(list[i + 1])) row++;
        const l = ROWS[row++ % ROWS.length];
        if (PAIRS.includes(l)) { list[i].dataset.l = l + '-a'; list[++i].dataset.l = l + '-b'; } else list[i].dataset.l = l;
    }
}

export function start({ stage, stops, toast }) {
    const main = $('main'), first = stops[0], grid = $('#projects-grid');
    const home = id => document.getElementById(id);
    layouts(stops);
    let state = fresh(), stored = false;
    try { const raw = localStorage.getItem(KEY); stored = !!raw; state = clean(JSON.parse(raw)); } catch { /* storage blocked or broken: begin with the original */ }

    // --- Page and extra hero pictures ---
    const sheet = make('div', 'wx-sheet');
    $('header.top').before(sheet); sheet.append($('header.top'), main, $('.foot-end'));
    root.style.setProperty('--flower', `polygon(${flower(12, 50, 0.12).map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`);
    first.append(
        make('figure', 'wx-pic p1', '<img src="/img/work/silver.webp" width="1400" height="875" alt="The Silverblue Connections website">'),
        make('figure', 'wx-pic p2', '<img src="/img/work/handy-700.webp" width="700" height="438" alt="The Y.S. Handymen website">'),
        make('figure', 'wx-pic p3', '<div class="scallop"><img src="/img/opt/portrait-800.webp" width="800" height="800" alt="Shalom Karr"></div>'),
        make('p', 'wx-note wx-hint', 'Go on, move me'));
    const h1 = $('h1', first), H1 = h1.textContent;
    const setWords = (el, t) => { // the name stands on two lines, one word on each
        if (el === h1) el.replaceChildren(...t.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s]; }));
        else el.textContent = t;
    };
    setWords(h1, H1);
    const turn = make('div', 'wx-turn', '<button type="button" class="btn" data-turn="-1">Back</button><button type="button" class="btn" data-turn="1">Next</button>');
    grid.before(turn);
    turn.addEventListener('click', e => { const d = e.target.closest('[data-turn]')?.dataset.turn; if (d) grid.scrollBy({ left: d * grid.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' }); });

    // --- Name every block ---
    const words0 = new Map();
    const name = (el, key, label) => {
        if (!el) return;
        el.dataset.b = key; el.dataset.kind = label;
        if ((/^H[12]$/.test(el.tagName) || el.tagName === 'P') && (el === h1 || !el.children.length)) { el.dataset.words = ''; if (!words0.has(key)) words0.set(key, el.textContent); }
    };
    const nameList = (sel, tag, label, id) => $$(sel).forEach(li => { const k = id(li); if (k) name(li, tag + k, label); });
    function scan() {
        for (const stop of stops) {
            $$(':scope>:is(h1,h2)', stop).forEach(e => name(e, stop.id + '/title', 'Heading'));
            $$(':scope>p:not(.wx-note):not(.wx-add)', stop).forEach(e => name(e, stop.id + '/text', 'Text'));
            $$(':scope>.shot', stop).forEach(e => name(e, stop.id + '/picture', 'Picture'));
            $$('.btn', stop).forEach((e, i) => name(e, `${stop.id}/button${i}`, 'Button'));
            $$(':scope>.wx-pic', stop).forEach((e, i) => name(e, `${stop.id}/extra${i}`, 'Picture'));
        }
        name($('.wx-note', first), 'note', 'Note');
        for (const id of SECTIONS) {
            const s = home(id);
            name($('h2', s), id + '/title', 'Heading');
            $$(':scope>p,:scope>div>p', s).filter(e => !e.matches('.wx-add')).forEach((e, i) => name(e, `${id}/text${i}`, 'Text'));
            name($(':scope>.btn', s), id + '/button', 'Button');
        }
        name($('.about>img'), 'about/picture', 'Picture'); name($('.ways'), 'contact/ways', 'Links'); name($('#contact-form'), 'contact/form', 'Contact form');
        nameList('.kit dl>div', 'skill:', 'Skills', d => $('dt', d)?.textContent); nameList('.open li', 'code:', 'Project', d => $('h3', d)?.textContent); nameList('#blog-posts li', 'post:', 'Blog post', d => $('a', d)?.getAttribute('href'));
        if (state.gallery === 'slides') $$('li', grid).forEach(li => { delete li.dataset.b; clearPos(li); li.classList.remove('wx-gone'); }); // a row that scrolls sideways can't also be dragged apart
        else nameList('#projects-grid li', 'card:', 'Project', d => $('a', d)?.getAttribute('href'));
    }
    const find = key => $$('[data-b]', main).find(e => e.dataset.b === key);

    // --- Put the state on the page ---
    let device = 'wide', selected = null, zoom = 1;
    const css = el => getComputedStyle(el), unit = () => parseFloat(css(main).width) / 100;
    const pos = key => state.at[device][key] ?? tidy({});
    const clearPos = el => { for (const p of ['--x', '--y', '--r', '--s', '--z', 'width', 'max-width']) el.style.removeProperty(p); };
    function setPos(el, p) {
        clearPos(el); if (!p) return;
        for (const k of ['x', 'y', 'r']) if (p[k]) el.style.setProperty('--' + k, p[k].toFixed(3));
        if (p.s !== 1) el.style.setProperty('--s', p.s.toFixed(3));
        if (p.z) el.style.setProperty('--z', p.z);
        if (p.w) { el.style.width = p.w.toFixed(2) + 'cqi'; el.style.maxWidth = 'none'; }
    }
    function apply() {
        Object.assign(root.dataset, { colours: state.colours, fonts: state.fonts, gallery: state.gallery });
        device = parseFloat(css(main).width) < 720 ? 'phone' : 'wide';
        const have = new Set(state.added.map(a => a.id));
        $$('.wx-add').forEach(e => { if (!have.has(e.dataset.b)) e.remove(); });
        for (const a of state.added) {
            if (find(a.id)) continue;
            const e = a.kind === 'words' ? make('p', 'wx-add words', 'Your words here') : make('figure', 'wx-add', art(a.kind).replace('aria-hidden="true"', `role="img" aria-label="${ART[a.kind][0]}"`));
            e.style.left = a.left + '%'; e.style.top = a.top + '%'; name(e, a.id, a.kind === 'words' ? 'Your words' : ART[a.kind][0]); home(a.home).append(e);
        }
        scan();
        for (const el of $$('[data-b]', main)) {
            const k = el.dataset.b;
            setPos(el, state.at[device][k]);
            el.classList.toggle('wx-gone', state.gone.includes(k));
            if ('words' in el.dataset) { const t = state.words[k] ?? words0.get(k); if (el.textContent !== t) setWords(el, t); }
        }
        if (selected) { const el = find(selected.dataset.b); select(el && !el.classList.contains('wx-gone') ? el : null); }
        buttons(); place();
    }

    // --- Undo, redo, keep ---
    let past = [JSON.stringify(state)], step = 0;
    const save = () => { try { if (past[step] === JSON.stringify(fresh())) localStorage.removeItem(KEY); else localStorage.setItem(KEY, past[step]); } catch { if (!save.told) { save.told = true; toast('This browser won’t keep your changes after you leave.'); } } };
    function commit() {
        const now = JSON.stringify(state); if (now === past[step]) return;
        past = [...past.slice(0, step + 1), now].slice(-100); step = past.length - 1; save(); apply();
    }
    const travel = d => { if (!past[step + d]) return; step += d; state = JSON.parse(past[step]); save(); apply(); };
    const patch = (el, change) => { const k = el.dataset.b; state.at[device][k] = tidy({ ...pos(k), ...change }); setPos(el, state.at[device][k]); place(); };

    // --- Editor parts ---
    const btn = (act, ic, label, cls = '') => `<button type="button" data-act="${act}" class="${cls}">${ic ? icon(ic) : ''}${label}</button>`;
    const bar = make('div', 'wx-ui wx-bar', `<b>You’re editing this website</b><div class="grp">${btn('desktop', 'screen', 'Desktop')}${btn('phone', 'phone', 'Phone')}</div><div class="grp">${btn('undo', 'undo', 'Undo')}${btn('redo', 'redo', 'Redo')}</div><div class="grp"><label>Zoom<select aria-label="Zoom">${[50, 75, 100, 125].map(z => `<option value="${z / 100}"${z === 100 ? ' selected' : ''}>${z}%</option>`).join('')}</select></label></div><div class="grp">${btn('over', 'fresh', 'Start over')}</div>${btn('preview', 'eye', 'Preview', 'main')}`);
    bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Website editor');
    const rail = make('nav', 'wx-ui wx-rail', btn('panel:add', 'plus', 'Add') + btn('panel:colours', 'paint', 'Colors') + btn('panel:fonts', 'letters', 'Fonts') + btn('panel:gallery', 'gallery', 'Gallery') + btn('pick', 'pick', 'Pick one') + btn('panel:help', 'help', 'Help') + btn('undo', 'undo', 'Undo', 'small') + btn('redo', 'redo', 'Redo', 'small') + btn('over', 'fresh', 'Start over', 'small') + '<p>Your changes stay in this browser. Nobody else sees them.</p>');
    rail.setAttribute('aria-label', 'Editing tools');
    const panel = make('section', 'wx-ui wx-panel'); panel.hidden = true;
    const dock = make('div', 'wx-ui wx-dock', btn('move', 'move', 'Move things') + btn('tools', 'tools', 'Tools') + btn('preview', 'eye', 'Preview'));
    const back = make('button', 'wx-ui wx-back', icon('pen') + 'Back to editing'); back.type = 'button'; back.dataset.act = 'edit';
    const sel = make('div', 'wx-sel', '<span class="wx-tag"></span>' + ['nw', 'ne', 'sw2', 'se', 'e', 'turn'].map(h => `<i class="${h}" data-h="${h}"></i>`).join('')); sel.hidden = true; sel.tabIndex = 0; sel.setAttribute('role', 'group');
    const tools = make('div', 'wx-ui wx-tools', btn('words', 'pen', 'Edit words') + btn('open', '', 'Open link') + btn('smaller', '', 'Smaller') + btn('bigger', '', 'Bigger') + btn('turn', '', 'Turn') + btn('front', '', 'To front') + btn('putback', '', 'Put back') + btn('remove', '', 'Remove')); tools.hidden = true; tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Change this block');
    const gv = make('div', 'wx-guide v'), gh = make('div', 'wx-guide h'); gv.hidden = gh.hidden = true;
    sheet.before(bar, rail, panel); sheet.after(sel, tools, gv, gh, dock, back);
    root.classList.add('wx', 'wx-edit');
    if (small.matches) $('.wx-note').textContent = 'Tap “Move things”, then move me';

    const PANELS = {
        add: ['Add something', 'It lands in the middle of what you’re looking at. Then drag it where you like.', () => `<div class="opts two"><button type="button" data-add="words">${icon('letters')}Your words</button>${Object.keys(ART).map(k => `<button type="button" data-add="${k}">${art(k)}${ART[k][0]}</button>`).join('')}</div>`],
        colours: ['Colors', 'Changes the whole website at once.', () => `<div class="opts">${Object.entries(COLOURS).map(([k, [n, ...c]]) => `<button type="button" data-set="colours:${k}" aria-pressed="${state.colours === k}"><span class="sw">${c.map(v => `<i style="background:${v}"></i>`).join('')}</span>${n}</button>`).join('')}</div>`],
        fonts: ['Fonts', 'Changes every heading on the page.', () => `<div class="opts">${Object.entries(FONTS).map(([k, [n, f]]) => `<button type="button" data-set="fonts:${k}" aria-pressed="${state.fonts === k}"><span style='font:${f}'>${n}</span></button>`).join('')}</div>`],
        gallery: ['Gallery', 'How the “Every project” pictures are laid out.', () => `<div class="opts">${Object.entries(GALLERY).map(([k, [n, d]]) => `<button type="button" data-set="gallery:${k}" aria-pressed="${state.gallery === k}"><span><b>${n}</b><br>${d}</span></button>`).join('')}</div>`],
        help: ['How it works', 'Links still open with a normal click. Your changes stay in this browser.', () => '<dl><dt>Move</dt><dd>Drag a block. On a phone, turn on “Move things”, tap a block, then drag it.</dd><dt>Edit</dt><dd>Double-click a heading and type.</dd><dt>Resize</dt><dd>Drag a corner. The side handle changes only the width.</dd><dt>Turn</dt><dd>Drag the blue dot above the block.</dd><dt>Keys</dt><dd>Press “Pick one”, then use the arrow keys to move it. Hold Shift for bigger steps. N and P go to the next and previous block. Plus and minus resize, comma and period change the width, R turns, Enter edits words, Delete removes, Escape lets go.</dd><dt>Snap</dt><dd>Pink lines show when things line up. Hold Alt to ignore them.</dd></dl>'],
    };
    let openPanel = null;
    function showPanel(k, from) {
        openPanel = k; panel.hidden = !k; if (small.matches) rail.classList.remove('open');
        if (k) {
            const [t, d, body] = PANELS[k];
            panel.innerHTML = `<header><h2>${t}</h2><button type="button" data-act="shut">${icon('close')}Close</button></header><p>${d}</p>${body()}`; panel.setAttribute('aria-label', t); panel.scrollTop = 0;
            if (small.matches) select(null);
            if (from) ($('[aria-pressed=true]', panel) ?? $('.opts button', panel) ?? $('[data-act=shut]', panel)).focus({ preventScroll: true });
            if (k === 'gallery') home('projects').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
        }
        buttons();
    }
    function buttons() {
        const press = (a, on) => $$(`[data-act="${a}"]`).forEach(b => b.setAttribute('aria-pressed', on));
        press('desktop', !root.classList.contains('wx-phone')); press('phone', root.classList.contains('wx-phone')); press('move', root.classList.contains('wx-touch')); press('tools', rail.classList.contains('open'));
        for (const k of Object.keys(PANELS)) $$(`[data-act="panel:${k}"]`).forEach(b => b.setAttribute('aria-expanded', openPanel === k));
        $$('[data-act=undo]').forEach(b => { b.disabled = !step; }); $$('[data-act=redo]').forEach(b => { b.disabled = step === past.length - 1; });
        $$('[data-act=over]').forEach(b => { b.disabled = past[step] === JSON.stringify(fresh()); });
        $$('[data-set]', panel).forEach(b => { const [g, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', state[g] === v); });
    }

    // --- Selection ---
    const linkOf = el => el.matches('a') ? el : el.matches('li,.wx-pic,figure') ? $('a', el) : null;
    function select(el, focus) {
        if (el === selected && el) { place(); if (focus) sel.focus({ preventScroll: true }); return; }
        const had = document.activeElement === sel;
        selected?.classList.remove('wx-on'); selected = el; el?.classList.add('wx-on');
        sel.hidden = tools.hidden = !el; if (!el) { if (had) $('[data-act=pick]', rail).focus({ preventScroll: true }); return; }
        const words = 'words' in el.dataset;
        $('.wx-tag', sel).textContent = el.dataset.kind;
        sel.setAttribute('aria-label', `${el.dataset.kind}${el.textContent.trim() ? ': ' + el.textContent.trim().slice(0, 60) : ''}. Arrow keys move it.`);
        $('[data-act=words]', tools).hidden = !words; $('[data-act=open]', tools).hidden = !linkOf(el); $('[data-act=remove]', tools).hidden = el.id === 'contact-form';
        if (small.matches) { rail.classList.remove('open'); showPanel(null); }
        place(); if (focus) sel.focus({ preventScroll: true });
    }
    // Middle, unturned size and angle of a block, in page pixels
    function box(el) {
        const r = el.getBoundingClientRect(), c = css(el), k = zoomNow() * (parseFloat(c.scale) || 1);
        return { cx: r.left + r.width / 2 + scrollX, cy: r.top + r.height / 2 + scrollY, w: parseFloat(c.width) * k, h: parseFloat(c.height) * k, a: parseFloat(c.rotate) || 0 };
    }
    const zoomNow = () => sheet.getBoundingClientRect().width / parseFloat(css(sheet).width);
    function place() {
        if (!selected || !root.classList.contains('wx-edit')) return;
        const b = box(selected), g = 5, w = b.w + g * 2, h = b.h + g * 2;
        sel.style.cssText = `width:${w}px;height:${h}px;transform:translate(${b.cx - w / 2}px,${b.cy - h / 2}px) rotate(${b.a}deg)`;
        sel.classList.toggle('low', h < 90 || w < 90);
        if (!small.matches && !tools.hidden) {
            const r = selected.getBoundingClientRect(), tw = tools.offsetWidth, under = r.bottom + 76 < innerHeight || r.top < 190;
            const y = under ? Math.min(r.bottom + 20, innerHeight - 66) : r.top - 104;
            tools.style.transform = `translate(${Math.min(innerWidth - tw - 24, Math.max(172, r.left + r.width / 2 - tw / 2))}px,${y + scrollY}px)`;
        }
    }

    // --- Words ---
    let editing = null;
    function edit(el) {
        if (!el || !('words' in el.dataset) || editing) return;
        const was = el.textContent, key = el.dataset.b; editing = el; tools.hidden = true; let done = false;
        if (el === h1) el.textContent = was;
        try { el.contentEditable = 'plaintext-only'; } catch { el.contentEditable = 'true'; }
        el.setAttribute('role', 'textbox'); el.setAttribute('aria-label', 'Edit words'); el.focus({ preventScroll: true }); getSelection().selectAllChildren(el);
        const off = new AbortController(), on = { signal: off.signal };
        const end = keep => {
            if (done) return; done = true; off.abort(); editing = null;
            const t = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 200);
            for (const a of ['contenteditable', 'role', 'aria-label']) el.removeAttribute(a);
            const text = keep && t ? t : was; setWords(el, text);
            if (text === words0.get(key)) delete state.words[key]; else state.words[key] = text;
            getSelection().removeAllRanges(); commit(); if (selected === el) { tools.hidden = false; place(); }
        };
        el.addEventListener('blur', () => end(true), on);
        el.addEventListener('input', place, on);
        el.addEventListener('drop', e => e.preventDefault(), on);
        el.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); }, on);
        el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing || e.key === 'Escape') { e.preventDefault(); end(e.key === 'Enter'); sel.focus({ preventScroll: true }); } }, on);
        place();
    }

    // --- Dragging ---
    const live = () => root.classList.contains('wx-edit'), touching = () => root.classList.contains('wx-touch');
    let drag = null, swallow = false;
    sel.addEventListener('mousedown', e => e.preventDefault()); // a handle must not make the browser scroll to the selection
    addEventListener('pointerdown', e => {
        swallow = false;
        if (!live() || e.button || drag || !(e.target instanceof Element)) return;
        const h = e.target.closest('[data-h]')?.dataset.h, el = h ? selected : e.target.closest('main [data-b]');
        if (!el || el === editing || (!h && e.target.closest(FORM))) return;
        if (!h && e.pointerType !== 'mouse' && !(touching() && el === selected)) return;
        const b = box(el), px = e.clientX + scrollX, py = e.clientY + scrollY;
        drag = { el, h, id: e.pointerId, b, px, py, cx: e.clientX, cy: e.clientY, p: pos(el.dataset.b), on: false, dist: Math.hypot(px - b.cx, py - b.cy) || 1, ang: Math.atan2(py - b.cy, px - b.cx), before: state.at[device][el.dataset.b], w: b.w / zoomNow() / unit() / pos(el.dataset.b).s };
        if (h) e.preventDefault();
    });
    function begin() {
        drag.on = true; root.classList.add('wx-dragging'); if (editing) editing.blur();
        select(drag.el); tools.hidden = true; getSelection()?.removeAllRanges(); showGhost.stop?.();
        try { (drag.h ? sel : drag.el).setPointerCapture(drag.id); } catch { /* the pointer is already gone */ }
        drag.lines = drag.h ? null : linesNear(drag.el);
        const tick = () => { // keep scrolling while a block is held at the top or bottom edge
            if (!drag?.on) return;
            const top = small.matches ? 0 : 60, foot = innerHeight - (small.matches ? 64 : 0), v = drag.cy < top + 46 ? -1 : drag.cy > foot - 46 ? 1 : 0;
            if (v && !drag.h) { scrollBy({ top: v * 11, behavior: 'instant' }); follow(); }
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
    function linesNear(el) {
        const x = [], y = [], m = main.getBoundingClientRect(), pad = m.width * 0.04, add = r => { x.push(r.left + scrollX, r.left + r.width / 2 + scrollX, r.right + scrollX); y.push(r.top + scrollY, r.top + r.height / 2 + scrollY, r.bottom + scrollY); };
        x.push(m.left + m.width / 2 + scrollX, m.left + pad + scrollX, m.right - pad + scrollX);
        for (const o of $$('[data-b]:not(.wx-gone)', main)) { if (o === el || el.contains(o)) continue; const r = o.getBoundingClientRect(); if (r.bottom > -300 && r.top < innerHeight + 300 && r.width) add(r); }
        return { x, y };
    }
    function snap(list, edges) { let best = null; for (const l of list) for (const v of edges) if (Math.abs(l - v) < 7 && (!best || Math.abs(l - v) < Math.abs(best.d))) best = { d: l - v, l }; return best; }
    const line = (g, hit, wide) => { g.hidden = !hit; if (!hit) return; const m = main.getBoundingClientRect(); g.style.cssText = wide ? `width:${m.width}px;transform:translate(${m.left + scrollX}px,${hit.l - 1}px)` : `height:${innerHeight}px;transform:translate(${hit.l - 1}px,${scrollY}px)`; };
    function follow() {
        const d = drag, x = d.cx + scrollX, y = d.cy + scrollY, k = zoomNow() * unit();
        if (!d.h) {
            let dx = x - d.px, dy = y - d.py;
            const t = d.b.a * Math.PI / 180, hw = (Math.abs(d.b.w * Math.cos(t)) + Math.abs(d.b.h * Math.sin(t))) / 2, hh = (Math.abs(d.b.w * Math.sin(t)) + Math.abs(d.b.h * Math.cos(t))) / 2, cx = d.b.cx + dx, cy = d.b.cy + dy;
            const sx = d.alt ? null : snap(d.lines.x, [cx - hw, cx, cx + hw]), sy = d.alt ? null : snap(d.lines.y, [cy - hh, cy, cy + hh]);
            patch(d.el, { x: d.p.x + (dx + (sx?.d ?? 0)) / k, y: d.p.y + (dy + (sy?.d ?? 0)) / k }); line(gv, sx, false); line(gh, sy, true);
        } else if (d.h === 'turn') {
            let r = d.p.r + (Math.atan2(y - d.b.cy, x - d.b.cx) - d.ang) * 180 / Math.PI; r = ((r + 180) % 360 + 360) % 360 - 180;
            const base = parseFloat(css(d.el).getPropertyValue('--r0')) || 0, whole = Math.round((r + base) / 45) * 45; if (!d.alt && Math.abs(r + base - whole) < 4) r = whole - base;
            patch(d.el, { r });
        } else if (d.h === 'e') {
            const t = d.b.a * Math.PI / 180; patch(d.el, { w: d.w + ((x - d.px) * Math.cos(t) + (y - d.py) * Math.sin(t)) / k / d.p.s });
        } else patch(d.el, { s: d.p.s * Math.hypot(x - d.b.cx, y - d.b.cy) / d.dist });
    }
    addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.cx = e.clientX; drag.cy = e.clientY; drag.alt = e.altKey;
        if (!drag.on) { if (Math.hypot(e.clientX + scrollX - drag.px, e.clientY + scrollY - drag.py) < 5) return; begin(); }
        follow();
    });
    const drop = cancel => {
        if (!drag) return; const d = drag; drag = null; if (!d.on) return;
        root.classList.remove('wx-dragging'); gv.hidden = gh.hidden = true; tools.hidden = false;
        if (cancel) { if (d.before) state.at[device][d.el.dataset.b] = d.before; else delete state.at[device][d.el.dataset.b]; apply(); } else { swallow = true; setTimeout(() => { swallow = false; }, 60); commit(); }
        place(); sel.focus({ preventScroll: true });
    };
    addEventListener('pointerup', e => { if (e.pointerId === drag?.id) drop(); });
    addEventListener('pointercancel', e => { if (e.pointerId === drag?.id) drop(true); });
    addEventListener('dragstart', e => { if (live() && e.target.closest?.('[data-b]')) e.preventDefault(); });
    addEventListener('scroll', () => { if (drag?.on && !drag.h) follow(); }, { passive: true });
    grid.addEventListener('scroll', place, { passive: true });

    // Runs before every other click handler, so the end of a drag never opens a link
    addEventListener('click', e => {
        if (swallow) { swallow = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (!live() || !(e.target instanceof Element) || !e.target.closest('.wx-sheet') || e.target.closest('[contenteditable]')) return;
        const el = e.target.closest('main [data-b]');
        if (el && touching() && !e.target.closest(FORM)) { e.preventDefault(); e.stopImmediatePropagation(); select(el); return; }
        if (e.target.closest('a,button,' + FORM)) return;
        select(el && (!small.matches || touching()) ? el : null, true);
    }, true);
    addEventListener('dblclick', e => { const el = e.target.closest?.('main [data-words]'); if (live() && el && (!small.matches || touching())) { select(el); edit(el); } });

    // --- Buttons and keys ---
    const blocks = () => $$('[data-b]:not(.wx-gone)', main).filter(e => e.offsetParent !== null || e.getClientRects().length);
    function hop(d) {
        const all = blocks(); let i = all.indexOf(selected);
        i = i < 0 ? Math.max(0, all.findIndex(e => e.getBoundingClientRect().top > 60)) : (i + d + all.length) % all.length;
        select(all[i]); const r = all[i].getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) all[i].scrollIntoView({ block: r.height > innerHeight - 200 ? 'start' : 'center', behavior: 'instant' }); place(); sel.focus({ preventScroll: true });
    }
    const front = () => Math.min(25, 1 + Math.max(...$$('[data-b]', main).map(e => Number(css(e).zIndex) || 0)));
    const resize = f => { patch(selected, { s: pos(selected.dataset.b).s * f }); commit(); };
    const spin = d => { patch(selected, { r: (pos(selected.dataset.b).r + d) % 360 }); commit(); };
    function putBack() {
        const k = selected.dataset.b; delete state.at[device][k]; delete state.words[k]; commit(); apply();
    }
    function remove() {
        const k = selected.dataset.b; if (selected.id === 'contact-form') return;
        const i = state.added.findIndex(a => a.id === k);
        if (i >= 0) { state.added.splice(i, 1); delete state.words[k]; delete state.at.wide[k]; delete state.at.phone[k]; } else state.gone.push(k);
        select(null); commit(); toast('Removed. Undo brings it back.');
    }
    function add(kind) {
        const mid = innerHeight * 0.45, id = 'add-' + Date.now().toString(36), at = HOMES.map(h => [h, home(h).getBoundingClientRect()]).filter(([, r]) => r.top <= mid && r.bottom > mid).sort((a, b) => a[1].width - b[1].width)[0] ?? [HOMES[0], first.getBoundingClientRect()];
        if (state.added.length >= 60) { toast('That’s 60 extras. Remove one to add another.'); return; }
        state.added.push({ id, kind, home: at[0], top: num((mid - at[1].top) / at[1].height * 100 - 4, 1, 92, 40), left: 38 + state.added.length % 4 * 5 });
        commit(); const el = find(id); select(el, true); if (kind === 'words') edit(el);
    }
    const acts = {
        desktop: () => view(false), phone: () => view(true), undo: () => travel(-1), redo: () => travel(1),
        over: () => { state = fresh(); select(null); commit(); toast('Everything is back to how I left it. Undo returns your version.'); },
        preview: () => { select(null); showPanel(null); rail.classList.remove('open'); keepSpot(() => { root.classList.remove('wx-edit'); apply(); }); back.focus({ preventScroll: true }); },
        edit: () => { keepSpot(() => { root.classList.add('wx-edit'); apply(); }); $(small.matches ? '.wx-dock [data-act=preview]' : '.wx-bar [data-act=preview]').focus({ preventScroll: true }); },
        move: () => { const on = root.classList.toggle('wx-touch'); if (!on) select(null); rail.classList.remove('open'); showPanel(null); if (on) toast('Tap a block, then drag it. Turn this off to open links.'); buttons(); },
        tools: () => { const on = !rail.classList.contains('open'); showPanel(null); select(null); rail.classList.toggle('open', on); buttons(); },
        shut: () => { const k = openPanel; showPanel(null); if (!small.matches) $(`[data-act="panel:${k}"]`, rail).focus(); },
        pick: () => { showPanel(null); if (small.matches) root.classList.add('wx-touch'); selected ? hop(1) : hop(0); buttons(); },
        words: () => edit(selected), open: () => linkOf(selected).click(), smaller: () => resize(1 / 1.12), bigger: () => resize(1.12), turn: () => spin(15),
        front: () => { patch(selected, { z: front() }); commit(); }, putback: putBack, remove,
    };
    // Keep the same part of the page in view when the page changes width
    function keepSpot(change) {
        const all = [...stops, ...SECTIONS.map(home)], top = all.findLast(s => s.getBoundingClientRect().top <= 140), r = top?.getBoundingClientRect(), part = r ? (140 - r.top) / r.height : 0, atTop = scrollY < 40;
        change(); if (atTop || !top) return;
        const n = top.getBoundingClientRect(); scrollBy({ top: n.top + n.height * part - 140, behavior: 'instant' }); place();
    }
    const view = phone => { select(null); keepSpot(() => { root.classList.toggle('wx-phone', phone); apply(); }); };
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-act],[data-set],[data-add]'); if (!b || b.disabled) return;
        const { act, set, add: kind } = b.dataset;
        if (set) { const [g, v] = set.split(':'); state[g] = v; if (g === 'gallery') select(null); commit(); } else if (kind) { if (small.matches) { showPanel(null); root.classList.add('wx-touch'); } add(kind); buttons(); } else if (act.startsWith('panel:')) { const k = act.slice(6); showPanel(openPanel === k ? null : k, b); } else acts[act]();
    });
    $('select', bar).addEventListener('change', e => { zoom = Number(e.target.value); select(null); keepSpot(() => { root.style.setProperty('--zm', zoom); apply(); }); });

    addEventListener('keydown', e => {
        if (!live() || editing || $('dialog[open]') || e.target.matches?.('input,textarea,select')) return;
        const mod = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
        if (mod && (key === 'z' || key === 'y')) { e.preventDefault(); travel(key === 'y' || e.shiftKey ? 1 : -1); return; }
        if (e.key === 'Escape') { if (drag?.on) drop(true); else if (openPanel) acts.shut(); else if (selected) select(null); return; }
        if (mod || e.altKey || !selected || document.activeElement !== sel) return;
        const s = (e.shiftKey ? 24 : 4) / unit() / zoomNow(), p = pos(selected.dataset.b), by = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
        const wide = d => { const w = p.w ?? box(selected).w / zoomNow() / unit() / p.s; patch(selected, { w: w + d }); commit(); };
        const run = by ? () => { patch(selected, { x: p.x + by[0], y: p.y + by[1] }); commit(); const r = selected.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) scrollBy({ top: by[1] ? Math.sign(by[1]) * (e.shiftKey ? 24 : 4) : 0, behavior: 'instant' }); }
            : { '+': () => resize(1.05), '=': () => resize(1.05), '-': () => resize(1 / 1.05), ',': () => wide(-1), '.': () => wide(1), r: () => spin(e.shiftKey ? -15 : 15), n: () => hop(1), p: () => hop(-1), enter: () => edit(selected), f: acts.front, delete: remove, backspace: remove }[key];
        if (run) { e.preventDefault(); run(); sel.hidden || editing || sel.focus({ preventScroll: true }); }
    });

    // --- Keep up with the page ---
    new MutationObserver(apply).observe(grid, { childList: true });
    new MutationObserver(apply).observe($('#blog-posts'), { childList: true });
    let wide = 0;
    new ResizeObserver(() => { const w = parseFloat(css(main).width); if (w !== wide) { wide = w; if ((w < 720 ? 'phone' : 'wide') !== device) apply(); } if (!drag) place(); }).observe(main);
    addEventListener('resize', () => { place(); buttons(); });
    document.fonts?.addEventListener('loadingdone', place);
    addEventListener('storage', e => { if (e.key === KEY && !drag && !editing) { try { state = clean(JSON.parse(e.newValue)); } catch { return; } past = [JSON.stringify(state)]; step = 0; apply(); } });
    past = [JSON.stringify(state)];
    apply();

    // --- Hello: the picture is put in its place while you watch, once ---
    function showGhost() {
        const el = $('.p3', first), d = 0.075 * main.getBoundingClientRect().width, g = make('div', 'wx-ghost', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 3 16 8-7 2-3 7z" fill="#e6007e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Shalom</span>');
        sheet.after(g);
        const r = el.getBoundingClientRect(), x = r.left + r.width * 0.6 + scrollX, y = r.top + r.height * 0.6 + scrollY, time = { duration: 3400, delay: 500, fill: 'backwards' }, ease = 'cubic-bezier(.45,0,.15,1)', k = zoomNow();
        const a = el.animate([{ translate: `${d / k}px ${d * 0.45 / k}px`, offset: 0 }, { translate: `${d / k}px ${d * 0.45 / k}px`, offset: 0.26, easing: ease }, { translate: '0 0', offset: 0.64 }, { translate: '0 0' }], time);
        const at = (dx, dy) => `translate(${x + dx}px,${y + dy}px)`;
        g.animate([{ transform: at(d + 190, 150), opacity: 0 }, { transform: at(d + 150, 120), opacity: 1, offset: 0.06, easing: 'ease-out' }, { transform: at(d, d * 0.45), opacity: 1, offset: 0.24 }, { transform: at(d, d * 0.45), opacity: 1, offset: 0.26, easing: ease }, { transform: at(0, 0), opacity: 1, offset: 0.64 }, { transform: at(0, 0), opacity: 1, offset: 0.76 }, { transform: at(60, 120), opacity: 0 }], time);
        const shown = setTimeout(() => { if (!live() || drag) return; line(gv, { l: r.left + r.width / 2 + scrollX }, false); line(gh, { l: r.bottom + scrollY }, true); }, 2700), hid = setTimeout(() => { if (!drag) gv.hidden = gh.hidden = true; }, 3500);
        const stop = () => { a.cancel(); g.remove(); clearTimeout(shown); clearTimeout(hid); if (!drag) gv.hidden = gh.hidden = true; showGhost.stop = null; ['pointerdown', 'wheel', 'keydown', 'resize'].forEach(n => removeEventListener(n, stop)); };
        showGhost.stop = stop; a.onfinish = stop; ['pointerdown', 'wheel', 'keydown', 'resize'].forEach(n => addEventListener(n, stop, { passive: true }));
    }
    if (!still && !stored && !small.matches && scrollY < 40 && !location.hash) showGhost();
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return {};
}
