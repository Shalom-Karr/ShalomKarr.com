// The programs that run on every computer. Each one reads the real page, so an edit on the site shows up here too.
import { art, line, PCS } from './art.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// --- What the page says ---------------------------------------------------------
const CAPTURE = { 'everychildaba.com': 'everychild', 'shmuelgoldstein.com': 'goldstein', 'thehockcleveland.netlify.app': 'hock', 'baltcrn.org': 'baltcrn', 'newbridgesaba.org': 'newbridges', 'skluach.pages.dev': 'luach' }; // full captures the cards do not carry
const place = u => { const x = new URL(u, location.href), host = x.hostname.toLowerCase().replace(/^www\./, '').replace('.shalomkarr.workers.dev', '.shalomkarr.com'); return [host, (host + x.pathname).toLowerCase().replace(/\/+$/, '')]; };
const kindOf = (url, words) => /github\.com/.test(url) ? 'code' : /website/i.test(words) ? 'sites' : /\b(tool|tools|toolbox|player|games|converter|editor|program|music|display boards|brutes|filters?)\b/i.test(words) ? 'tools' : 'sites';
export const FOLDERS = { all: ['Projects', 'folder'], best: ['Favorites', 'star'], sites: ['Websites', 'globe'], tools: ['Apps and tools', 'icons'], code: ['Code on GitHub', 'page'] };

export function projects() {
    const list = $$('#projects-grid > li').map(li => {
        const a = $('a', li), img = $('img', li)?.getAttribute('src'), title = $('h3', li)?.textContent.trim(), desc = ($('p', li)?.textContent || '').trim();
        if (!a || !title) return null;
        const url = a.getAttribute('href'), [host, full] = place(url), cap = CAPTURE[host];
        return { id: full, host, title, url, desc, img: cap ? `/img/work/${cap}-700.webp` : img, big: cap ? `/img/work/${cap}.webp` : img, kind: kindOf(url, title + ' ' + desc.split(/[.—\n]/)[0]), go: 'Open the real site' };
    }).filter(Boolean);
    const taken = new Set(), stops = $$('.stop:not(.first):not(.end)');
    for (const s of stops) {
        const a = $('a.btn', s), img = $('.shot img', s)?.getAttribute('src'), title = $('h2', s).textContent, desc = $('p', s).textContent, url = a?.getAttribute('href');
        const [host, full] = url ? place(url) : ['', 'stop-' + s.dataset.stop];
        const p = url && (list.find(x => x.id === full && !taken.has(x)) || (host !== 'github.com' && list.find(x => x.host === host && !taken.has(x))));
        const own = { short: desc, best: true, go: a?.textContent || '' };
        if (img) { own.img = img; own.big = img.replace('-700.', '.'); }
        if (p) { taken.add(p); Object.assign(p, own); }
        else { const n = { id: full, host, title, url, desc, img, big: img?.replace('-700.', '.'), kind: url ? kindOf(url, title + ' ' + desc) : 'sites', ...own }; taken.add(n); list.push(n); }
    }
    return [...list.filter(p => p.best), ...list.filter(p => !p.best)];
}
const hue = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
export const thumb = (p, big) => p.img ? `<img src="${esc(big ? p.big : p.img)}" alt="${big ? esc(`${p.title} home page`) : ''}" loading="lazy" decoding="async"${big && p.img !== p.big ? ` style="background:url('${esc(p.img)}') top/cover"` : ''}>`
    : `<span class="nopic" style="--h:${hue(p.title)}" aria-hidden="true"><b>${esc(p.title)}</b></span>`;
export const find = q => { q = q.trim().toLowerCase(); if (!q) return null; const l = projects(), t = p => p.title.toLowerCase(); return l.find(p => p.id === q) || l.find(p => t(p) === q) || l.find(p => t(p).startsWith(q)) || l.find(p => t(p).includes(q)) || l.find(p => p.id.includes(q)); };
const outLink = p => p.url ? `<a class="go-out" href="${esc(p.url)}" target="_blank" rel="noopener">${line('out')}${esc(p.go || 'Open the real site')}</a>` : '<span class="no-out">This one has no public site to visit</span>';
const text = t => esc(t).split(/\n+/).filter(s => s.trim()).map(s => `<p>${s}</p>`).join('');

