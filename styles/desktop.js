// "Pick a computer": four computers on a desk, one window engine underneath. Drawings are in desktop/art.js, programs in desktop/apps.js.
import { art, line, wallpaper, desk, PCS } from './desktop/art.js';
import { apps, projects, thumb, esc } from './desktop/apps.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width:700px), (max-height:460px)');
const wait = ms => new Promise(ok => setTimeout(ok, still ? 0 : ms));
const keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked: the choice lasts for this visit */ } } };

const HOME = ['files', 'about', 'skills', 'code', 'blog', 'contact', 'photos', 'term', 'mines'];
const DOCK = ['files', 'web', 'photos', 'contact', 'about', 'skills', 'code', 'blog', 'term', 'mines'];
const THEMES = { night: 'Tokyo night', mocha: 'Catppuccin', grove: 'Gruvbox', forest: 'Everforest', latte: 'Daylight' };
const FIND = { windows: ['Start', 'Search for programs and projects'], omarchy: ['Apps', 'Open'], linux: ['Activities', 'Type to search'], mac: ['Search', 'Search everything'] };

const KEYS = {
    omarchy: [['Ctrl + Space', 'Open the launcher (Super + Space on a real one)'], ['Alt + arrows', 'Go to the window on that side'], ['Alt + Shift + arrows', 'Swap places with that window'], ['Alt + 1 to 5', 'Go to a workspace'], ['Alt + Shift + 1 to 5', 'Send this window to a workspace'], ['Alt + Enter', 'Open the terminal'], ['Alt + F', 'Fill the screen, and back'], ['Alt + T', 'Let this window float, and back'], ['Alt + J', 'Turn the split the other way'], ['Alt + W', 'Close this window'], ['Escape', 'Close the menu or window on top']],
    other: [['Ctrl + K', 'Search programs and projects'], ['Alt + `', 'Go to the next window'], ['Alt + arrows', 'Move the window'], ['Alt + Shift + arrows', 'Make the window bigger or smaller'], ['Alt + Enter', 'Fill the screen, and back'], ['Alt + M', 'Put the window away'], ['Alt + W', 'Close the window'], ['Escape', 'Close the menu or window on top']],
};
apps.keys = {
    name: 'Keyboard shortcuts', w: 560, h: 560, art: () => line('key'),
    start(w, pc) { w.body.innerHTML = `<div class="doc d-keys">${pc.os === 'omarchy' ? '<p>Alt stands in for Super here, because your own computer keeps that key for itself.</p>' : ''}<dl>${KEYS[pc.os === 'omarchy' ? 'omarchy' : 'other'].map(([k, t]) => `<div><dt>${k.split(' + ').map(x => `<kbd>${x}</kbd>`).join(' + ')}</dt><dd>${t}</dd></div>`).join('')}</dl></div>`; },
};

