// Markup for the lists on the home page. Used by scripts/prerender.js at build time and by home.js in the browser.
export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const link = url => /^https?:\/\//i.test(url) ? escapeHtml(url) : '#';

// `pics` maps a project's address to its share picture. scripts/prerender.js builds it.
const projectHTML = (p, pic) => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${pic ? `<img src="${escapeHtml(pic)}" srcset="${escapeHtml(pic.replace('/og/', '/og/small/'))} 640w, ${escapeHtml(pic)} 1200w" sizes="(max-width: 820px) 92vw, 30vw" width="1200" height="630" alt="" loading="lazy" decoding="async">` : ''}<h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.description)}</p></a></li>`;

// Kept here until the admin list has them (or drops them). Matched by address.
const EXTRA = [
    { title: 'Camp Movie Maker', url: 'https://video-tool.shalomkarr.com/', description: 'A free Windows program that joins your videos into one long movie, with title blocks, music, transitions and simple editing.' },
    { title: 'ShalomKarr Filter', url: 'https://filter.shalomkarr.com/', description: 'A Windows content filter with an agent in Rust and an online dashboard: web address filtering, network blocking and a watchdog that resists tampering. In beta.' },
    { title: 'Telshe Yeshiva tax credits', url: 'https://telsheyeshiva.edu/sgo', description: 'A giving page for Telshe Yeshiva. It explains the Ohio and federal scholarship tax credits in plain words and works out how much you can give.' },
];
const GONE = ['https://spincyclerentalscleveland.com', 'https://github.com/Shalom-Karr/lockguard', 'https://telsheyeshiva.pages.dev'];
const MOVED = { 'https://mp4convert.netlify.app': 'https://convert.shalomkarr.com', 'https://sk-tools.pages.dev': 'https://tools.shalomkarr.com', 'https://skgames.pages.dev': 'https://games.shalomkarr.com', 'https://fileeditor.netlify.app': 'https://pdf.shalomkarr.com', 'https://skluach.pages.dev/cmh/scroll': 'https://luach.shalomkarr.com/CMH/scroll', 'https://skmusic.shalomkarr.workers.dev': 'https://skmusic.shalomkarr.com', 'https://sknews.pages.dev': 'https://sknews.shalomkarr.com', 'https://sknews.pages.dev/feed': 'https://sknews.shalomkarr.com/feed' };
// Rebuilt projects: these words replace the ones in the admin list.
const REBUILT = {
    'https://convert.shalomkarr.com': { title: 'SK Convert', description: 'Turns video, music, pictures, documents and archives into the type you need. It all happens in your browser, so nothing is uploaded.' },
    'https://pdf.shalomkarr.com': { title: 'Visual PDF Editor', description: 'Merge, reorder, mark up and sign PDFs and pictures in your browser. Your files stay on your device.' },
};
const bare = url => url.replace(/\/+$/, '').toLowerCase();
// One name for a project's address, whichever address it had when somebody pressed it.
export const projectKey = url => bare(MOVED[bare(url)] || url).replace(/^https?:\/\/(www\.)?/, '');
export const allProjects = rows => { const list = rows.map(p => { const url = MOVED[bare(p.url)] || p.url; return { ...p, url, ...REBUILT[url] }; }); return [...EXTRA.filter(x => !list.some(p => bare(p.url) === bare(x.url))), ...list.filter(p => !GONE.some(g => bare(g) === bare(p.url)))]; };

// Projects with a picture come first; the order set in the admin holds within each half.
export const projectList = (list, pics = {}) => [...list.filter(p => pics[p.url]), ...list.filter(p => !pics[p.url])].map(p => projectHTML(p, pics[p.url])).join('\n');

export const postHTML = p => `<li><a href="/blog/post/${escapeHtml(p.slug)}"><time datetime="${escapeHtml(p.created_at)}">${new Date(p.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p></a></li>`;

const graph = rows => `<svg class="graph" viewBox="0 0 ${rows[0].length * 10 + 8} 78" role="img" aria-label="A GitHub activity graph whose bright squares spell Shalom Karr dev">${['', ...rows, ''].flatMap((r, y) => [...(r || '.'.repeat(rows[0].length))].map((c, x) => `<rect x="${x * 10 + 4}" y="${y * 10 + 4}" width="8" height="8" rx="2"${c === '#' ? ' class="lit"' : ''}/>`)).join('')}</svg>`;

export const repoHTML = (p, stars) => `<li${p.graph ? ' class="wide"' : ''}>${p.graph ? graph(p.graph) : ''}<h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.blurb)}</p><div class="repo"><span>${escapeHtml(p.lang)}</span><span data-repo="${escapeHtml(p.repo)}">${stars} ${stars === 1 ? 'star' : 'stars'}</span><a href="https://github.com/${escapeHtml(p.repo)}" target="_blank" rel="noopener">Source code</a>${p.live ? `<a href="${link(p.live)}" target="_blank" rel="noopener">Open it</a>` : ''}</div></li>`;