// Arrow keys walk through any list or grid of buttons
export function arrows(box, sel) {
    box.addEventListener('keydown', e => {
        const all = $$(sel, box), i = all.indexOf(document.activeElement); if (i < 0 || e.altKey) return;
        const top = all[i].offsetTop, cols = all.filter(b => b.offsetTop === top).length || 1;
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: all.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); e.stopPropagation();
        const b = all[Math.min(all.length - 1, Math.max(0, n))]; b.focus(); b.dispatchEvent(new CustomEvent('walk', { bubbles: true }));
    });
}

// --- Projects: a file manager that works like the one on each system ------------------
const VIEWS = { windows: ['icons', 'list'], omarchy: ['cols'], linux: ['icons', 'list'], mac: ['cols', 'gallery', 'icons'] };
const VIEWNAME = { icons: 'Icons', list: 'List', cols: 'Columns', gallery: 'Gallery' };
const files = {
    name: 'Projects', w: 980, h: 640,
    start(w, pc) {
        w.st = { folder: 'all', view: VIEWS[pc.os][0], sel: null, q: '' };
        w.body.addEventListener('click', e => {
            const f = e.target.closest('[data-folder]'), v = e.target.closest('[data-view]'), it = e.target.closest('.it');
            if (f) { w.st.folder = f.dataset.folder; w.st.sel = null; this.draw(w, pc); $(`[data-folder="${w.st.folder}"]`, w.body)?.focus({ preventScroll: true }); }
            if (v) { w.st.view = v.dataset.view; this.draw(w, pc); $(`[data-view="${w.st.view}"]`, w.body)?.focus({ preventScroll: true }); }
            if (it) (e.detail === 0 || pc.phone || pc.os === 'linux' || e.pointerType === 'touch') ? pc.open('web', it.dataset.p) : this.pick(w, it.dataset.p);
            const o = e.target.closest('[data-look]'); if (o) pc.open('web', o.dataset.look);
        });
        w.body.addEventListener('dblclick', e => { const it = e.target.closest('.it'); if (it && pc.os !== 'linux') pc.open('web', it.dataset.p); });
        w.body.addEventListener('walk', e => { const it = e.target.closest('.it'); if (it) this.pick(w, it.dataset.p); });
        w.body.addEventListener('input', e => { if (e.target.matches('.fsearch')) { w.st.q = e.target.value; this.rows(w, pc); } });
        w.body.addEventListener('keydown', e => {
            if (pc.os !== 'omarchy' || e.altKey || e.ctrlKey || e.target.matches('input')) return;
            const k = { j: 'ArrowDown', k: 'ArrowUp' }[e.key]; if (k) e.target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
        });
        arrows(w.body, '.it');
        this.draw(w, pc);
    },
    refresh(w, pc) { this.rows(w, pc); },
    list(w) { const { folder, q } = w.st, t = q.trim().toLowerCase(); return projects().filter(p => (folder === 'all' || (folder === 'best' ? p.best : p.kind === folder)) && (!t || (p.title + ' ' + p.desc).toLowerCase().includes(t))); },
    draw(w, pc) {
        const s = w.st, all = projects(), n = f => f === 'all' ? all.length : all.filter(p => f === 'best' ? p.best : p.kind === f).length;
        const side = `<nav class="fside" aria-label="Folders">${Object.entries(FOLDERS).map(([id, [name, ic]]) => `<button type="button" data-folder="${id}"${id === s.folder ? ' aria-current="true"' : ''}>${line(ic)}<span>${id === 'all' ? 'All projects' : name}</span><small>${n(id)}</small></button>`).join('')}</nav>`;
        const views = VIEWS[pc.os].length > 1 ? `<div class="fviews" role="group" aria-label="View">${VIEWS[pc.os].map(v => `<button type="button" data-view="${v}" aria-pressed="${v === s.view}">${line(v)}<span>${VIEWNAME[v]}</span></button>`).join('')}</div>` : '';
        const path = { windows: `This computer <i>›</i> Projects${s.folder === 'all' ? '' : ` <i>›</i> ${FOLDERS[s.folder][0]}`}`, omarchy: `~/projects${s.folder === 'all' ? '' : '/' + FOLDERS[s.folder][0].toLowerCase().replace(/ /g, '-')}`, linux: `Home <i>/</i> <b>${FOLDERS[s.folder][0]}</b>`, mac: `<b>${FOLDERS[s.folder][0]}</b>` }[pc.os];
        w.body.innerHTML = `<div class="files v-${s.view}"><div class="fbar"><div class="fpath">${path}</div>${views}<input class="fsearch" type="search" placeholder="Search projects" aria-label="Search projects" value="${esc(s.q)}"></div>${side}<ul class="flist" aria-label="${FOLDERS[s.folder][0]}"></ul><aside class="fprev" aria-live="polite"></aside><p class="fstat" role="status"></p></div>`;
        this.rows(w, pc);
    },
    rows(w, pc) {
        const l = this.list(w), box = $('.flist', w.body);
        box.innerHTML = l.map(p => `<li><button type="button" class="it" data-p="${esc(p.id)}"><span class="th">${thumb(p)}</span><span class="nm">${esc(p.title)}</span><span class="kd">${FOLDERS[p.kind][0]}</span></button></li>`).join('') || '<li class="none">Nothing by that name. Try a shorter word.</li>';
        $('.fstat', w.body).textContent = `${l.length} ${l.length === 1 ? 'project' : 'projects'}` + ({ windows: '. Double-click one to open it', mac: '. Double-click one to open it', omarchy: '. Arrows to move, Enter to open', linux: '' }[pc.os]);
        this.pick(w, l.some(p => p.id === w.st.sel) ? w.st.sel : l[0]?.id);
    },
    pick(w, id) {
        w.st.sel = id;
        $$('.it', w.body).forEach(b => b.classList.toggle('sel', b.dataset.p === id) || b.removeAttribute('aria-current'));
        const on = $('.it.sel', w.body); on?.setAttribute('aria-current', 'true');
        const p = projects().find(x => x.id === id);
        $('.fprev', w.body).innerHTML = p ? `<div class="pic">${thumb(p, true)}</div><h3>${esc(p.title)}</h3><div class="tx">${text(p.short || p.desc)}</div><button type="button" class="act" data-look="${esc(p.id)}">Look inside</button>` : '';
        if (w.st.view === 'gallery' && on) { const b = $('.flist', w.body); b.scrollLeft = on.offsetLeft - b.clientWidth / 2 + on.offsetWidth / 2; }
    },
};

