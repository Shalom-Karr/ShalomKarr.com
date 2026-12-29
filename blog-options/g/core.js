// Option G, copied from option A’s core: reads posts, filters the list, renders one post safely.
// Read only: this file only ever sends GET requests, and it never loads the trackers.
const API = 'https://qvoxpfigbukidlmshiei.supabase.co/rest/v1/';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2b3hwZmlnYnVraWRsbXNoaWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyOTM2OTEsImV4cCI6MjA2NTg2OTY5MX0.CEbyeIw6QiMxbLBhU7x7Re7SL_unWJMyaJQPS9y-k60';
const HLJS = ['https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.8.0/highlight.min.js', 'sha384-g4mRvs7AO0/Ol5LxcGyz4Doe21pVhGNnC3EQw5shw+z+aXDN86HqUdwXWO+Gz2zI'];

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const postURL = slug => 'post.html?slug=' + encodeURIComponent(slug);
export const listURL = q => 'index.html' + (q ? `?${q}#all` : '');
export const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
export const day = (iso, o = { month: 'long', day: 'numeric', year: 'numeric' }) => new Date(iso).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });

export async function get(path) {
    const r = await fetch(API + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('Blog database answered ' + r.status);
    return r.json();
}

// --- Words ---------------------------------------------------------------------
export function curl(s, prev = '') {
    return String(s ?? '').replace(/["']/g, (q, i, all) => {
        const before = i ? all[i - 1] : prev, open = !before || /[\s([{—–/“‘]/.test(before);
        if (q === '"') return open ? '“' : '”';
        return open && !/^'(\d\d|tis|em)\b/.test(all.slice(i)) ? '‘' : '’';
    });
}
const NAMES = { ai: 'AI', api: 'APIs', css: 'CSS', html: 'HTML', sql: 'SQL', seo: 'SEO', sms: 'SMS', pwa: 'PWA', svg: 'SVG', gcp: 'Google Cloud', mlb: 'MLB', bbcode: 'BBCode', groupme: 'GroupMe', github: 'GitHub', 'github-pages': 'GitHub Pages', javascript: 'JavaScript', 'vanilla-js': 'Plain JavaScript', 'apps-script': 'Apps Script', vscode: 'VS Code', nodejs: 'Node.js', 'three-js': 'three.js', ffmpeg: 'FFmpeg', 'ux-design': 'UX design', 'google-cloud': 'Google Cloud', 'google-voice': 'Google Voice', postgres: 'PostgreSQL', 'web-workers': 'Web workers', zoho: 'Zoho', nest: 'Nest' };
export const topic = t => NAMES[t] || (t[0].toUpperCase() + t.slice(1)).replace(/-/g, ' ');
const plain = md => String(md || '').replace(/```[\s\S]*?(```|$)/g, ' ').replace(/^#.*$/gm, ' ').replace(/<[^>]*>/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>]|^[-|: ]+$/gm, '').replace(/\s+/g, ' ').trim();
export const paragraphs = md => String(md || '').replace(/```[\s\S]*?(```|$)/g, '').split(/\n\s*\n/).filter(b => /^[\p{L}*_“"]/u.test(b.trim())).map(b => curl(plain(b))).filter(t => t.length > 60);
const bag = s => new Set(String(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(w => w.length > 2));
function alike(a, b) {
    const x = bag(a), y = bag(b), both = [...x].filter(w => y.has(w)).length;
    return both >= .6 * Math.min(x.size, y.size) && both > 1;
}
export function dress(p) {
    const md = p.content_md || '', x = p.excerpt || '', text = paragraphs(md)[0] || plain(md);
    p.tags = [...new Set((p.tags || []).map(t => String(t).toLowerCase().trim()).filter(Boolean))];
    p.minutes = Math.max(1, Math.ceil(md.split(/\s+/).length / 200));
    p.name = curl(p.title);
    p.told = x.length > 40 && x.includes(' ') && !alike(x, p.title); // false: the excerpt is missing or only repeats the title
    p.blurb = curl(p.told ? x : text.length > 180 ? text.slice(0, 180).replace(/\s+\S*$/, '') + '…' : text || x);
    p.picture = [p.image_url, md.replace(/```[\s\S]*?```/g, '').match(/!\[[^\]]*\]\((https:\/\/[^\s)]+)/)?.[1]].find(u => /^(https:\/\/|\/img\/)/.test(u || '')) || '';
    return p;
}

// --- Theme, messages, shortcuts --------------------------------------------------
const root = document.documentElement;
export function theme() {
    const b = $('[data-theme-button]');
    const show = () => { const dark = root.dataset.theme === 'dark'; $('span', b).textContent = dark ? 'Light' : 'Dark'; b.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} colors`); };
    b.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private window */ } show(); });
    show();
}
export function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('p'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    requestAnimationFrame(() => { t.textContent = msg; t.classList.add('on'); });
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
}
export const copy = (text, msg) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => { toast(msg); return true; }, () => { toast('Your browser didn’t allow copying'); return false; });

export function shortcuts(rows, keys) {
    const d = document.createElement('dialog'); d.className = 'keys'; d.setAttribute('aria-labelledby', 'keys-h');
    d.innerHTML = `<h2 id="keys-h">Keyboard shortcuts</h2><dl>${rows.map(([k, w]) => `<div><dt>${w}</dt><dd>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</dd></div>`).join('')}</dl><form method="dialog"><button class="btn">Close</button></form>`;
    document.body.append(d);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    $$('[data-keys]').forEach(b => b.addEventListener('click', () => d.showModal()));
    let g = 0;
    addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || d.open) return;
        const typing = e.target.closest?.('input,select,textarea,[contenteditable]');
        if (typing) { if (e.key === 'Escape') e.target.blur(); return; }
        const go = { h: '/', c: 'contact.html', a: 'about.html' };
        if (Date.now() - g < 1200) { g = 0; if (go[e.key]) return void (location.href = go[e.key]); if (e.key === 'g') return scrollTo({ top: 0 }); }
        if (e.key === 'g') { g = Date.now(); return; }
        if (e.key === '?') return d.showModal();
        if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
    });
}
export const GO = [['g h', 'Go to the home page'], ['g a', 'Go to About'], ['g c', 'Go to Contact'], ['g g', 'Back to the top']];

const oops = (what, link) => `<div class="note" role="alert"><h2>${what}</h2><p>Check your connection, then try again.</p><p><button type="button" class="btn" onclick="location.reload()">Try again</button>${link || ''}</p></div>`;

// --- The list page ---------------------------------------------------------------
// draw(posts, state, all) puts the chosen posts on the page. state.on is true while anything is filtered.
export async function listPage(draw, more = {}) {
    theme();
    const form = $('[data-filters]'), box = $('[data-list]'), status = $('[data-status]'), f = form.elements;
    let at = -1;
    const step = d => { const l = $$('[data-post]').filter(a => a.offsetParent); if (!l.length) return; at = l.indexOf(document.activeElement) >= 0 ? l.indexOf(document.activeElement) + d : at + d; at = Math.min(l.length - 1, Math.max(0, at)); l[at].focus(); l[at].scrollIntoView({ block: 'center' }); };
    shortcuts([['/', 'Search'], ['j', 'Next post'], ['k', 'Previous post'], ['Enter', 'Open the post'], ...GO, ['?', 'Show this list']], { '/': () => { f.q.focus(); f.q.scrollIntoView({ block: 'center' }); }, j: () => step(1), k: () => step(-1) });
    form.addEventListener('submit', e => e.preventDefault());

    let all;
    try {
        const none = () => [];
        const [posts, likes, views] = await Promise.all([
            get('posts?select=id,slug,title,excerpt,tags,created_at,image_url,content_md&is_published=eq.true&order=created_at.desc'),
            get('post_likes?select=post_id').catch(none), get('blog_post_analytics?select=id,total_views').catch(none)]);
        const seen = Object.fromEntries(views.map(v => [v.id, v.total_views || 0])), hearts = {};
        likes.forEach(l => { hearts[l.post_id] = (hearts[l.post_id] || 0) + 1; });
        all = posts.map(p => Object.assign(dress(p), { likes: hearts[p.id] || 0, views: seen[p.id] || 0 }));
    } catch (err) {
        console.warn(err); root.classList.add('ready', 'failed'); form.hidden = true; box.innerHTML = oops('The posts didn’t load'); status.textContent = ''; return;
    }

    const counts = {}, months = {};
    all.forEach(p => { p.tags.forEach(t => { counts[t] = (counts[t] || 0) + 1; }); const m = p.created_at.slice(0, 7); months[m] = (months[m] || 0) + 1; });
    const topics = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || topic(a).localeCompare(topic(b)));
    f.tag.insertAdjacentHTML('beforeend', topics.map(t => `<option value="${esc(t)}">${esc(topic(t))} (${counts[t]})</option>`).join(''));
    f.date.insertAdjacentHTML('beforeend', Object.keys(months).sort().reverse().map(m => `<option value="${m}">${day(m + '-01', { month: 'long', year: 'numeric' })} (${months[m]})</option>`).join(''));

    const url = new URLSearchParams(location.search), fields = ['q', 'tag', 'date', 'sort', ...Object.keys(more)].filter(n => f[n]);
    fields.forEach(n => { const v = url.get(n); if (v) f[n].value = n === 'tag' ? v.toLowerCase() : v; if (f[n].value === '' && f[n].tagName === 'SELECT') f[n].selectedIndex = 0; });

    function apply() {
        const s = Object.fromEntries(fields.map(n => [n, f[n].value.trim()])), q = s.q.toLowerCase();
        s.on = Boolean(q || s.tag || s.date || (s.sort && s.sort !== 'recent') || Object.keys(more).some(n => s[n]));
        let list = all.filter(p => (!s.tag || p.tags.includes(s.tag)) && (!s.date || p.created_at.startsWith(s.date))
            && (!q || [p.title, p.name, p.excerpt, p.content_md].some(t => t && t.toLowerCase().includes(q)))
            && Object.keys(more).every(n => !s[n] || more[n](p, s[n])));
        if (s.sort === 'liked') list = [...list].sort((a, b) => b.likes - a.likes);
        const keep = new URLSearchParams(fields.map(n => [n, s[n]]).filter(([n, v]) => v && !(n === 'sort' && v === 'recent')));
        history.replaceState(null, '', location.pathname + (String(keep) ? '?' + keep : ''));
        const about = [s.tag && 'about ' + topic(s.tag), s.date && 'from ' + day(s.date + '-01', { month: 'long', year: 'numeric' }), q && `with “${s.q}”`].filter(Boolean).join(' ');
        status.textContent = s.on ? `${plural(list.length, 'post')}${about ? ' ' + about : ''}` : plural(all.length, 'post');
        $$('[data-clear]', form).forEach(b => { b.hidden = !s.on; });
        root.classList.toggle('filtered', s.on); root.classList.add('ready');
        at = -1;
        if (list.length) draw(list, s, all);
        else box.innerHTML = `<div class="note"><h3>No posts match</h3><p>Try a shorter word, or pick one of these topics.</p><p class="tags">${topics.slice(0, 6).map(tagLink).join('')}</p><p><button type="button" class="btn" data-clear>Show every post</button></p></div>`;
    }
    form.addEventListener('input', apply);
    document.addEventListener('click', e => {
        const t = e.target.closest('[data-tag]'), c = e.target.closest('[data-clear]');
        if (e.ctrlKey || e.metaKey || !(t || c)) return;
        e.preventDefault(); fields.forEach(n => { if (f[n].tagName === 'SELECT') f[n].selectedIndex = 0; else f[n].value = ''; });
        if (t) f.tag.value = t.dataset.tag;
        apply();
        if (c) f.q.focus({ preventScroll: true });
        if (form.getBoundingClientRect().top < 0 || t) form.scrollIntoView({ block: 'start' });
    });
    apply();
}
export const tagLink = t => `<a class="tag" href="${listURL('tag=' + encodeURIComponent(t))}" data-tag="${esc(t)}">${esc(topic(t))}</a>`;
export const figures = p => `<span>${plural(p.views, 'view')}</span><span>${plural(p.likes, 'like')}</span>`;

// --- What a post is made of ------------------------------------------------------
// One rule for headings, used for the list and for the post, so section links match:
// a first heading that repeats the title goes, and the top level left becomes h2.
const slugify = s => s.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
function outline(heads, title) {
    const h = heads.map((x, i) => ({ ...x, drop: i === 0 && x.depth < 3 && x.first && alike(x.text, title) }));
    const top = h.filter(x => !x.drop), shift = top.length && Math.min(...top.map(x => x.depth)) > 2 ? Math.min(...top.map(x => x.depth)) - 2 : 0, used = {};
    top.forEach((x, i) => { const id = slugify(x.text) || 'heading-' + i; used[id] = (used[id] || 0) + 1; x.id = used[id] > 1 ? `${id}-${used[id]}` : id; x.level = Math.max(2, x.depth - shift); });
    return h;
}
const words = s => String(s || '').split(/\s+/).filter(Boolean).length;
const flat = t => t.tokens ? t.tokens.map(flat).join('') : (t.text ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export function sections(p) {
    if (!window.marked) return [];
    const toks = marked.lexer(p.content_md || '').filter(t => t.type !== 'space' && t.type !== 'hr');
    const heads = outline(toks.map((t, i) => ({ t, i })).filter(x => x.t.type === 'heading').map(x => ({ depth: x.t.depth, text: flat(x.t), first: x.i === 0, t: x.t })), p.title);
    const out = [{ name: 'Opening', id: '', blocks: [] }];
    toks.forEach(t => {
        const h = t.type === 'heading' && heads.find(x => x.t === t);
        if (h) { if (!h.drop && h.level === 2) out.push({ name: curl(h.text), id: h.id, blocks: [] }); return; }
        const pics = (t.raw.match(/!\[[^\]]*\]\(|<img\b/g) || []).length;
        const kind = t.type === 'code' ? 'code' : pics && t.type !== 'list' ? 'pic' : t.type === 'table' || t.type === 'list' ? 'list' : 'text';
        out.at(-1).blocks.push({ kind, size: kind === 'pic' ? 45 * pics : Math.max(4, words(t.raw)), lines: t.raw.split('\n').length });
    });
    return out.filter(s => s.blocks.length).map(s => ({ ...s, size: s.blocks.reduce((n, b) => n + b.size, 0) }));
}

// --- The post page ---------------------------------------------------------------
export function clean(md) {
    // Without the cleaner nothing is inserted as HTML; the caller shows plain text instead.
    if (!window.marked || !window.DOMPurify?.isSupported) return null;
    const box = DOMPurify.sanitize(marked.parse(md), { RETURN_DOM: true, USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'select', 'textarea', 'dialog', 'audio', 'video'], FORBID_ATTR: ['style', 'id', 'name', 'class', 'srcset'], ADD_ATTR: [] });
    return box;
}
const LANG = /^language-([\w+#-]+)$/;
function fillBody(body, post) {
    // Code languages are read from the Markdown, because classes are removed while cleaning.
    const langs = []; if (window.marked) marked.walkTokens(marked.lexer(post.content_md || ''), t => { if (t.type === 'code') langs.push((t.lang || '').split(/\s/)[0].toLowerCase()); });
    const box = clean(post.content_md || '');
    body.textContent = '';
    if (!box) { body.classList.add('raw'); body.textContent = post.content_md || ''; return []; }
    body.append(...box.childNodes);

    let raws = 0;
    $$('pre', body).forEach(pre => {
        const code = $('code', pre), lang = code && langs[raws++] || '', wrap = document.createElement('figure');
        wrap.className = 'code'; wrap.innerHTML = `<figcaption><span></span><button type="button"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/></svg><span>Copy</span></button></figcaption>`;
        $('span', wrap).textContent = { js: 'JavaScript', ts: 'TypeScript', bash: 'Terminal', text: 'Text', json: 'JSON', yaml: 'YAML', markdown: 'Markdown', python: 'Python', ruby: 'Ruby' }[lang] || (lang ? topic(lang) : 'Code');
        pre.replaceWith(wrap); wrap.append(pre); pre.tabIndex = 0; pre.setAttribute('aria-label', 'Code');
        if (code && lang && LANG.test('language-' + lang)) code.className = 'language-' + lang;
        const b = $('button', wrap);
        b.addEventListener('click', async () => { if (await copy(pre.textContent, 'Code copied')) { $('span', b).textContent = 'Copied'; setTimeout(() => { $('span', b).textContent = 'Copy'; }, 1800); } });
    });
    $$('table', body).forEach(t => { const w = document.createElement('div'); w.className = 'table'; w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Table'); t.replaceWith(w); w.append(t); });
    $$('a[href]', body).forEach(a => { if (a.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
    $$('img', body).forEach(img => {
        img.loading = 'lazy'; img.decoding = 'async';
        if (!img.alt || /^\d+-?\w*\.\w+$|\.(png|jpe?g|webp|gif)$/i.test(img.alt)) img.alt = 'Picture from this post';
        img.addEventListener('error', () => { const s = document.createElement('span'); s.className = 'gone'; s.textContent = `This picture isn’t available: ${img.alt}`; img.replaceWith(s); });
    });

    // A quote or paragraph that opens with a bold “Note”, “Tip” or similar becomes a call-out.
    $$(':scope > blockquote, :scope > p', body).forEach(el => {
        const first = el.tagName === 'P' ? el : $('p', el), b = first?.firstElementChild, w = b?.tagName === 'STRONG' && first.textContent.trim().startsWith(b.textContent.trim()) ? b.textContent.toLowerCase() : '';
        const kind = /warning|careful|important|never|don.t/.test(w) ? 'warn' : /tip|trick/.test(w) ? 'tip' : /note|catch|remember|heads.up|worth knowing/.test(w) ? 'note' : el.tagName === 'BLOCKQUOTE' && w ? 'note' : '';
        if (!kind) return;
        const a = document.createElement('aside'); a.className = 'call ' + kind; a.append(...(el.tagName === 'P' ? [el.cloneNode(true)] : el.childNodes)); el.replaceWith(a);
    });
    const heads = $$(':scope > :is(h1,h2,h3,h4)', body);
    const plan = outline(heads.map(h => ({ depth: +h.tagName[1], text: h.textContent, first: h === body.firstElementChild })), post.title);
    const toc = [];
    heads.forEach((h, i) => {
        const x = plan[i]; if (x.drop) return h.remove();
        const n = document.createElement('h' + Math.min(4, x.level)); n.id = x.id; n.tabIndex = -1; n.append(...h.childNodes); h.replaceWith(n);
        if (x.level < 4) toc.push({ id: x.id, level: x.level, name: curl(n.textContent.trim()), el: n });
    });

    // Curly quotes everywhere except code, carrying the last letter across bold and links.
    const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT); let last = '', block = null;
    while (walk.nextNode()) {
        const n = walk.currentNode, el = n.parentElement, b = el.closest('p,li,td,th,h2,h3,h4,blockquote,figure');
        if (b !== block) { block = b; last = ''; }
        if (!el.closest('code,pre,kbd')) n.data = curl(n.data, last);
        last = n.data.at(-1) || last;
    }
    toc.forEach(t => {
        const a = document.createElement('a'); a.href = '#' + t.id; a.className = 'anchor'; a.setAttribute('aria-label', 'Copy a link to this section'); a.textContent = '#'; t.el.append(a);
        a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', '#' + t.id); copy(location.href, 'Link to this section copied'); });
    });
    if ($('code[class]', body)) {
        const s = document.createElement('script'); s.src = HLJS[0]; s.integrity = HLJS[1]; s.crossOrigin = 'anonymous';
        s.onload = () => $$('code[class]', body).forEach(c => { if (hljs.getLanguage(c.className.replace('language-', ''))) hljs.highlightElement(c); });
        document.head.append(s);
    }
    return toc;
}

function tellSearchEngines(post, slug) {
    const site = 'Shalom Karr', title = (post.seo_title || `${post.title} · ${site}`).slice(0, 70);
    const desc = (post.seo_description || post.excerpt || plain(post.content_md)).replace(/\s+/g, ' ').trim().slice(0, 200);
    const link = 'https://shalomkarr.com/blog/post/' + encodeURIComponent(slug), image = post.image_url || 'https://shalomkarr.com/img/ShalomProfessional.jpg';
    document.title = title;
    const set = (id, v, at = 'content') => $('#seo-' + id)?.setAttribute(at, v);
    set('canonical', link, 'href'); set('og-url', link); ['og-title', 'tw-title'].forEach(i => set(i, title)); ['description', 'og-description', 'tw-description'].forEach(i => set(i, desc)); ['og-image', 'tw-image'].forEach(i => set(i, image));
    $('#seo-jsonld').textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: desc, image, mainEntityOfPage: link, datePublished: post.created_at, dateModified: post.updated_at || post.created_at, author: { '@type': 'Person', name: site, url: 'https://shalomkarr.com/' }, publisher: { '@type': 'Organization', name: site, logo: { '@type': 'ImageObject', url: 'https://shalomkarr.com/img/ShalomProfessional.jpg' } }, keywords: post.tags.join(', ') || undefined });
    return link;
}

function related(post, all, skip) {
    const count = {}; all.forEach(p => p.tags.forEach(t => { count[t] = (count[t] || 0) + 1; }));
    const score = p => p.tags.filter(t => post.tags.includes(t)).reduce((n, t) => n + 1 / count[t], 0);
    return all.filter(p => p.slug !== post.slug && !skip.includes(p)).map(p => [score(p), p]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
}

// ready({ post, all, toc, related, body }) adds what one option needs on top of the shared parts.
export async function postPage(ready) {
    theme();
    const main = $('main'), body = $('[data-body]');
    let slug = location.pathname.match(/^\/blog\/post\/([^/?#]+)/)?.[1];
    try { slug = slug ? decodeURIComponent(slug) : new URLSearchParams(location.search).get('slug'); } catch { slug = null; }
    let older, newer;
    const go = p => { if (p) location.href = postURL(p.slug); };
    shortcuts([['j', 'Older post'], ['k', 'Newer post'], ['l', 'Like this post'], ['t', 'Back to the top'], ['Esc', 'Back to all posts'], ...GO, ['?', 'Show this list']], { j: () => go(older), k: () => go(newer), l: () => $('[data-like]')?.click(), t: () => scrollTo({ top: 0 }), Escape: () => { if (!$('.nav.open')) location.href = listURL(); } });

    const missing = () => { document.title = 'Post not found · Shalom Karr'; main.innerHTML = `<div class="note wide"><h1>This post isn’t here</h1><p>It may have been moved or taken down.</p><p><a class="btn" href="${listURL()}">See all posts</a></p></div>`; root.classList.add('ready'); };
    if (!slug) return missing();
    let post, all;
    try {
        [[post], all] = await Promise.all([get('posts?select=*&is_published=eq.true&limit=1&slug=eq.' + encodeURIComponent(slug)), get('posts?select=id,slug,title,excerpt,tags,created_at,image_url,content_md&is_published=eq.true&order=created_at.desc')]);
    } catch (err) { console.warn(err); main.innerHTML = oops('This post didn’t load', `<a class="btn line" href="${listURL()}">See all posts</a>`); root.classList.add('ready'); return; }
    if (!post) return missing();
    dress(post); all.forEach(dress);
    const link = tellSearchEngines(post, slug), put = (s, h) => $$(`[data-${s}]`).forEach(el => { el.innerHTML = h; });

    put('title', esc(post.name));
    put('blurb', esc(post.blurb));
    put('date', `<time datetime="${esc(post.created_at)}">${day(post.created_at)}</time>`);
    put('minutes', `${post.minutes} min read`);
    put('tags', post.tags.map(tagLink).join(''));
    const toc = fillBody(body, post);

    const at = all.findIndex(p => p.slug === post.slug);
    older = all[at + 1]; newer = at > 0 ? all[at - 1] : null;
    const near = (p, w) => p ? `<a href="${postURL(p.slug)}"><small>${w} post</small><strong>${esc(p.name)}</strong></a>` : '';
    put('near', near(older, 'Older') + near(newer, 'Newer'));
    const rel = related(post, all, [older, newer]);

    $$('[data-toc]').forEach(el => {
        if (toc.length < 2) { el.hidden = true; return; }
        $('ul', el).innerHTML = toc.filter(t => t.level < 4).map(t => `<li class="l${t.level}"><a href="#${t.id}">${esc(t.name)}</a></li>`).join('');
    });
    const jump = $$('[data-toc] a, .rail a');
    $$('[data-share]').forEach(b => b.addEventListener('click', () => copy(link, 'Link copied')));

    // Likes and views are shown as they are. In these previews a like is never sent.
    let likes = 0, liked = false;
    const heart = () => $$('[data-like]').forEach(b => { b.setAttribute('aria-pressed', liked); $('span', b).textContent = plural(likes + liked, 'like'); });
    $$('[data-like]').forEach(b => b.addEventListener('click', () => { liked = !liked; heart(); if (liked) toast('Liked. This is a preview, so it isn’t saved.'); }));
    heart();
    get('post_likes?select=id&post_id=eq.' + post.id).then(r => { likes = r.length; heart(); }).catch(() => {});
    get('blog_post_analytics?select=total_views&id=eq.' + post.id).then(([v]) => put('views', plural(v?.total_views || 0, 'view'))).catch(() => {});

    const extra = ready({ post, all, toc, related: rel, body }) || {};
    root.classList.add('ready');

    const links = [...new Set([...jump, ...$$('[data-toc] a, .rail a')])];
    let queued = false;
    const track = () => {
        queued = false;
        const r = body.getBoundingClientRect(), done = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / Math.max(1, r.height)));
        root.style.setProperty('--read-done', done.toFixed(4));
        const left = Math.ceil(post.minutes * (1 - done));
        $$('[data-left]').forEach(el => { const s = done >= .99 ? 'Finished' : `${left} min left`; if (el.textContent !== s) el.textContent = s; });
        const now = toc.filter(t => t.el.offsetParent && t.el.getBoundingClientRect().top < 160).at(-1);
        links.forEach(a => { if (now && a.hash === '#' + now.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        extra.track?.(done, now);
    };
    const soon = () => { if (!queued) { queued = true; requestAnimationFrame(track); } };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); new ResizeObserver(soon).observe(body);
    track();
    const start = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (start) start.scrollIntoView();
}
// A contents list is open where there is room beside the text and folded where there isn't.
export function foldBelow(px, el = $('details[data-toc]')) {
    const m = matchMedia(`(max-width:${px}px)`), set = () => { el.open = !m.matches; };
    set(); m.addEventListener('change', set);
    el.addEventListener('click', e => { if (m.matches && e.target.closest('a')) el.open = false; });
}