export function start({ honk }) {
    const html = document.documentElement, rest = [$('.skip'), $('header.top'), $('main'), $('footer')];
    const root = document.createElement('div'); root.id = 'pc';
    root.innerHTML = `<button type="button" class="pskip" data-do="page">Just show me the page</button><div class="desk" role="region" aria-labelledby="d-h">${desk()}</div><div class="os" hidden></div>`;
    document.body.prepend(root);
    const table = $('.desk', root), box = $('.os', root);
    const back = document.createElement('button'); back.type = 'button'; back.className = 'pc-back'; back.innerHTML = `${line('swap')}Back to the computers`; $('header.top').append(back);
    const paper = document.createElement('div'); paper.className = 'page-wall'; paper.innerHTML = wallpaper('windows'); document.body.prepend(paper);

    let wins = [], stack = [], area, ws = 1, pop = null, over = false, theme = THEMES[keep.get('sk_pc_theme')] ? keep.get('sk_pc_theme') : 'night';
    const pc = { os: null, get phone() { return small.matches; }, open, close, boot, honk };
    const tiling = () => pc.os === 'omarchy' && !pc.phone;
    const shown = w => !w.min && (!tiling() || w.ws === ws);
    const top = () => stack.filter(shown).at(-1);

    // --- Windows ------------------------------------------------------------------
    function room() { return { w: area.clientWidth, h: area.clientHeight }; }
    function put(w, b) { w.now = b; Object.assign(w.el.style, { width: Math.round(b.w) + 'px', height: Math.round(b.h) + 'px', translate: `${Math.round(b.x)}px ${Math.round(b.y)}px`, scale: '' }); }
    function layout() {
        if (!area) return;
        box.classList.toggle('empty', !wins.some(shown));
        for (const w of wins) { w.el.classList.toggle('min', !!w.min); w.el.classList.toggle('away', !w.min && !shown(w)); w.el.classList.toggle('max', !!w.mode && !tiling()); w.el.classList.toggle('float', !!w.float); w.el.classList.toggle('full', !!w.full); }
        if (pc.phone) { wins.forEach(w => { w.el.style.cssText = `z-index:${w.el.style.zIndex}`; }); return bars(); }
        const a = room();
        if (tiling()) tile(a);
        for (const w of wins) {
            if (tiling() && !w.float) continue;
            const m = { max: { x: 0, y: 0, w: a.w, h: a.h }, left: { x: 0, y: 0, w: a.w / 2, h: a.h }, right: { x: a.w / 2, y: 0, w: a.w / 2, h: a.h } }[tiling() ? '' : w.mode];
            const b = w.box; b.w = Math.min(b.w, a.w); b.h = Math.min(b.h, a.h); b.x = Math.min(Math.max(b.x, 120 - b.w), a.w - 120); b.y = Math.min(Math.max(b.y, 0), a.h - 48);
            put(w, m || b);
        }
        if (over) spread();
        bars();
    }
    // Each new window halves the space that is left, along its longer side
    function tile(a) {
        const g = 10;
        for (let n = 1; n <= 5; n++) {
            const l = wins.filter(w => w.ws === n && !w.float), all = { x: g, y: g, w: a.w - 2 * g, h: a.h - 2 * g };
            let r = { ...all };
            l.forEach((w, i) => {
                w.split = null; let b = r;
                if (i < l.length - 1) {
                    const side = w.turn ? r.w < r.h : r.w >= r.h, k = w.part || .5; w.split = { side, r };
                    if (side) { const m = (r.w - g) * k; b = { ...r, w: m }; r = { ...r, x: r.x + m + g, w: r.w - m - g }; } else { const m = (r.h - g) * k; b = { ...r, h: m }; r = { ...r, y: r.y + m + g, h: r.h - m - g }; }
                }
                put(w, w.full ? { x: 0, y: 0, w: a.w, h: a.h } : b);
            });
        }
    }
    function raise(w) {
        stack = [...stack.filter(x => x !== w), w];
        stack.forEach((x, i) => { x.el.style.zIndex = i + 1 + (x.float ? 100 : 0) + (x.full && x === w ? 200 : 0); x.el.classList.toggle('on', x === w); });
        bars();
    }
    function focus(w) {
        if (tiling() && w.ws !== ws) ws = w.ws;
        const was = w.min; w.min = false; raise(w); if (was || tiling() || pc.phone) layout();
        if (!w.el.contains(document.activeElement)) (w.first || w.el).focus({ preventScroll: true });
    }
    function next() { const w = top(); if (w) focus(w); else { bars(); ($(pc.phone ? '.pnav button' : '[data-do=find]', box) || box).focus({ preventScroll: true }); } }
    function open(id, arg) {
        shut(); const app = apps[id]; let w = wins.find(x => x.app === id);
        if (w) { app.arg?.(w, pc, arg); return focus(w); }
        const a = room(), n = wins.length;
        if (tiling()) { const busy = k => wins.filter(x => x.ws === k && !x.float).length; if (busy(ws) > 3) ws = [1, 2, 3, 4, 5].find(k => !busy(k)) || ws; }
        const grow = id === 'mines' ? 1 : Math.min(1.3, Math.max(1, a.w / 1400)), ww = Math.min(app.w * grow, a.w - 24), hh = Math.min(app.h * grow, a.h - 24), step = n % 6 * 32;
        w = { app: id, ws, el: document.createElement('section'), box: { w: ww, h: hh, x: Math.max(8, Math.min(Math.max((a.w - ww) / 2 - 40, pc.os === 'windows' ? 232 : 0) + step, a.w - ww - 8)), y: Math.max(8, Math.min((a.h - hh) / 2 - 30 + step, a.h - hh - 8)) } };
        const ctl = (what, name, ic) => `<button type="button" data-w="${what}" class="c-${what}" aria-label="${name} ${app.name}" title="${name}">${pc.os === 'omarchy' ? name.split(' ')[0].toLowerCase() : line(ic)}</button>`;
        const btns = `<div class="ctl">${pc.os === 'omarchy' ? ctl('float', 'Float', '') + ctl('full', 'Fill the screen with', '') + ctl('close', 'Close', '') : pc.os === 'mac' ? ctl('close', 'Close', 'close') + ctl('min', 'Minimize', 'min') + ctl('max', 'Zoom', 'max') : ctl('min', 'Minimize', 'min') + ctl('max', 'Maximize', 'max') + ctl('close', 'Close', 'close')}</div>`;
        const grip = `<span class="wi">${app.art()}</span><button type="button" class="grip" title="Drag to move. Arrow keys move it, Shift and arrow keys resize it.">${app.name}</button>`;
        Object.assign(w.el, { className: 'w a-' + id, tabIndex: -1 }); w.el.setAttribute('role', 'dialog'); w.el.setAttribute('aria-label', app.name);
        w.el.innerHTML = `<header class="bar">${pc.os === 'mac' ? btns + grip : grip + btns}</header><div class="body"></div>${['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'].map(e => `<i class="rz" data-e="${e}"></i>`).join('')}`;
        w.body = $('.body', w.el); w.el.win = w; area.append(w.el);
        const i = wins.indexOf(top()); tiling() && i >= 0 ? wins.splice(i + 1, 0, w) : wins.push(w);
        stack.push(w); app.start(w, pc, arg); layout(); w.el.classList.add('new'); focus(w);
        setTimeout(() => w.el.classList.remove('new'), 260);
    }
    function close(w) {
        wins = wins.filter(x => x !== w); stack = stack.filter(x => x !== w); const had = w.el.contains(document.activeElement);
        apps[w.app].end?.(w); w.el.classList.add('gone'); w.el.inert = true; setTimeout(() => w.el.remove(), still ? 0 : 170);
        layout(); if (had || document.activeElement === document.body) next();
    }
    function away(w) { // shrink towards its button on the bar
        const t = $(`[data-task="${w.app}"]`, box)?.getBoundingClientRect(), r = w.el.getBoundingClientRect();
        if (t) { w.el.style.setProperty('--mx', t.left + t.width / 2 - r.left - r.width / 2 + 'px'); w.el.style.setProperty('--my', t.top + t.height / 2 - r.top - r.height / 2 + 'px'); }
        w.min = true; layout(); next();
    }
    function act(w, what) {
        if (what === 'close') return close(w);
        if (what === 'min') return away(w);
        if (what === 'max') w.mode = w.mode ? '' : 'max';
        if (what === 'full') w.full = !w.full;
        if (what === 'float') { w.float = !w.float; w.full = false; }
        layout(); focus(w);
    }
    function nudge(w, key, size) {
        const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
        if (tiling() && !w.float) { const o = beside(w, x, y); if (o) { swap(w, o); } return; }
        if (w.mode) { w.box = { ...w.now }; w.mode = ''; }
        if (size) { w.box.w = Math.max(320, w.box.w + x * 32); w.box.h = Math.max(240, w.box.h + y * 32); } else { w.box.x += x * 32; w.box.y += y * 32; }
        layout();
    }
    function swap(a, b) { const i = wins.indexOf(a), j = wins.indexOf(b);[wins[i], wins[j]] = [b, a];[a.part, b.part] = [b.part, a.part];[a.turn, b.turn] = [b.turn, a.turn]; layout(); }
    function beside(w, x, y) {
        const c = v => [v.now.x + v.now.w / 2, v.now.y + v.now.h / 2], [cx, cy] = c(w);
        return wins.filter(v => v !== w && shown(v)).map(v => { const [a, b] = c(v), along = (a - cx) * x + (b - cy) * y, off = Math.abs((a - cx) * y) + Math.abs((b - cy) * x); return [v, along, along + off * 2]; }).filter(k => k[1] > 20).sort((p, q) => p[2] - q[2])[0]?.[0];
    }

    // --- Dragging and resizing -------------------------------------------------------
    box.addEventListener('pointerdown', e => {
        const el = e.target.closest('.w'), w = el?.win;
        if (pop && !e.target.closest('.launch,.menu,[data-do],[data-menu]')) shut();
        if (!w || !w.el.isConnected) return;
        if (top() !== w) { raise(w); }
        if (pc.phone || e.button) return;
        const edge = e.target.closest('.rz')?.dataset.e, bar = e.target.closest('.bar') && !e.target.closest('.ctl');
        if (!edge && !bar) return;
        const x0 = e.clientX, y0 = e.clientY, a = room(), at = area.getBoundingClientRect(), tiled = tiling() && !w.float; let b = { ...w.now }, moved = false, snap = '', ghost;
        const cut = tiled && edge && (() => { const l = wins.filter(v => v.ws === ws && !v.float), i = l.indexOf(w), side = /[ew]/.test(edge); return /[es]/.test(edge) ? (w.split?.side === side ? w : null) : l.slice(0, i).reverse().find(v => v.split?.side === side); })();
        const move = ev => {
            const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) < 5) return;
            if (!moved) { moved = true; root.classList.add('dragging'); w.el.classList.add('held'); el.setPointerCapture?.(e.pointerId); if (bar && w.mode && !tiled) { const f = (x0 - at.left - b.x) / b.w; w.mode = ''; b = { ...w.box, x: x0 - at.left - w.box.w * f, y: b.y }; } }
            if (tiled) {
                if (cut) { const { side, r } = cut.split; cut.part = Math.min(.8, Math.max(.2, side ? (ev.clientX - at.left - r.x) / r.w : (ev.clientY - at.top - r.y) / r.h)); layout(); }
                else if (bar) w.el.style.translate = `${b.x + dx}px ${b.y + dy}px`;
                return;
            }
            if (bar) {
                w.box = { ...w.box, x: b.x + dx, y: Math.max(0, b.y + dy) };
                const px = ev.clientX - at.left, py = ev.clientY - at.top, s = pc.os === 'mac' || pc.os === 'omarchy' ? '' : py < 6 ? 'max' : px < 14 ? 'left' : px > a.w - 14 ? 'right' : '';
                if (s !== snap) { snap = s; ghost?.remove(); if (s) { ghost = document.createElement('i'); ghost.className = 'ghost g-' + s; area.append(ghost); } }
            } else {
                const n = { ...b };
                if (edge.includes('e')) n.w = Math.max(320, b.w + dx); if (edge.includes('s')) n.h = Math.max(220, b.h + dy);
                if (edge.includes('w')) { n.w = Math.max(320, b.w - dx); n.x = b.x + b.w - n.w; } if (edge.includes('n')) { n.h = Math.max(220, Math.min(b.h - dy, b.y + b.h)); n.y = b.y + b.h - n.h; }
                w.mode = ''; w.box = n;
            }
            layout();
        };
        const up = ev => {
            removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); root.classList.remove('dragging'); w.el.classList.remove('held'); ghost?.remove();
            if (!moved) return;
            if (snap) w.mode = snap;
            if (tiled && bar) { const x = ev.clientX - at.left, y = ev.clientY - at.top, o = wins.find(v => v !== w && shown(v) && !v.float && x > v.now.x && x < v.now.x + v.now.w && y > v.now.y && y < v.now.y + v.now.h); if (o) return swap(w, o); }
            layout();
        };
        addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    box.addEventListener('focusin', e => { const w = e.target.closest('.w')?.win; if (w && top() !== w && wins.includes(w)) raise(w); });
    box.addEventListener('dblclick', e => { if (e.target.closest('.bar') && !e.target.closest('.ctl') && !pc.phone) act(e.target.closest('.w').win, tiling() ? 'full' : 'max'); });

    // --- The bars, and what sets each system apart --------------------------------------
    const sw = `<button type="button" class="sw" data-do="switch">${line('swap')}<span>Switch computer</span></button>`;
    const task = id => `<button type="button" data-task="${id}" class="task" aria-label="${apps[id].name}" title="${apps[id].name}"><span class="ico i-${id}">${art(id)}</span><em>${apps[id].name}</em></button>`;
    const homes = () => `<ul class="home">${HOME.map(id => `<li class="h-${id}"><button type="button" data-app="${id}"><span class="ico i-${id}">${art(id)}</span><span class="nm">${apps[id].name}</span></button></li>`).join('')}<li class="h-page"><button type="button" data-do="page"><span class="ico i-page">${line('page')}</span><span class="nm">The plain page</span></button></li></ul>`;
    const shells = {
        windows: () => `<footer class="taskbar"><div class="tmid"><button type="button" class="startb" data-do="find" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V10l9-7 9 7v11z" fill="#0b63c5"/><path d="M8 21v-7h8v7z" fill="#ffd45e"/><path d="M12 14v7M8 17.500h8" stroke="#0b63c5" stroke-width="1.500"/></svg>Start</button>${DOCK.map(task).join('')}</div><div class="tray">${sw}<time data-clock></time></div></footer>`,
        omarchy: () => `<header class="obar"><div><button type="button" class="obtn" data-do="find" aria-expanded="false">Apps</button><nav aria-label="Workspaces">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-ws="${n}" aria-label="Workspace ${n}">${n}</button>`).join('')}</nav></div><time data-clock></time><div><button type="button" class="obtn hide-s" data-app="keys">Keys</button><button type="button" class="obtn" data-menu="theme" aria-haspopup="menu">Theme</button>${sw}</div></header><p class="ohint">Nothing open here. Press <kbd>Ctrl</kbd> + <kbd>Space</kbd>, or use Apps in the corner.</p>`,
        linux: () => `<header class="gbar"><button type="button" data-do="find" aria-expanded="false">Activities</button><time data-clock></time><div>${sw}<button type="button" data-menu="system" aria-haspopup="menu">Menu</button></div></header><nav class="gdock" aria-label="Dock">${DOCK.map(task).join('')}</nav>`,
        mac: () => `<header class="mbar2"><div><button type="button" class="bold" data-menu="this" aria-haspopup="menu">Shalom Karr</button><b class="front"></b><button type="button" data-menu="go" aria-haspopup="menu">Go</button><button type="button" data-menu="window" aria-haspopup="menu">Window</button></div><div><button type="button" data-do="find" aria-expanded="false">${line('search')}<span>Search</span></button>${sw}<time data-clock></time></div></header><nav class="mdock2" aria-label="Dock">${DOCK.map(task).join('')}</nav>`,
    };
    const common = [['Change the style', () => $('#styles').showModal()], ['Just show me the page', () => page()], ['Keyboard shortcuts', () => open('keys')], ['Switch computer', () => toDesk()]];
    const MENUS = {
        this: () => [['About Shalom', () => open('about')], ...common],
        system: () => [['About Shalom', () => open('about')], ...common],
        go: () => HOME.map(id => [apps[id].name, () => open(id)]),
        window: () => { const w = top(); return [...(w ? [[`Minimize ${apps[w.app].name}`, () => act(w, 'min')], [w.mode ? 'Back to its own size' : 'Zoom', () => act(w, 'max')], ['Close', () => close(w)]] : []), ...wins.map(x => [`Go to ${apps[x.app].name}`, () => focus(x)]), ...(wins.length ? [] : [['No windows are open. Open projects', () => open('files')]])]; },
        theme: () => Object.entries(THEMES).map(([id, n]) => [n, () => { theme = id; box.dataset.theme = id; keep.set('sk_pc_theme', id); }, id === theme]),
    };
    function bars() {
        const w = top();
        $$('[data-task]', box).forEach(b => { const x = wins.find(v => v.app === b.dataset.task); b.classList.toggle('run', !!x); b.classList.toggle('cur', !!x && x === w); });
        $$('[data-ws]', box).forEach(b => { const n = Number(b.dataset.ws); b.classList.toggle('has', wins.some(v => v.ws === n)); n === ws ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
        const f = $('.front', box); if (f) f.textContent = w ? apps[w.app].name : 'Desktop';
        wins.forEach(v => { const m = $('.c-max', v.el); if (m) { m.title = v.mode ? 'Restore' : pc.os === 'mac' ? 'Zoom' : 'Maximize'; m.setAttribute('aria-label', `${m.title} ${apps[v.app].name}`); if (pc.os !== 'mac') m.innerHTML = line(v.mode ? 'restore' : 'max'); } $('.c-full', v.el)?.setAttribute('aria-pressed', !!v.full); $('.c-float', v.el)?.setAttribute('aria-pressed', !!v.float); });
        root.classList.toggle('busy', !!w);
    }

    // --- Menus and search ---------------------------------------------------------------
    function shut(refocus) {
        if (!pop) return; const p = pop; pop = null; p.el.remove(); p.by?.setAttribute('aria-expanded', 'false');
        if (over) { over = false; box.classList.remove('over'); layout(); }
        if (refocus) { const w = top(); p.by?.offsetParent ? p.by.focus() : w && focus(w); }
    }
    function menu(by) {
        if (pop?.by === by) return shut(true); shut();
        const el = document.createElement('div'), r = by.getBoundingClientRect(), list = MENUS[by.dataset.menu](); el.className = 'menu'; el.setAttribute('role', 'menu');
        el.innerHTML = list.map(([t, , on]) => `<button type="button" role="${on === undefined ? 'menuitem' : 'menuitemradio'}"${on === undefined ? '' : ` aria-checked="${on}"`}>${esc(t)}</button>`).join('');
        box.append(el); el.style.top = r.bottom + 6 + 'px'; el.style.left = Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8)) + 'px';
        pop = { el, by }; by.setAttribute('aria-expanded', 'true');
        const all = $$('button', el); all[0].focus();
        el.addEventListener('click', e => { const i = all.indexOf(e.target.closest('button')); if (i >= 0) { shut(true); list[i][1](); } });
        el.addEventListener('keydown', e => { const i = all.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); all[(i + d + all.length) % all.length].focus(); } if (e.key === 'Tab') shut(); });
    }
    function find() {
        const by = $(pc.phone ? '.pnav [data-do=find]' : '[data-do=find]:not(.pnav *)', box); if (pop?.find) return shut(true); shut();
        const [name, hint] = FIND[pc.os], el = document.createElement('div'); el.className = 'launch'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', name);
        const extra = pc.os === 'windows' || pc.phone ? `<div class="lfoot"><button type="button" data-do="switch">${line('swap')}Switch computer</button><button type="button" data-open-styles>${line('style')}Change the style</button><button type="button" data-do="page">${line('page')}Just show me the page</button></div>` : pc.os === 'linux' ? `<button type="button" class="allapps" aria-pressed="false">${line('icons')}Show all programs</button>` : '';
        el.innerHTML = `<div class="spread"></div><label class="lq">${line('search')}<input type="text" role="combobox" aria-expanded="true" aria-controls="l-list" aria-label="${hint}" placeholder="${hint}" autocomplete="off" spellcheck="false"></label><ul id="l-list" role="listbox" aria-label="Results"></ul>${extra}`;
        box.append(el); pop = { el, by, find: true }; by?.setAttribute('aria-expanded', 'true');
        const inp = $('input', el), ul = $('ul', el), linux = pc.os === 'linux' && !pc.phone; let at = 0, list = [], grid = false;
        const A = HOME.concat('web').map(id => ({ t: apps[id].name, ic: `<span class="ico i-${id}">${art(id)}</span>`, run: () => open(id) }));
        const P = projects().map(p => ({ t: p.title, s: 'Project', ic: `<span class="lth">${thumb(p)}</span>`, run: () => open('web', p.id), words: p.short || p.desc }));
        const C = common.map(([t, run]) => ({ t, s: 'Setting', ic: `<span class="ico">${line({ 'Change the style': 'style', 'Just show me the page': 'page', 'Switch computer': 'swap' }[t] || 'key')}</span>`, run }));
        const paint = () => {
            const q = inp.value.trim().toLowerCase(), hit = i => i.t.toLowerCase().includes(q), rank = i => i.t.toLowerCase().startsWith(q) ? 0 : 1;
            list = q ? [...[...A, ...P, ...C].filter(hit).sort((a, b) => rank(a) - rank(b)), ...P.filter(i => !hit(i) && i.words.toLowerCase().includes(q))].slice(0, 9) : linux && !grid ? [] : pc.os === 'windows' ? [...A.slice(0, 10), ...P.slice(0, 4)] : pc.os === 'linux' || pc.phone ? A : [...A, ...C];
            at = Math.min(at, Math.max(0, list.length - 1));
            el.classList.toggle('typing', !!q); el.classList.toggle('grid', !q && (pc.os === 'windows' || pc.os === 'linux'));
            ul.innerHTML = list.map((i, k) => `<li role="option" id="lo${k}" aria-selected="${k === at}" class="${i.s === 'Project' ? 'pr' : ''}">${i.ic}<b>${esc(i.t)}</b>${i.s ? `<small>${i.s}</small>` : ''}</li>`).join('') || (q ? '<li class="none">Nothing by that name. Try another word.</li>' : '');
            list.length ? inp.setAttribute('aria-activedescendant', 'lo' + at) : inp.removeAttribute('aria-activedescendant');
            $('[aria-selected=true]', ul)?.scrollIntoView({ block: 'nearest' });
        };
        const go = k => { const i = list[k]; if (i) { shut(); i.run(); } };
        inp.addEventListener('input', () => { at = 0; paint(); });
        ul.addEventListener('click', e => { const k = [...ul.children].indexOf(e.target.closest('li')); if (k >= 0) go(k); });
        el.addEventListener('keydown', e => {
            if (e.target !== inp) return; const g = el.classList.contains('grid') ? Math.max(1, $$('li', ul).filter(l => l.offsetTop === ul.children[0]?.offsetTop).length) : 1;
            const d = { ArrowDown: g, ArrowUp: -g, ...(g > 1 ? { ArrowRight: 1, ArrowLeft: -1 } : {}) }[e.key];
            if (d && list.length) { e.preventDefault(); at = Math.min(list.length - 1, Math.max(0, at + d)); paint(); }
            if (e.key === 'Enter') { e.preventDefault(); go(at); }
        });
        $('.allapps', el)?.addEventListener('click', e => { grid = !grid; e.currentTarget.setAttribute('aria-pressed', grid); el.classList.toggle('apps', grid); paint(); });
        if (linux) { over = true; box.classList.add('over'); spread(); }
        paint(); if (!pc.phone) inp.focus(); else (pc.os === 'windows' ? inp : el.querySelector('input')).focus();
    }
    // Activities: every window at once, side by side
    function spread() {
        const l = wins.filter(shown), a = room(), holder = $('.spread', box); if (!holder) return;
        const cols = Math.ceil(Math.sqrt(l.length)), rows = Math.ceil(l.length / cols) || 1, W = (a.w - 80) / (cols || 1), H = (a.h - 150) / rows, at = area.getBoundingClientRect();
        holder.innerHTML = l.length ? '' : '<p>No windows are open. Search, or pick a program from the dock.</p>';
        l.forEach((w, i) => {
            const s = Math.min((W - 36) / w.now.w, (H - 60) / w.now.h, .85), x = 40 + (i % cols) * W + (W - w.now.w * s) / 2, y = 84 + Math.floor(i / cols) * H + (H - 40 - w.now.h * s) / 2;
            w.el.style.translate = `${x}px ${y}px`; w.el.style.scale = s;
            const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${apps[w.app].name}</span>`; b.setAttribute('aria-label', `Go to ${apps[w.app].name}`);
            b.style.cssText = `left:${x + at.left}px;top:${y + at.top}px;width:${w.now.w * s}px;height:${w.now.h * s}px`; b.onclick = () => { shut(); focus(w); }; holder.append(b);
        });
    }

    // --- Moving between the desk, a computer and the plain page ----------------------------
    function build(os) {
        wins = []; stack = []; ws = 1; pc.os = os; root.dataset.os = os; box.dataset.theme = theme; root.classList.toggle('phone', pc.phone);
        box.innerHTML = `<h2 class="vh">${PCS[os][0]}</h2><div class="back">${wallpaper(os)}</div><header class="pstat"><time data-clock></time>${sw}</header>${homes()}<div class="area"></div>${shells[os]()}<nav class="pnav" aria-label="Phone buttons"><button type="button" data-do="home">${line('home')}${os === 'windows' ? 'Start' : 'Home'}</button><button type="button" data-do="find">${line('search')}Search</button></nav>`;
        const f = projects()[0]; if (f?.img) $('.h-files', box).style.setProperty('--pic', `url("${f.img}")`);
        area = $('.area', box); box.hidden = false; clock();
        if (!pc.phone) { open('files'); if (os === 'omarchy') { open('about'); open('term'); focus(wins[0]); } } else layout();
    }
    function clear() { shut(); wins.forEach(w => { apps[w.app].end?.(w); w.el.remove(); }); wins = []; stack = []; }
    function lock(on) { html.classList.toggle('pc-on', on); rest.forEach(e => { if (e) e.inert = on; }); root.hidden = !on; }
    function zoom(os) { // fly into, or back out of, one screen
        const s = $(`[data-pc="${os}"] .screen`, table), r = s.getBoundingClientRect(), k = Math.max(innerWidth / r.width, innerHeight / r.height), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        return [{ transform: 'none' }, { transform: `translate(${innerWidth / 2 - cx}px,${innerHeight / 2 - cy}px) scale(${k})`, transformOrigin: `${cx}px ${cy}px` }].map(f => ({ ...f, transformOrigin: `${cx}px ${cy + table.scrollTop}px` }));
    }
    let moving = false;
    async function boot(os) {
        if (moving) return; moving = true; keep.set('sk_pc', os);
        if (!table.hidden && !still) await table.animate(zoom(os), { duration: 680, easing: 'cubic-bezier(.6,0,.2,1)' }).finished;
        clear(); lock(true); build(os); table.hidden = true;
        if (!still) box.animate([{ opacity: 0 }, { opacity: 1 }], 220);
        moving = false;
    }
    async function toDesk() {
        if (moving) return; const os = pc.os; clear(); lock(true); keep.set('sk_pc', 'desk'); pc.os = null; area = null; table.hidden = false; box.hidden = true; box.replaceChildren();
        if (os && !still) { moving = true; await table.animate(zoom(os).reverse(), { duration: 560, easing: 'cubic-bezier(.3,0,.2,1)' }).finished; moving = false; }
        (os ? $(`[data-pc="${os}"]`, table) : $('#d-h')).focus({ preventScroll: true }); delete root.dataset.os;
    }
    function page(to) {
        clear(); lock(false); pc.os = null; area = null; box.hidden = true; box.replaceChildren(); keep.set('sk_pc', 'page'); table.hidden = false; delete root.dataset.os;
        const t = to && document.getElementById(to); if (t) t.scrollIntoView({ behavior: 'instant' }); else { scrollTo({ top: 0, behavior: 'instant' }); back.focus({ preventScroll: true }); }
    }
    back.addEventListener('click', toDesk);

    root.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset, w = b.closest('.w')?.win;
        if (d.pc) return boot(d.pc);
        if (d.w && w) return act(w, d.w);
        if (d.app && !b.closest('.w')) return open(d.app);
        if (d.task) { const x = wins.find(v => v.app === d.task); return over || !x ? (shut(), open(d.task)) : x === top() ? away(x) : focus(x); }
        if (d.ws) { shut(); ws = Number(d.ws); layout(); const t = top(); if (t) focus(t); return; }
        if (d.menu) return menu(b);
        if (d.openStyles !== undefined) return shut();
        ({ find, switch: toDesk, page: () => page(), home: () => { shut(); wins.forEach(v => { v.min = true; }); layout(); } })[d.do]?.();
    });
    addEventListener('keydown', e => {
        if (root.hidden || $('dialog[open]')) return;
        const k = e.key, stop = () => { e.preventDefault(); e.stopPropagation(); };
        if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'k') { stop(); if (pc.os) find(); return; }
        if (!pc.os) return;
        if (e.code === 'Space' && (e.ctrlKey || e.metaKey)) { stop(); return find(); }
        const w = top();
        if (k === 'Escape') { if (pop) { stop(); return shut(true); } if (w && !apps[w.app].escape?.(w)) { stop(); close(w); } return; }
        const grip = e.target.matches?.('.grip'), arrow = /^Arrow/.test(k);
        if (grip && arrow && !e.altKey && !pc.phone) { stop(); return nudge(e.target.closest('.w').win, k, e.shiftKey); }
        if (!e.altKey || e.ctrlKey || e.metaKey || pc.phone) return;
        const typing = e.target.matches?.('input,textarea') && !tiling(), n = /^Digit([1-5])$/.exec(e.code)?.[1];
        if (e.code === 'KeyW' && w) { stop(); return close(w); }
        if (e.code === 'Enter' && tiling()) { stop(); return open('term'); }
        if (e.code === 'Backquote') { stop(); const v = stack.find(shown); if (v) focus(v); return; }
        if (tiling()) {
            if (n) { stop(); if (e.shiftKey && w) w.ws = Number(n); ws = Number(n); layout(); const t = e.shiftKey && w || top(); if (t) focus(t); else document.activeElement?.blur(); return; }
            if (!w) return;
            if (arrow) { stop(); const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k], o = beside(w, x, y); return e.shiftKey ? nudge(w, k) : o && focus(o); }
            if (e.code === 'KeyF') { stop(); return act(w, 'full'); }
            if (e.code === 'KeyT') { stop(); return act(w, 'float'); }
            if (e.code === 'KeyJ') { stop(); const l = wins.filter(v => v.ws === ws && !v.float), t = w.split ? w : l[l.indexOf(w) - 1]; if (t) t.turn = !t.turn; return layout(); }
            return;
        }
        if (!w || typing) return;
        if (arrow) { stop(); return nudge(w, k, e.shiftKey); }
        if (e.code === 'Enter') { stop(); return act(w, 'max'); }
        if (e.code === 'KeyM') { stop(); return away(w); }
    }, true);

    // The dock on the Mac swells under the pointer
    if (!still) {
        box.addEventListener('pointermove', e => {
            const d = e.pointerType === 'mouse' && e.target.closest('.mdock2'); if (!d) return;
            for (const b of $$('.task', d)) { const r = b.getBoundingClientRect(), t = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 130); b.style.setProperty('--s', (1 + .55 * t * t * (3 - 2 * t)).toFixed(3)); }
        });
        box.addEventListener('pointerout', e => { const d = e.target.closest?.('.mdock2'); if (d && !d.contains(e.relatedTarget)) $$('.task', d).forEach(b => b.style.removeProperty('--s')); });
    }

    function clock() {
        const n = new Date(), t = n.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), day = (weekday, month) => n.toLocaleDateString('en-US', { weekday, month, day: 'numeric' });
        const say = { windows: `${t}<br>${n.toLocaleDateString('en-US')}`, omarchy: `${n.toLocaleDateString('en-US', { weekday: 'long' })} ${t}`, linux: `${day(undefined, 'short')} ${t}`, mac: `${day('short', 'short').replace(',', '')} ${t}` }[pc.os];
        $$('[data-clock]', box).forEach(c => { const v = c.closest('.pstat') ? t : say; if (c.innerHTML !== v) c.innerHTML = v; });
        $('#hh').setAttribute('transform', `rotate(${n.getHours() * 30 + n.getMinutes() / 2} 100 100)`); $('#hm').setAttribute('transform', `rotate(${n.getMinutes() * 6} 100 100)`);
    }
    clock(); setInterval(clock, 2000);

    let soon; const fresh = new MutationObserver(() => { clearTimeout(soon); soon = setTimeout(() => wins.forEach(w => apps[w.app].refresh?.(w, pc)), 120); });
    for (const s of ['#projects-grid', '#blog-posts', '#opensource ul']) fresh.observe($(s), { childList: true, subtree: true, characterData: true });
    addEventListener('resize', layout);
    small.addEventListener('change', () => { root.classList.toggle('phone', pc.phone); shut(); layout(); });

    const TO = { '#about': 'about', '#projects': 'files', '#skills': 'skills', '#opensource': 'code', '#blog': 'blog', '#contact': 'contact' };
    const toHash = () => {
        const h = location.hash; if (!TO[h] && !h.startsWith('#stop-')) return false;
        if (!pc.os) { if (!root.hidden || !html.classList.contains('pc-ready')) page(h.slice(1)); return true; }
        if (TO[h]) open(TO[h]); else { const s = $(h.replace(/[^#\w-]/g, '')), p = s && projects().find(x => x.title === $('h2', s)?.textContent || (x.url && x.url === $('a.btn', s)?.getAttribute('href'))); if (p) open('web', p.id); }
        return true;
    };
    const was = keep.get('sk_pc');
    if (was === 'page') { lock(false); } else { lock(true); if (PCS[was]) { build(was); table.hidden = true; } }
    if (location.hash) toHash();
    html.classList.add('pc-ready');
    addEventListener('hashchange', () => { if (!root.hidden) toHash(); });
    return {};
}