// --- Browser ------------------------------------------------------------------------
const web = {
    name: 'Browser', w: 1000, h: 680,
    start(w, pc, id) {
        w.st = { tabs: [], at: 0 };
        w.body.addEventListener('click', e => {
            const t = e.target.closest('[data-tab]'), x = e.target.closest('[data-shut]'), g = e.target.closest('[data-by]');
            if (x) { w.st.tabs.splice(Number(x.dataset.shut), 1); if (!w.st.tabs.length) return pc.close(w); w.st.at = Math.min(w.st.at, w.st.tabs.length - 1); this.draw(w); $('[data-tab][aria-current]', w.body).focus(); }
            else if (t) { w.st.at = Number(t.dataset.tab); this.draw(w); $('[data-tab][aria-current]', w.body).focus(); }
            if (g) { const l = projects(), i = l.findIndex(p => p.id === w.st.tabs[w.st.at]); w.st.tabs[w.st.at] = l[(i + Number(g.dataset.by) + l.length) % l.length].id; this.draw(w); $(`[data-by="${g.dataset.by}"]`, w.body).focus(); }
        });
        this.arg(w, pc, id);
    },
    arg(w, pc, id) {
        id ??= w.st.tabs.length ? null : projects()[0]?.id; if (!id) return;
        const i = w.st.tabs.indexOf(id);
        if (i >= 0) w.st.at = i; else { if (w.st.tabs.length > 5) w.st.tabs.shift(); w.st.tabs.push(id); w.st.at = w.st.tabs.length - 1; }
        this.draw(w);
    },
    refresh(w) { this.draw(w); },
    draw(w) {
        const all = projects(), get = id => all.find(p => p.id === id); w.st.tabs = w.st.tabs.filter(get); w.st.at = Math.max(0, Math.min(w.st.at, w.st.tabs.length - 1));
        const p = get(w.st.tabs[w.st.at]); if (!p) return;
        w.body.innerHTML = `<div class="web"><div class="wtabs" role="group" aria-label="Open projects">${w.st.tabs.map((id, i) => `<span class="wtab"><button type="button" data-tab="${i}"${i === w.st.at ? ' aria-current="true"' : ''}>${esc(get(id).title)}</button><button type="button" class="x" data-shut="${i}" aria-label="Close ${esc(get(id).title)}">${line('close')}</button></span>`).join('')}</div>
<div class="wbar"><span class="addr">${line('globe')}<span>${esc(p.url ? p.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : p.title)}</span></span>${outLink(p)}</div>
<div class="wpage" tabindex="0" role="region" aria-label="${esc(p.title)}"><div class="shotw">${thumb(p, true)}</div><div class="wtext"><h2>${esc(p.title)}</h2>${p.short ? `<p class="lead">${esc(p.short)}</p>` : ''}${p.desc !== p.short ? text(p.desc) : ''}<div class="wnav"><button type="button" class="act alt" data-by="-1">${line('left')}Previous project</button><button type="button" class="act alt" data-by="1">Next project${line('right')}</button></div></div></div></div>`;
    },
};

