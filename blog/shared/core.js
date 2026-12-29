// What every look of the blog shares in the browser: reading posts, cleaning them, likes, view counts and the contact form.
// A look decides how things are drawn; it never talks to the database or the mail service itself.
import { esc, curl, topic, dress, outline, canonical } from './page.js';
export * from './page.js';

const API = 'https://qvoxpfigbukidlmshiei.supabase.co/rest/v1/';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2b3hwZmlnYnVraWRsbXNoaWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyOTM2OTEsImV4cCI6MjA2NTg2OTY5MX0.CEbyeIw6QiMxbLBhU7x7Re7SL_unWJMyaJQPS9y-k60';
const HEAD = { apikey: KEY, Authorization: 'Bearer ' + KEY };
// Likes, view counts, tracking and messages are only ever sent from the real site.
export const LIVE = /^(www\.)?shalomkarr\.com$/.test(location.hostname);
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const root = document.documentElement;
const look = window.blogLook || { link: h => h };
export const go = href => { location.href = look.link(href); };
// The local preview has no server functions, so posts open at post.html there.
export const postURL = slug => (LOCAL ? '/blog/post.html?slug=' : '/blog/post/') + encodeURIComponent(slug);
export const listURL = q => '/blog/' + (q ? '?' + q : '');
const store = { get(k, s) { try { return (s || localStorage).getItem(k); } catch { return null; } }, set(k, v, s) { try { (s || localStorage).setItem(k, v); } catch { /* storage is blocked */ } } };

