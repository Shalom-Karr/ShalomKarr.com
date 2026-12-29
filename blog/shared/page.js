// Text and data helpers with no browser in them: the blog's pages and the server function use the same ones.
export const SITE = 'https://shalomkarr.com', PERSON = { '@id': SITE + '/#person' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const json = o => JSON.stringify(o).replace(/[<\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
export const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
export const day = (iso, o = { month: 'long', day: 'numeric', year: 'numeric' }) => new Date(iso).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
export function curl(s, prev = '') {
    return String(s ?? '').replace(/["']/g, (q, i, all) => {
        const before = i ? all[i - 1] : prev, open = !before || /[\s([{—–/“‘]/.test(before);
        if (q === '"') return open ? '“' : '”';
        return open && !/^'(\d\d|tis|em)\b/.test(all.slice(i, i + 5)) ? '‘' : '’';
    });
}
const NAMES = { ai: 'AI', api: 'APIs', css: 'CSS', html: 'HTML', sql: 'SQL', seo: 'SEO', sms: 'SMS', pwa: 'PWA', svg: 'SVG', gcp: 'Google Cloud', mlb: 'MLB', bbcode: 'BBCode', groupme: 'GroupMe', github: 'GitHub', 'github-pages': 'GitHub Pages', javascript: 'JavaScript', 'vanilla-js': 'Plain JavaScript', 'apps-script': 'Apps Script', vscode: 'VS Code', nodejs: 'Node.js', 'three-js': 'three.js', ffmpeg: 'FFmpeg', 'ux-design': 'UX design', 'google-cloud': 'Google Cloud', 'google-voice': 'Google Voice', postgres: 'PostgreSQL', 'web-workers': 'Web workers' };
export const topic = t => NAMES[t] || (t[0].toUpperCase() + t.slice(1)).replace(/-/g, ' ');

export const plain = md => String(md || '').replace(/```[\s\S]*?(```|$)/g, ' ').replace(/^#.*$/gm, ' ').replace(/<[^>]*>/g, ' ').replace(/!\[[^\]]{0,300}\]\([^)]*\)/g, ' ').replace(/\[([^\]]{0,300})\]\([^)]*\)/g, '$1').replace(/[*_`>]|^[-|: ]+$/gm, '').replace(/\s+/g, ' ').trim();
export const paragraphs = md => String(md || '').replace(/```[\s\S]*?(```|$)/g, '').split(/\n\s*\n/).filter(b => /^[\p{L}*_“"]/u.test(b.trim())).map(b => curl(plain(b))).filter(t => t.length > 60);
const bag = s => new Set(String(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(w => w.length > 2));
export function alike(a, b) {
    const x = bag(a), y = bag(b), both = [...x].filter(w => y.has(w)).length;
    return both >= .6 * Math.min(x.size, y.size) && both > 1;
}
// Adds what every page shows. Works on a row without content_md too: then the reading time is not known yet.
export function dress(p) {
    const md = p.content_md, x = p.excerpt || '';
    p.tags = [...new Set((p.tags || []).map(t => String(t).toLowerCase().trim()).filter(Boolean))];
    p.name = curl(p.title);
    p.minutes = md == null ? 0 : Math.max(1, Math.ceil(md.split(/\s+/).length / 200));
    const text = md == null ? '' : paragraphs(md)[0] || plain(md), told = x.length > 40 && x.includes(' ') && !alike(x, p.title);
    p.blurb = curl(told ? x : text.length > 180 ? text.slice(0, 180).replace(/\s+\S*$/, '') + '…' : text || x);
    return p;
}

// One rule for headings: a first heading that repeats the title goes, and the top level left becomes h2.
const slugify = s => s.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
export function outline(heads, title) {
    const h = heads.map((x, i) => ({ ...x, drop: i === 0 && x.depth < 3 && x.first && alike(x.text, title) }));
    const top = h.filter(x => !x.drop), low = Math.min(...top.map(x => x.depth)), shift = top.length && low > 2 ? low - 2 : 0, used = {};
    top.forEach((x, i) => { const id = slugify(x.text) || 'heading-' + i; used[id] = (used[id] || 0) + 1; x.id = used[id] > 1 ? `${id}-${used[id]}` : id; x.level = Math.max(2, x.depth - shift); });
    return h;
}

// What search engines and link previews are told about a post. share is the picture to use when the post has none.
export const canonical = slug => `${SITE}/blog/post/${encodeURIComponent(slug)}`;
export function seoOf(p, share) {
    const name = String(p.seo_title || p.title || 'Post').replace(/\s+/g, ' ').trim(), long = `${name} · Shalom Karr`;
    const text = String(p.seo_description || p.excerpt || plain(p.content_md)).replace(/\s+/g, ' ').trim(), desc = text.length > 200 ? text.slice(0, 199).replace(/\s+\S*$/, '') + '…' : text;
    const link = canonical(p.slug), own = String(p.image_url || ''), image = /^https:\/\/[^\s"'<>]+$/.test(own) ? own : /^\/img\/[^\s"'<>]+$/.test(own) ? SITE + own : SITE + share;
    const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': link + '#post', headline: p.title, description: desc, image, url: link, mainEntityOfPage: { '@type': 'WebPage', '@id': link }, isPartOf: { '@type': 'Blog', '@id': SITE + '/blog/#blog', name: 'Shalom Karr’s blog', url: SITE + '/blog/' }, datePublished: p.created_at, dateModified: p.updated_at || p.created_at, author: PERSON, publisher: PERSON, inLanguage: 'en', keywords: (p.tags || []).join(', ') || undefined, wordCount: wordsIn(p.content_md) || undefined };
    return { title: !p.seo_title && long.length <= 70 ? long : name, desc, link, image, own: image === own || image === SITE + own, ld };
}
export const seoHTML = s => `<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.desc)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${esc(s.link)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Shalom Karr">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(s.desc)}">
<meta property="og:url" content="${esc(s.link)}">
<meta property="og:image" content="${esc(s.image)}">${s.own ? '' : `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`}
<meta property="og:image:alt" content="${esc(s.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.title)}">
<meta name="twitter:description" content="${esc(s.desc)}">
<meta name="twitter:image" content="${esc(s.image)}">
<meta name="twitter:image:alt" content="${esc(s.title)}">
<meta property="article:published_time" content="${esc(s.ld.datePublished)}">
<meta property="article:modified_time" content="${esc(s.ld.dateModified)}">
<script type="application/ld+json" id="seo-jsonld">${json(s.ld)}</script>`;
// Words are runs that hold a letter or a digit, so Markdown signs alone don't count.
export const wordsIn = md => String(md || '').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;

// A post as plain, safe HTML for readers and search engines without JavaScript. Everything is escaped first and only
// the tags written here can appear, so nothing in a post can become markup. HTML inside a post is dropped.
const HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;
function inline(s) {
    const keep = [], put = h => `\u0001${keep.push(h) - 1}\u0002`;
    s = s.replace(/(`+)([^`]{1,2000}?)\1(?!`)/g, (_, t, c) => put(`<code>${esc(c.trim())}</code>`)).replace(/\\([\\`*_{}[\]()#+.!|>~-])/g, (_, c) => put(esc(c)));
    s = esc(curl(s.replace(/<!--[\s\S]*?-->|<\/?[a-z][^<>]{0,2000}>/gi, '')));
    const back = u => u.replace(/&amp;/g, '&').replace(/\u0001\d+\u0002/g, ''), url = u => { const x = back(u); return HREF.test(x) ? esc(x) : ''; };
    s = s.replace(/!\[([^\]]{0,300})\]\(\s*([^\s)]{1,2000})(?:\s[^)]{0,300})?\)/g, (_, a, u) => /^https:\/\//i.test(back(u)) ? put(`<img src="${url(u)}" alt="${a.replace(/\u0001\d+\u0002/g, '')}" loading="lazy">`) : a)
        .replace(/\[([^\]]{0,300})\]\(\s*([^\s)]{1,2000})(?:\s[^)]{0,300})?\)/g, (_, t, u) => url(u) ? put(`<a href="${url(u)}">`) + t + put('</a>') : t)
        .replace(/(^|[\s(])(https?:\/\/[^\s<>)\u0001]{1,2000}[^\s<>).,;:!?\u0001])/g, (_, b, u) => b + (url(u) ? put(`<a href="${url(u)}">${u}</a>`) : u))
        .replace(/\*\*([^*\n]{1,2000})\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\n]{1,2000})\*/g, '$1<em>$2</em>').replace(/(^|[\s(])_([^_\n]{1,2000})_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0002/g, (_, n) => keep[n] ?? '');
    return s;
}
export function safeText(md, title = '', deep = 0) {
    const L = String(md || '').replace(/[\u0000-\u0008]/g, '').replace(/\r\n?/g, '\n').replace(/^<(script|style)\b[\s\S]*?<\/\1>/gim, '').split('\n'), out = [];
    const heads = []; let i = 0, m;
    const stop = l => !l.trim() || /^\s{0,3}(#{1,6}\s|```|~~~|>|[-*+]\s|\d+[.)]\s|([-*_])(\s*\2){2,}\s*$)/.test(l);
    while (i < L.length) {
        const l = L[i];
        if (!l.trim()) i++;
        else if ((m = l.match(/^\s*(```+|~~~+)/))) { const c = []; for (i++; i < L.length && !L[i].trim().startsWith(m[1]); i++) c.push(L[i]); i++; out.push(`<pre><code>${esc(c.join('\n'))}</code></pre>`); }
        else if ((m = l.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/))) { heads.push({ depth: m[1].length, text: m[2], first: !out.length, at: out.push('') - 1 }); i++; }
        else if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; }
        else if (/^\s{0,3}>/.test(l)) { const c = []; for (; i < L.length && L[i].trim() && (/^\s{0,3}>/.test(L[i]) || !stop(L[i])); i++) c.push(L[i].replace(/^\s{0,3}> ?/, '')); out.push(`<blockquote>${deep < 3 ? safeText(c.join('\n'), '', deep + 1) : `<p>${inline(c.join(' '))}</p>`}</blockquote>`); }
        else if (/\|/.test(l) && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(L[i + 1] || '') && L[i + 1].includes('|')) {
            const row = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()), h = row(l), b = []; for (i += 2; i < L.length && L[i].includes('|') && L[i].trim(); i++) b.push(row(L[i]));
            out.push(`<div class="table"><table><thead><tr>${h.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map(r => `<tr>${h.map((_, k) => `<td>${inline(r[k] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        } else if ((m = l.match(/^\s*(?:[-*+]|(\d+)[.)])\s+/))) {
            const tag = m[1] ? 'ol' : 'ul', items = [];
            for (; i < L.length; i++) {
                const x = L[i].match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)/);
                if (x && items.length && /^\d/.test(L[i]) !== Boolean(m[1]) && /^\S/.test(L[i])) break; if (x) items.push(x[1]); else if (L[i].trim() && !/^\s*(```|~~~)/.test(L[i]) && (/^\s{2,}/.test(L[i]) || !stop(L[i])) && L[i - 1].trim()) items[items.length - 1] += ' ' + L[i].trim();
                else if (!L[i].trim() && /^\s*([-*+]|\d+[.)])\s+/.test(L[i + 1] || '')) continue; else break;
            }
            out.push(`<${tag}${m[1] && m[1] !== '1' ? ` start="${+m[1]}"` : ''}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
        } else { const c = [l]; for (i++; i < L.length && !stop(L[i]); i++) c.push(L[i]); const t = inline(c.join('\n')).trim(); if (t) out.push(`<p>${t}</p>`); }
    }
    outline(heads, title).forEach(h => { if (!h.drop) { const n = Math.min(4, h.level); out[h.at] = `<h${n}${deep ? '' : ` id="${h.id}"`}>${inline(h.text)}</h${n}>`; } });
    return out.filter(Boolean).join('\n');
}
