// Posts: reads them, filters them, and renders one safely. Copied from option A and trimmed.
// Read only: this file only ever sends GET requests, and it never loads the trackers.
import { cast } from './scenes.js';
const API = 'https://qvoxpfigbukidlmshiei.supabase.co/rest/v1/';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2b3hwZmlnYnVraWRsbXNoaWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyOTM2OTEsImV4cCI6MjA2NTg2OTY5MX0.CEbyeIw6QiMxbLBhU7x7Re7SL_unWJMyaJQPS9y-k60';
const LIVE = location.pathname.startsWith('/blog/');
const HLJS = ['https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.8.0/highlight.min.js', 'sha384-g4mRvs7AO0/Ol5LxcGyz4Doe21pVhGNnC3EQw5shw+z+aXDN86HqUdwXWO+Gz2zI'];

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const postURL = slug => (LIVE ? '/blog/post/' : 'post.html?slug=') + encodeURIComponent(slug);
export const listURL = q => (LIVE ? '/blog/' : 'index.html') + (q ? '?' + q : '');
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
export function alike(a, b) {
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

export function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('p'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    requestAnimationFrame(() => { t.textContent = msg; t.classList.add('on'); });
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
}
export const copy = (text, msg) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => { toast(msg); return true; }, () => { toast('Your browser didn’t allow copying'); return false; });

export const oops = (what, link) => `<div class="note" role="alert"><h2>${what}</h2><p>Check your connection, then try again.</p><p><button type="button" class="btn" onclick="location.reload()">Try again</button>${link || ''}</p></div>`;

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
function clean(md) {
    // Without the cleaner nothing is inserted as HTML; the caller shows plain text instead.
    if (!window.marked || !window.DOMPurify?.isSupported) return null;
    const box = DOMPurify.sanitize(marked.parse(md), { RETURN_DOM: true, USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'select', 'textarea', 'dialog', 'audio', 'video'], FORBID_ATTR: ['style', 'id', 'name', 'class', 'srcset'], ADD_ATTR: [] });
    return box;
}
const LANG = /^language-([\w+#-]+)$/;
export function fillBody(body, post) {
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

export function tellSearchEngines(post, slug) {
    const site = 'Shalom Karr', title = (post.seo_title || `${post.title} · ${site}`).slice(0, 70);
    const desc = (post.seo_description || post.excerpt || plain(post.content_md)).replace(/\s+/g, ' ').trim().slice(0, 200);
    const link = 'https://shalomkarr.com/blog/post/' + encodeURIComponent(slug), image = post.image_url || 'https://shalomkarr.com/img/ShalomProfessional.jpg';
    document.title = title;
    const set = (id, v, at = 'content') => $('#seo-' + id)?.setAttribute(at, v);
    set('canonical', link, 'href'); set('og-url', link); ['og-title', 'tw-title'].forEach(i => set(i, title)); ['description', 'og-description', 'tw-description'].forEach(i => set(i, desc)); ['og-image', 'tw-image'].forEach(i => set(i, image));
    $('#seo-jsonld').textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: desc, image, mainEntityOfPage: link, datePublished: post.created_at, dateModified: post.updated_at || post.created_at, author: { '@type': 'Person', name: site, url: 'https://shalomkarr.com/' }, publisher: { '@type': 'Organization', name: site, logo: { '@type': 'ImageObject', url: 'https://shalomkarr.com/img/ShalomProfessional.jpg' } }, keywords: post.tags.join(', ') || undefined });
    return link;
}

export function related(post, all, skip) {
    const count = {}; all.forEach(p => p.tags.forEach(t => { count[t] = (count[t] || 0) + 1; }));
    const score = p => p.tags.filter(t => post.tags.includes(t)).reduce((n, t) => n + 1 / count[t], 0);
    return all.filter(p => p.slug !== post.slug && !skip.includes(p)).map(p => [score(p), p]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
}


export const tagLink = t => `<a class="tag" href="${listURL('tag=' + encodeURIComponent(t))}" data-tag="${esc(t)}">${esc(topic(t))}</a>`;

// Every page needs the same list to choose the same scenes, so it is kept for the visit.
// That also lets the next page draw its picture before the first paint, which is what makes a scene grow into its article.
const BOX = 'gallery-drive-1';
export const kept = () => { try { const l = JSON.parse(sessionStorage.getItem(BOX)); return Array.isArray(l) && l.length ? l : null; } catch { return null; } };
export async function load() {
    const none = () => [];
    const [posts, likes, views] = await Promise.all([
        get('posts?select=id,slug,title,excerpt,tags,created_at,image_url,content_md&is_published=eq.true&order=created_at.desc'),
        get('post_likes?select=post_id').catch(none), get('blog_post_analytics?select=id,total_views').catch(none)]);
    const seen = Object.fromEntries(views.map(v => [v.id, v.total_views || 0])), hearts = {};
    likes.forEach(l => { hearts[l.post_id] = (hearts[l.post_id] || 0) + 1; });
    const all = cast(posts.map(p => Object.assign(dress(p), { likes: hearts[p.id] || 0, views: seen[p.id] || 0 })));
    try { sessionStorage.setItem(BOX, JSON.stringify(all.map(({ content_md, excerpt, seo_title, seo_description, ...p }) => p))); } catch { /* private window */ }
    return all;
}