export async function get(path) {
    const r = await fetch(API + path, { headers: HEAD, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('Blog database answered ' + r.status);
    return r.json();
}
async function count(path) {
    const r = await fetch(API + path, { method: 'HEAD', headers: { ...HEAD, Prefer: 'count=exact' }, signal: AbortSignal.timeout(20000) });
    return +(r.headers.get('content-range') || '').split('/')[1] || 0;
}
async function write(method, path, body, more = {}) {
    if (!LIVE) throw new Error('Nothing is written outside shalomkarr.com');
    const { headers, ...rest } = more, r = await fetch(API + path, { method, headers: { ...HEAD, 'Content-Type': 'application/json', Prefer: 'return=minimal', ...headers }, body: body && JSON.stringify(body), ...rest });
    if (!r.ok) throw new Error('Blog database answered ' + r.status);
    return r;
}
const inStore = (k, make, s) => { let v = store.get(k, s); if (!v) { v = make(); store.set(k, v, s); } return v; };
const reader = () => inStore('blog_fingerprint', () => {
    const raw = navigator.userAgent + screen.width + screen.height + (Intl.DateTimeFormat().resolvedOptions().timeZone || ''); let h = 0;
    for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
    return 'fp_' + Math.abs(h).toString(36) + '_' + Date.now().toString(36);
});

// --- The list of posts ------------------------------------------------------------------
const LIST = 'posts?select=id,slug,title,excerpt,tags,created_at,image_url&is_published=eq.true&order=created_at.desc';
// Titles come first so the page can be drawn at once. more('text') follows when the full texts (search, reading time)
// are in, and more('counts') when likes and views are.
export async function loadList(first, more = () => {}) {
    const text = get('posts?select=id,content_md&is_published=eq.true').catch(() => []), none = () => [];
    const likes = get('post_likes?select=post_id').catch(none), views = get('blog_post_analytics?select=id,total_views').catch(none);
    const all = (await get(LIST)).map(dress), by = Object.fromEntries(all.map(p => [p.id, p]));
    all.forEach(p => { p.likes = p.views = 0; });
    first(all);
    text.then(rows => { rows.forEach(r => { if (by[r.id]) { by[r.id].content_md = r.content_md || ''; dress(by[r.id]); } }); more('text'); });
    Promise.all([likes, views]).then(([l, v]) => { l.forEach(x => { if (by[x.post_id]) by[x.post_id].likes++; }); v.forEach(x => { if (by[x.id]) by[x.id].views = x.total_views || 0; }); more('counts'); });
}
export function pick(all, { q = '', tag = '', date = '', sort = '' }) {
    q = q.trim().toLowerCase(); tag = tag.toLowerCase();
    const list = all.filter(p => (!tag || p.tags.includes(tag)) && (!date || p.created_at.startsWith(date)) && (!q || [p.title, p.name, p.excerpt, p.content_md].some(t => t && t.toLowerCase().includes(q))));
    const by = { liked: (a, b) => b.likes - a.likes, old: (a, b) => a.created_at < b.created_at ? -1 : 1, short: (a, b) => a.minutes - b.minutes }[sort];
    return by ? list.sort(by) : list;
}
export function tally(all) {
    const tags = {}, months = {};
    all.forEach(p => { p.tags.forEach(t => { tags[t] = (tags[t] || 0) + 1; }); const m = p.created_at.slice(0, 7); months[m] = (months[m] || 0) + 1; });
    return { tags: Object.entries(tags).sort((a, b) => b[1] - a[1] || topic(a[0]).localeCompare(topic(b[0]))), months: Object.entries(months).sort().reverse() };
}

// --- One post -----------------------------------------------------------------------------
// draw: { post(post, link), missing(), failed(), around({ older, newer, related, all }) }
export async function openPost(draw) {
    const m = location.pathname.match(/^\/blog\/post\/([^/?#]+)/); let slug;
    try { slug = m ? decodeURIComponent(m[1]) : new URLSearchParams(location.search).get('slug'); } catch { slug = null; }
    if (!slug) return draw.missing();
    let post; const ready = $('#post-data'), rest = get(LIST).catch(() => []);
    if (ready) post = JSON.parse(ready.textContent);
    else try { [post] = await get('posts?select=id,slug,title,excerpt,tags,created_at,updated_at,image_url,seo_title,seo_description,content_md&is_published=eq.true&limit=1&slug=eq.' + encodeURIComponent(slug)); } catch (e) { console.warn(e); return draw.failed(); }
    if (!post) return draw.missing();
    dress(post); post.content_md ??= '';
    draw.post(post, canonical(post.slug));
    trackView(post); track();
    const all = (await rest).map(dress), at = all.findIndex(p => p.slug === post.slug); if (at < 0) return;
    const older = all[at + 1], newer = all[at - 1], n = {}; all.forEach(p => p.tags.forEach(t => { n[t] = (n[t] || 0) + 1; }));
    const score = p => p.tags.filter(t => post.tags.includes(t)).reduce((s, t) => s + 1 / n[t], 0);
    draw.around({ older, newer, all, related: all.filter((p, i) => Math.abs(i - at) > 1).map(p => [score(p), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]) });
}

export function clean(md) {
    // Without the cleaner nothing from a post is inserted as HTML.
    if (!window.marked || !window.DOMPurify?.isSupported) return null;
    return DOMPurify.sanitize(marked.parse(md), { RETURN_DOM: true, USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'select', 'textarea', 'dialog', 'audio', 'video'], FORBID_ATTR: ['style', 'id', 'name', 'class', 'srcset'] });
}
const HLJS = ['https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.8.0/highlight.min.js', 'sha384-g4mRvs7AO0/Ol5LxcGyz4Doe21pVhGNnC3EQw5shw+z+aXDN86HqUdwXWO+Gz2zI'];
const LANGS = { js: 'JavaScript', ts: 'TypeScript', bash: 'Terminal', text: 'Text', json: 'JSON', yaml: 'YAML', markdown: 'Markdown', python: 'Python', ruby: 'Ruby' };
// Fills body with the cleaned post and returns its contents list. codeBox(pre, name, language) wraps one code block and
// returns its copy button; callouts turns “Note:” paragraphs into <aside class="call">.
export function fillBody(body, post, { codeBox, anchor = 'anchor', callouts = false }) {
    // Code languages are read from the Markdown, because classes are removed while cleaning.
    const langs = []; if (window.marked) marked.walkTokens(marked.lexer(post.content_md), t => { if (t.type === 'code') langs.push((t.lang || '').split(/\s/)[0].toLowerCase()); });
    const box = clean(post.content_md);
    if (!box) { if (!body.childElementCount || body.dataset.wait !== undefined) { body.classList.add('raw'); body.textContent = post.content_md; } return []; }
    body.textContent = ''; body.append(...box.childNodes);

    let n = 0;
    $$('pre', body).forEach(pre => {
        const code = $('code', pre), lang = code && langs[n++] || ''; pre.tabIndex = 0; pre.setAttribute('aria-label', 'Code');
        if (code && /^[\w+#-]+$/.test(lang)) code.className = 'language-' + lang;
        const b = codeBox(pre, LANGS[lang] || (lang ? topic(lang) : 'Code'), lang), was = b.innerHTML;
        b.addEventListener('click', async () => { if (await copy(pre.textContent, 'Code copied')) { b.lastElementChild.textContent = 'Copied'; setTimeout(() => { b.innerHTML = was; }, 1800); } });
    });
    $$('table', body).forEach(t => { const w = document.createElement('div'); w.className = 'table'; w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Table'); t.replaceWith(w); w.append(t); });
    $$('a[href]', body).forEach(a => { if (a.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
    $$('img', body).forEach(img => {
        img.loading = 'lazy'; img.decoding = 'async';
        if (!img.alt || /^\d+-?\w*\.\w+$|\.(png|jpe?g|webp|gif)$/i.test(img.alt)) img.alt = 'Picture from this post';
        img.addEventListener('error', () => { const s = document.createElement('span'); s.className = 'gone'; s.textContent = `This picture isn’t available: ${img.alt}`; img.replaceWith(s); });
    });
    if (callouts) $$(':scope > blockquote, :scope > p', body).forEach(el => {
        const first = el.tagName === 'P' ? el : $('p', el), b = first?.firstElementChild, w = b?.tagName === 'STRONG' && first.textContent.trim().startsWith(b.textContent.trim()) ? b.textContent.toLowerCase() : '';
        const kind = /warning|careful|important|never|don.t/.test(w) ? 'warn' : /tip|trick/.test(w) ? 'tip' : /note|catch|remember|heads.up|worth knowing/.test(w) || (el.tagName === 'BLOCKQUOTE' && w) ? 'note' : '';
        if (!kind) return;
        const a = document.createElement('aside'); a.className = 'call ' + kind; a.append(...(el.tagName === 'P' ? [el.cloneNode(true)] : el.childNodes)); el.replaceWith(a);
    });

    const heads = $$(':scope > :is(h1,h2,h3,h4)', body), toc = [];
    const plan = outline(heads.map(h => ({ depth: +h.tagName[1], text: h.textContent, first: h === body.firstElementChild })), post.title);
    heads.forEach((h, i) => {
        const x = plan[i]; if (x.drop) return h.remove();
        const e = document.createElement('h' + Math.min(4, x.level)); e.id = x.id; e.tabIndex = -1; e.append(...h.childNodes); h.replaceWith(e);
        if (x.level < 4) toc.push({ id: x.id, level: x.level, name: curl(e.textContent.trim()), el: e });
    });
    // Curly quotes everywhere except code, carrying the last letter across bold and links.
    const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT); let last = '', block = null;
    while (walk.nextNode()) {
        const t = walk.currentNode, el = t.parentElement, b = el.closest('p,li,td,th,h2,h3,h4,blockquote,figure');
        if (b !== block) { block = b; last = ''; }
        if (!el.closest('code,pre,kbd')) t.data = curl(t.data, last);
        last = t.data.at(-1) || last;
    }
    toc.forEach(t => {
        const a = document.createElement('a'); a.href = '#' + t.id; a.className = anchor; a.setAttribute('aria-label', 'Copy a link to this section'); a.textContent = '#'; t.el.append(a);
        a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', '#' + t.id); copy(canonical(post.slug) + '#' + t.id, 'Link to this section copied'); t.el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
    });
    if ($('code[class]', body)) {
        const s = document.createElement('script'); s.src = HLJS[0]; s.integrity = HLJS[1]; s.crossOrigin = 'anonymous';
        s.onload = () => $$('code[class]', body).forEach(c => { if (hljs.getLanguage(c.className.replace('language-', ''))) hljs.highlightElement(c); });
        document.head.append(s);
    }
    const start = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (start) start.scrollIntoView({ behavior: 'instant' });
    return toc;
}
// Calls back while the reader scrolls: how much is read (0 to 1) and which section is on screen.
export function onRead(body, toc, back) {
    let queued = false;
    const run = () => {
        queued = false; const r = body.getBoundingClientRect(), done = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / Math.max(1, r.height)));
        back(done, toc.filter(t => t.el.getBoundingClientRect().top < 160).at(-1));
    }, soon = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); new ResizeObserver(soon).observe(body); run();
}

// --- Likes and views ------------------------------------------------------------------------
// show(number of likes, liked by this reader). Returns the function a like button calls.
export function likes(post, show) {
    let n = 0, liked = false, busy = false; const fp = LIVE ? reader() : store.get('blog_fingerprint'), mine = `post_likes?post_id=eq.${post.id}&fingerprint=eq.${encodeURIComponent(fp || '')}`;
    show(n, liked);
    Promise.all([count('post_likes?select=id&post_id=eq.' + post.id), fp ? get(mine + '&select=id') : []]).then(([c, m]) => { if (!busy) { n = c; liked = m.length > 0; show(n, liked); } }).catch(() => {});
    return async () => {
        if (busy) return; busy = true; liked = !liked; n = Math.max(0, n + (liked ? 1 : -1)); show(n, liked);
        if (!LIVE) { busy = false; if (liked) toast('Liked. This is a preview, so it isn’t saved.'); return; }
        try { await (liked ? write('POST', 'post_likes', { post_id: post.id, fingerprint: fp }) : write('DELETE', mine)); }
        catch (e) { console.warn(e); liked = !liked; n = Math.max(0, n + (liked ? 1 : -1)); show(n, liked); toast('That didn’t save. Please try again.'); }
        busy = false;
    };
}
export const views = post => get('blog_post_analytics?select=total_views&id=eq.' + post.id).then(([v]) => v?.total_views || 0);
// Changing the look reloads the page. That is still the same visit, so it must not be counted twice.
const switched = (() => { try { const s = sessionStorage.getItem('blog_switched'); sessionStorage.removeItem('blog_switched'); return s === '1'; } catch { return false; } })();

// One row per visit to a post: visible time and scroll depth, saved every 15 seconds and when the reader leaves.
async function trackView(post) {
    if (!LIVE) return;
    let was = null; try { was = switched && JSON.parse(sessionStorage.getItem('blog_view')); } catch { /* start a new row */ }
    let view = was && was.post === post.id ? was : null;
    if (!view) {
        const ua = navigator.userAgent, w = innerWidth || 1024;
        try {
            const r = await write('POST', 'blog_post_views?select=id', {
                post_id: post.id, post_slug: post.slug, fingerprint: reader(), ip_address: null, user_agent: ua, referrer: document.referrer || '', view_duration_seconds: 0,
                session_id: inStore('blog_session_id', () => 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36), sessionStorageOrNone()),
                device_type: /Mobi|Android|iPhone/.test(ua) || w < 640 ? 'mobile' : /iPad|Tablet/.test(ua) || w < 1024 ? 'tablet' : 'desktop',
                screen_width: screen.width || w, screen_height: screen.height || innerHeight || null
            }, { headers: { Prefer: 'return=representation', Accept: 'application/vnd.pgrst.object+json' } });
            view = { post: post.id, id: (await r.json()).id, seconds: 0, depth: 0 };
        } catch (e) { console.warn(e); return; }
        fetch('https://api.ipify.org?format=json').then(r => r.ok ? r.json() : null).then(j => j?.ip && write('PATCH', 'blog_post_views?id=eq.' + view.id, { ip_address: j.ip })).catch(() => {});
    }
    let last = Date.now();
    const depth = () => { const h = root.scrollHeight - root.clientHeight; view.depth = Math.max(view.depth, h > 0 ? Math.min(100, Math.round(root.scrollTop / h * 100)) : 0); };
    const time = () => { const now = Date.now(); if (document.visibilityState === 'visible') view.seconds += (now - last) / 1000; last = now; };
    const save = keepalive => { store.set('blog_view', JSON.stringify(view), sessionStorageOrNone()); return write('PATCH', 'blog_post_views?id=eq.' + view.id, { view_duration_seconds: Math.round(view.seconds), scroll_depth_percent: view.depth, updated_at: new Date().toISOString() }, { keepalive }).catch(() => {}); };
    addEventListener('scroll', depth, { passive: true });
    setInterval(time, 1000); setInterval(() => { if (document.visibilityState === 'visible') save(false); }, 15000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { view.seconds += (Date.now() - last) / 1000; save(true); } last = Date.now(); });
    addEventListener('pagehide', () => { time(); save(true); });
}
function sessionStorageOrNone() { try { return sessionStorage; } catch { return { getItem: () => null, setItem() {} }; } }
// The site's own page statistics, as on the service and work pages.
export function track() { if (LIVE && !switched) import('/analytics.js').then(m => m.initAnalytics()).catch(() => {}); }

// --- The contact form -------------------------------------------------------------------------
const MAIL = ['https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js', 'sha384-SALc35EccAf6RzGw4iNsyj7kTPr33K7RoGzYu+7heZhT8s0GZouafRiCg1qy44AS'];
const mailer = () => new Promise((ok, no) => { if (window.emailjs) return ok(window.emailjs); const s = document.createElement('script'); s.src = MAIL[0]; s.integrity = MAIL[1]; s.crossOrigin = 'anonymous'; s.onload = () => ok(window.emailjs); s.onerror = () => { s.remove(); no(new Error('The mail script didn’t load')); }; document.head.append(s); });
export const SENT = 'Message sent! I’ll get back to you soon.', FAILED = 'Failed to send message. Please try again or email me directly.', PREVIEW = 'This is a preview, so nothing was sent. To reach me now, email shalomkarr@gmail.com.';
// Sends one message and says how it went: 'sent', 'failed' or, outside the real site, 'preview'.
export async function sendMessage({ name, email, subject, message }) {
    if (!LIVE) return 'preview';
    try {
        const m = await mailer(); m.init('6XAGlx_tFQG41xPB3');
        await m.send('service_wcrrkbp', 'template_qgcjka4', { from_name: name, from_email: email, subject, message });
    } catch (e) { console.error('EmailJS error:', e); return 'failed'; }
    await write('POST', 'contact_messages', { name, email, subject, message }).catch(e => console.error('Supabase insert error:', e));
    return 'sent';
}

// --- Theme, messages, keys -----------------------------------------------------------------------
export function theme(after = () => {}) {
    const buttons = $$('[data-theme-button]'), show = () => { const dark = root.dataset.theme === 'dark'; buttons.forEach(b => { const s = $('span', b); if (s) s.textContent = dark ? 'Light' : 'Dark'; b.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} colors`); }); after(dark); };
    buttons.forEach(b => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; root.classList.toggle('dark', t === 'dark'); store.set('theme', t); show(); }));
    addEventListener('pageshow', e => { if (e.persisted) show(); }); show();
}
export function toast(msg) {
    let t = $('#toast'); if (!t) { t = document.createElement('p'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    requestAnimationFrame(() => { t.textContent = msg; t.classList.add('on'); }); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
}
export const copy = (text, msg) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => { toast(msg); return true; }, () => { toast('Your browser didn’t allow copying'); return false; });
// One-letter shortcuts, ignored while typing. g then h, a, c or g goes to a page or to the top.
export function onKeys(keys) {
    let g = 0; const to = { h: '/', c: '/blog/contact/', a: '/blog/about/' };
    addEventListener('keydown', e => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return;
        if (e.target.closest?.('input,select,textarea,[contenteditable]')) { if (e.key === 'Escape') e.target.blur(); return; }
        if (Date.now() - g < 1200) { g = 0; if (to[e.key]) return go(to[e.key]); if (e.key === 'g') return scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }
        if (e.key === 'g') { g = Date.now(); return; }
        if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
    });
}
