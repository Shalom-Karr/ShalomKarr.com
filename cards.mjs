// Markup for the lists on the home page. Used by scripts/prerender.js at build time and by home.js in the browser.
export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const link = url => /^https?:\/\//i.test(url) ? escapeHtml(url) : '#';

// `pics` maps a project's address to its share picture. scripts/prerender.js builds it.
const projectHTML = (p, pic) => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${pic ? `<img src="${escapeHtml(pic)}" width="1200" height="630" alt="" loading="lazy" decoding="async">` : ''}<h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.description)}</p></a></li>`;

// Projects with a picture come first; the order set in the admin holds within each half.
export const projectList = (list, pics = {}) => [...list.filter(p => pics[p.url]), ...list.filter(p => !pics[p.url])].map(p => projectHTML(p, pics[p.url])).join('\n');

export const postHTML = p => `<li><a href="/blog/post/${escapeHtml(p.slug)}"><time datetime="${escapeHtml(p.created_at)}">${new Date(p.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p></a></li>`;

export const repoHTML = (p, stars) => `<li><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.blurb)}</p><div class="repo"><span>${escapeHtml(p.lang)}</span><span data-repo="${escapeHtml(p.repo)}">${stars} ${stars === 1 ? 'star' : 'stars'}</span><a href="https://github.com/${escapeHtml(p.repo)}" target="_blank" rel="noopener">Source code</a>${p.live ? `<a href="${link(p.live)}" target="_blank" rel="noopener">Open it</a>` : ''}</div></li>`;