// --- Pages copied from the site -------------------------------------------------------
const copy = sel => { const c = $(sel).cloneNode(true); c.removeAttribute('id'); $$('[id]', c).forEach(x => x.removeAttribute('id')); return c; };
const NAME = [' ___ _  _   _   _    ___  __  __', '/ __| || | /_\\ | |  / _ \\|  \\/  |', '\\__ \\ __ |/ _ \\| |_| (_) | |\\/| |', '|___/_||_/_/ \\_\\____\\___/|_|  |_|'].join('\n');
const about = {
    name: 'About me', w: 780, h: 690,
    start(w, pc) { w.body.addEventListener('click', e => { const b = e.target.closest('[data-app]'); if (b) pc.open(b.dataset.app); }); this.refresh(w, pc); },
    refresh(w, pc) {
        const img = $('#about img').getAttribute('src'), langs = $$('#skills dd')[0]?.children.length, n = projects().length, code = $$('#opensource li h3').length;
        const facts = [['Name', 'Shalom Karr'], ['Home', 'Cleveland, Ohio'], ['Makes', 'Websites, apps and Windows tools'], ['Projects', `${n} on this computer`], ['Languages', `${langs} for programming`], ['Open source', `${code} projects`]];
        const talk = `<div class="atalk"><h2>${esc($('#about h2').textContent)}</h2>${$$('#about p').map(p => p.outerHTML).join('')}<div class="acts"><button type="button" class="act" data-app="contact">Say hi</button><button type="button" class="act alt" data-app="files">See my projects</button></div></div>`;
        const list = `<dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
        w.body.innerHTML = pc.os === 'omarchy'
            ? `<div class="fetch"><p class="cmd"><i>~</i> fetch shalom</p><div class="frow"><img src="${img}" alt="Shalom Karr in a dark suit and tie" width="800" height="800"><div><pre aria-hidden="true">${NAME}</pre>${list}<div class="swatch" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div></div><p class="cmd"><i>~</i> cat about.txt</p>${talk}</div>`
            : `<div class="abt"><div class="acard"><img src="${img}" alt="Shalom Karr in a dark suit and tie" width="800" height="800">${list}</div>${talk}</div>`;
    },
};
const page = (name, sel, w, h, cls, extra) => ({ name, w, h, start(win) { this.refresh(win); }, refresh(win) { const c = copy(sel), d = document.createElement('div'); d.className = 'doc ' + cls; d.append(...c.children); extra?.(d); win.body.replaceChildren(d); } });
const skills = page('Skills', '#skills', 820, 600, 'd-skills');
const code = page('Open source', '#opensource', 860, 640, 'd-code');
const blog = page('Blog', '#blog', 760, 600, 'd-blog');

const contact = {
    name: 'Contact', w: 860, h: 640,
    start(w) {
        const d = document.createElement('div'), ways = $('.ways').cloneNode(true); d.className = 'mail';
        d.innerHTML = `<div class="mailside"><h2>${esc($('#contact h2').textContent)}</h2><p>${esc($('#contact p').textContent)}</p></div>`;
        d.firstElementChild.append(ways); d.append($('#contact-form')); w.body.append(d);
    },
    end() { $('#contact').append($('#contact-form')); },
};

// --- Photos ---------------------------------------------------------------------------
const photos = {
    name: 'Photos', w: 940, h: 640,
    start(w, pc) {
        w.st = { at: -1 };
        w.body.addEventListener('click', e => {
            const p = e.target.closest('[data-ph]'), by = e.target.closest('[data-step]'), l = e.target.closest('[data-look]');
            if (p) this.show(w, Number(p.dataset.ph)); if (by) this.show(w, w.st.at + Number(by.dataset.step)); if (l) pc.open('web', l.dataset.look);
            if (e.target.closest('[data-all]')) this.escape(w);
        });
        w.body.addEventListener('keydown', e => { if (w.st.at < 0 || e.altKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); this.show(w, w.st.at + d); } });
        arrows(w.body, '.phs button'); this.refresh(w);
    },
    all: () => projects().filter(p => p.img),
    refresh(w) { if (w.st.at >= 0) return; w.body.innerHTML = `<div class="photos"><h2>Every site, one picture each</h2><ul class="phs">${this.all().map((p, i) => `<li><button type="button" data-ph="${i}"><img src="${esc(p.img)}" alt="" loading="lazy" decoding="async"><span>${esc(p.title)}</span></button></li>`).join('')}</ul></div>`; },
    show(w, i) {
        const l = this.all(), old = document.activeElement?.dataset?.step; i = (i + l.length) % l.length; w.st.at = i; const p = l[i];
        w.body.innerHTML = `<div class="phone1"><div class="phbar"><button type="button" class="act alt" data-all>${line('icons')}All photos</button><span>${i + 1} of ${l.length}</span><button type="button" class="act" data-look="${esc(p.id)}">Look inside</button></div><figure>${thumb(p, true)}<figcaption aria-live="polite">${esc(p.title)}</figcaption></figure><div class="phnav"><button type="button" class="act alt" data-step="-1">${line('left')}Previous</button><button type="button" class="act alt" data-step="1">Next${line('right')}</button></div></div>`;
        $(`[data-step="${old || 1}"]`, w.body).focus({ preventScroll: true });
    },
    escape(w) { if (w.st.at < 0) return false; const i = w.st.at; w.st.at = -1; this.refresh(w); $(`[data-ph="${i}"]`, w.body)?.focus(); return true; },
};

// --- Terminal -------------------------------------------------------------------------
const HELP = [['projects', 'list everything I’ve built'], ['open NAME', 'open a project, for example: open SK Music'], ['about', 'who I am'], ['skills', 'what I work with'], ['blog', 'the latest posts'], ['photos', 'pictures of every site'], ['contact', 'write to me'], ['switch NAME', 'move to windows, omarchy, linux or mac'], ['clear', 'empty this window'], ['exit', 'close this window']];
const term = {
    name: 'Terminal', w: 720, h: 460,
    start(w, pc) {
        w.st = { past: [], i: 0 };
        w.body.innerHTML = `<div class="term"><div class="out" role="log" tabindex="0" aria-label="Terminal output"></div><form class="tline"><label><span>visitor@karr ~ $</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command"></label><button class="run">Run</button></form></div>`;
        const inp = $('input', w.body), out = $('.out', w.body);
        w.say = (html, cls = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; out.append(d); out.scrollTop = out.scrollHeight; };
        w.say('Hi. This is a small pretend terminal. Type <b>help</b> to see what it knows, or press one of these.');
        w.say(['help', 'projects', 'about', 'make coffee'].map(c => `<button type="button" data-cmd="${c}">${c}</button>`).join(' '), 'tries');
        out.addEventListener('click', e => { const c = e.target.closest('[data-cmd]'); if (c) this.run(w, pc, c.dataset.cmd); });
        $('form', w.body).addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; this.run(w, pc, v); });
        inp.addEventListener('keydown', e => {
            const s = w.st; if (e.altKey) return;
            if (e.key === 'ArrowUp' && s.i > 0) { e.preventDefault(); inp.value = s.past[--s.i]; }
            if (e.key === 'ArrowDown' && s.i < s.past.length) { e.preventDefault(); inp.value = s.past[++s.i] || ''; }
            if (e.key === 'Tab' && !e.shiftKey && /^open \S/i.test(inp.value)) { const p = find(inp.value.slice(5)); if (p && inp.value !== 'open ' + p.title) { e.preventDefault(); inp.value = 'open ' + p.title; } }
        });
        w.first = pc.phone ? null : inp;
    },
    run(w, pc, raw) {
        const cmd = raw.trim(), [a, ...rest] = cmd.split(/\s+/), arg = rest.join(' '), say = w.say; if (!cmd) return;
        w.st.past.push(cmd); w.st.i = w.st.past.length;
        say(`<span class="ps">$</span> ${esc(cmd)}`, 'cmdl');
        const go = (id, t) => { say(t); pc.open(id); }, k = a.toLowerCase();
        if (/^(sudo )?hire( shalom)?$/i.test(cmd) || k === 'hire') return go('contact', 'Permission granted. Opening the contact form.');
        if (/^make (me )?(a )?(coffee|tea|sandwich)$/i.test(cmd)) return say(`<pre>    ( (\n     ) )\n  ........\n  |      |]\n  \\      /\n   \`----'</pre>Done. It’s a drawing, so it stays warm forever.`);
        switch (k) {
            case 'help': case '?': return say(`<table>${HELP.map(([c, t]) => `<tr><th scope="row">${c}</th><td>${t}</td></tr>`).join('')}</table>There are a few more it doesn’t mention.`);
            case 'projects': case 'ls': case 'dir': return say(`<ul class="ls">${projects().map(p => `<li><button type="button" data-cmd="open ${esc(p.title)}">${esc(p.title)}</button></li>`).join('')}</ul>Press a name, or type <b>open</b> and the name.`);
            case 'open': case 'cd': { if (!arg) return say('Open what? Try <b>open SK Music</b>.'); const p = find(arg); if (!p) return say(`I can’t find “${esc(arg)}”. Type <b>projects</b> for the list.`); say(`Opening ${esc(p.title)}.`); return pc.open('web', p.id); }
            case 'about': case 'fetch': case 'whois': return go('about', esc($('#about h2').textContent));
            case 'whoami': return say('A visitor with good taste in websites.');
            case 'skills': return go('skills', 'Opening the toolbox.');
            case 'blog': return go('blog', 'Opening the blog.');
            case 'photos': return go('photos', 'Opening the pictures.');
            case 'contact': case 'mail': return go('contact', 'Opening the contact form.');
            case 'mines': case 'minesweeper': case 'play': return go('mines', 'Mind your step.');
            case 'date': case 'time': return say(esc(new Date().toLocaleString()));
            case 'pwd': return say('/home/shalom/cleveland/ohio');
            case 'honk': pc.honk(); return say('Beep beep.');
            case 'clear': case 'cls': $('.out', w.body).replaceChildren(); return;
            case 'exit': case 'quit': return pc.close(w);
            case 'switch': return PCS[arg.toLowerCase()] ? pc.boot(arg.toLowerCase()) : say('Switch to which one? <b>switch windows</b>, <b>omarchy</b>, <b>linux</b> or <b>mac</b>.');
            case 'rm': case 'format': case 'del': return say('Nice try. Everything here is backed up.');
            case 'vim': case 'vi': return say('You’re in. Getting out is the hard part, so I closed it for you.');
            case 'sudo': return say('You already have all the power I can give you.');
            default: return say(`I don’t know “${esc(a)}”. Type <b>help</b> for the list.`);
        }
    },
};

// --- Minesweeper ------------------------------------------------------------------------
const near = (g, i) => { const x = i % g.c, y = (i - x) / g.c, r = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < g.c && y + b >= 0 && y + b < g.r) r.push((y + b) * g.c + x + a); return r; };
export const lay = (g, first, rand = Math.random) => { const no = new Set([first, ...near(g, first)]), m = new Set(); while (m.size < g.m) { const i = Math.floor(rand() * g.c * g.r); if (!no.has(i)) m.add(i); } return m; };
export function dig(g, i) { // opens a square and everything safe around it
    const todo = [i]; while (todo.length) { const k = todo.pop(); if (g.open.has(k) || g.flags.has(k)) continue; g.open.add(k); if (!near(g, k).some(n => g.mines.has(n))) todo.push(...near(g, k)); }
}
const mines = {
    name: 'Minesweeper', w: 452, h: 610,
    start(w, pc) {
        let hold, held;
        w.body.addEventListener('click', e => {
            if (e.target.closest('[data-new]')) return this.fresh(w, pc);
            if (e.target.closest('[data-flag]')) { w.st.flag = !w.st.flag; $('[data-flag]', w.body).setAttribute('aria-pressed', w.st.flag); return; }
            const b = e.target.closest('[data-c]'); if (!b) return; if (held) { held = false; return; }
            w.st.flag ? this.mark(w, Number(b.dataset.c)) : this.dig(w, Number(b.dataset.c));
        });
        w.body.addEventListener('contextmenu', e => { const b = e.target.closest('[data-c]'); if (!b) return; e.preventDefault(); if (e.pointerType !== 'touch') this.mark(w, Number(b.dataset.c)); });
        w.body.addEventListener('pointerdown', e => { const b = e.target.closest('[data-c]'); held = false; clearTimeout(hold); if (b && e.pointerType === 'touch') hold = setTimeout(() => { held = true; this.mark(w, Number(b.dataset.c)); }, 420); });
        for (const t of ['pointerup', 'pointercancel', 'pointerleave']) w.body.addEventListener(t, () => clearTimeout(hold));
        w.body.addEventListener('keydown', e => { const b = e.target.closest('[data-c]'); if (b && e.key.toLowerCase() === 'f' && !e.altKey) this.mark(w, Number(b.dataset.c)); });
        arrows(w.body, '[data-c]'); this.fresh(w, pc);
    },
    fresh(w, pc) {
        const [c, r, m] = pc.phone ? [6, 9, 7] : [9, 9, 10];
        w.st = { c, r, m, mines: null, open: new Set(), flags: new Set(), flag: false, over: '' };
        w.body.innerHTML = `<div class="mines"><div class="mtop"><button type="button" class="act" data-new>New game</button><button type="button" class="act alt" data-flag aria-pressed="false">${line('flag')}Place flags</button></div><p class="msay" role="status">Clear every square that hides no mine.</p><div class="mgrid" style="--c:${c}" role="group" aria-label="Minefield, ${c} by ${r}">${Array.from({ length: c * r }, (_, i) => `<button type="button" data-c="${i}"></button>`).join('')}</div><p class="mhint">${pc.phone ? 'Hold a square to put a flag on it.' : 'Right-click or press F to put a flag on a square.'}</p></div>`;
        this.paint(w);
    },
    mark(w, i) { const g = w.st; if (g.over || g.open.has(i)) return; g.flags.has(i) ? g.flags.delete(i) : g.flags.add(i); this.paint(w); },
    dig(w, i) {
        const g = w.st; if (g.over || g.flags.has(i) || g.open.has(i)) return;
        g.mines ??= lay(g, i);
        if (g.mines.has(i)) g.over = 'lost'; else { dig(g, i); if (g.open.size === g.c * g.r - g.m) g.over = 'won'; }
        this.paint(w, i);
    },
    paint(w, last) {
        const g = w.st;
        $$('[data-c]', w.body).forEach((b, i) => {
            const open = g.open.has(i), bomb = g.over && g.mines?.has(i), n = open ? near(g, i).filter(k => g.mines.has(k)).length : 0;
            b.className = open ? 'o n' + n : bomb ? 'bomb' + (i === last && g.over === 'lost' ? ' hit' : '') : '';
            b.innerHTML = open ? (n || '') : bomb ? '<i></i>' : g.flags.has(i) ? line('flag') : '';
            b.setAttribute('aria-label', `Row ${Math.floor(i / g.c) + 1}, column ${i % g.c + 1}, ${open ? (n ? `${n} next to it` : 'empty') : bomb ? 'mine' : g.flags.has(i) ? 'flag' : 'covered'}`);
        });
        $('.msay', w.body).textContent = g.over === 'won' ? 'All clear. You won!' : g.over ? 'Boom. That one was a mine. Have another go.' : g.flags.size ? `${g.flags.size} of ${g.m} flags placed.` : 'Clear every square that hides no mine.';
    },
};

export const apps = { files, web, about, skills, code, blog, contact, photos, term, mines };
for (const id in apps) apps[id].art = () => art(id);
