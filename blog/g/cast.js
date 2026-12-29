// The cover system. A post’s own words choose its collection (a colour) and its cast (up to three objects from /art).
// A new post needs nothing: its title, tags and excerpt are enough. To draw a new object, see studio/.
// No browser in this file: the server function draws the same covers.
import { esc, day, topic } from '../shared/page.js';
const HERE = '/blog/g/';
export const collections = {
    bots: { name: 'Chat bots', line: 'Bots that answer, remind and forward, from a first message to real webhooks.', hue: '#1f5cff', deep: '#1746d1', on: '#fff', art: 'robot', cast: ['robot', 'chat', 'bubble'] },
    built: { name: 'Sites and apps I built', line: 'What a real project needed, and the choices behind it.', hue: '#1ccb80', deep: '#0fb06b', on: '#17133b', art: 'browser', cast: ['browser', 'cursor', 'code'] },
    online: { name: 'Get online', line: 'Your first editor, your first repo, your first site on its own domain.', hue: '#ff8a24', deep: '#f5710a', on: '#17133b', art: 'rocket', cast: ['rocket', 'browser', 'globe'] },
    ai: { name: 'AI at work', line: 'What AI really does for me, and how to wire it into your own things.', hue: '#7a3cff', deep: '#6325e6', on: '#fff', art: 'sparkle', cast: ['sparkle', 'chip', 'robot'] },
    safe: { name: 'Security', line: 'Scams, locked computers, audits and taking software apart.', hue: '#d61f4b', deep: '#b3123a', on: '#fff', art: 'lock', cast: ['lock', 'shield', 'key'] },
    jewish: { name: 'Jewish tech', line: 'Zmanim, the Omer, shul boards and phones that keep the rules.', hue: '#ffc91f', deep: '#f7b200', on: '#17133b', art: 'shul', cast: ['shul', 'clock', 'calendar'] },
    words: { name: 'Writing and formatting', line: 'Markdown, BBCode and HTML, so a post looks the way you meant it.', hue: '#ff8fc7', deep: '#f971b4', on: '#17133b', art: 'keycaps', cast: ['keycaps', 'pencil', 'bubble'] },
    hood: { name: 'Under the hood', line: 'Databases, analytics and how the pieces hold together.', hue: '#27bfe3', deep: '#12a6ca', on: '#17133b', art: 'gear', cast: ['gear', 'server', 'db'] },
};
const WEIGH = {
    bots: { groupme: 3, bot: 2, bots: 2, 'apps-script': 1, sms: 1, 'google-voice': 2, webhooks: 1, automation: 1, moderation: 1, webhook: 2, telegram: 3, whatsapp: 2 },
    built: { portfolio: 3.4, 'case-study': 4, ecommerce: 2, news: 4, games: 3, plugin: 3, discourse: 2, pwa: 1, rentals: 4, music: 4, building: 1, website: 1, engineering: 1, css: .5 },
    online: { github: 3, git: 1, 'github-pages': 3, hosting: 2, domains: 3, domain: 1, vscode: 3, zoho: 5, beginner: 1, web: 1, animation: 3, wordpress: 2 },
    ai: { ai: 2.7, claude: 4, gemini: 2, productivity: 1, agent: 2, llm: 3, mcp: 3 },
    safe: { security: 2.5, phishing: 4, audit: 3, 'reverse-engineering': 5, decompilation: 2, recovery: 4, accounts: 5, scam: 3, locked: 2, secure: 5, password: 3 },
    jewish: { jewish: 3.3, zmanim: 5, kosher: 2, 'kosher-tech': 5, kiosk: 1, sefirat: 4, luach: 4, shabbos: 5, shul: 3 },
    words: { bbcode: 5, markdown: 3, formatting: 3, html: 3, writing: 3 },
    hood: { architecture: 1.6, analytics: 6, sql: 3, 'software-engineering': 4, engineering: .4, fundamentals: 3, webhooks: 1.5, cloudflare: .8, search: 2, supabase: .3 },
};
const bagOf = p => { const words = `${p.title} ${p.slug.replace(/-/g, ' ')}`.toLowerCase().match(/[a-z]+/g) || []; return [new Set(p.tags), new Set(words)]; };
export function collectionOf(p) {
    if (p.set) return p.set;
    const [tags, words] = bagOf(p); let best = 'hood', top = 0;
    for (const [k, w] of Object.entries(WEIGH)) { let s = 0; for (const [t, n] of Object.entries(w)) s += tags.has(t) ? n : words.has(t) ? n * .8 : 0; if (s > top) { top = s; best = k; } }
    return p.set = best;
}

// Subject words and the objects that show them. Earlier lines are more particular, so they win.
const CAST = [
    [/smish|phish|scam/, 'hook', 'phone'], [/\bbmv\b|driver|\bcars?\b/, 'car'], [/chromebook|claude code/, 'robot', 'laptop'], [/locked|\bpin\b|password/, 'laptop', 'key'],
    [/decompil|reverse.engineer|software apart/, 'gear', 'screwdriver'], [/restaurant|cater|dinner|food|recipe/, 'cloche'], [/\baudit\b/, 'magnifier', 'shield'], [/plugin/, 'puzzle', 'gavel'],
    [/home architect|floor plan|furniture/, 'house', 'pencil'], [/display board|kiosk/, 'display', 'clock'], [/khal|\bshuls?\b|synagogue/, 'shul', 'clock'], [/assistance|resource network|charity|donat/, 'heart', 'browser'],
    [/\bmlb\b|baseball|sports/, 'baseball', 'bubble'], [/sefirat|omer/, 'barley', 'calendar'], [/thermostat|heating/, 'thermostat', 'flip'], [/flip.phone/, 'flip', 'play'], [/youtube|video|ffmpeg/, 'play'],
    [/washer|laundry|spincycle/, 'washer', 'sparkle'], [/new bridges|\bbridg/, 'bridge'], [/every child|children|kids/, 'blocks', 'heart'], [/chess|tic.tac|\bgames?\b/, 'chess', 'game'],
    [/healthcare|clinic|medical/, 'briefcase', 'server'], [/good morning|scheduled/, 'sun', 'clock'], [/\bmusic\b|podcast|audio/, 'headphones', 'music'], [/\bpdf\b/, 'pdf', 'lock'], [/thinking.*filter|sk filter|moderation for/, 'funnel', 'shield'],
    [/image bot/, 'robot', 'photo'], [/images?\b|photos?\b/, 'photo', 'mail'], [/e-?mail|gmail|zoho|inbox/, 'mail'], [/google account|without a phone/, 'badge', 'phone'], [/live server/, 'bolt', 'code'], [/vs code|editor/, 'code'], [/github repo|\bgit\b/, 'branch'],
    [/custom domain/, 'sign', 'globe'], [/scroll|animation/, 'cursor', 'browser'], [/secure\b/, 'lock', 'globe'], [/callback/, 'plug', 'globe'], [/webhook/, 'plug', 'bubble'], [/google analytics|\bsql\b|postgres/, 'db', 'chart'], [/analytics|statistic/, 'chart', 'magnifier'],
    [/\bnews\b/, 'news', 'megaphone'], [/sms|dms?\b|\btext(ing|s)?\b/, 'phone', 'chat'], [/google voice/, 'phone', 'bridge'], [/reads? websites|live web|scrap/, 'globe', 'robot'], [/gemini/, 'chip', 'chat'], [/portfolio/, 'cursor', 'sparkle'],
    [/deploy|launch/, 'rocket', 'cloud'], [/from scratch/, 'pencil', 'blocks'], [/coding|developer/, 'code', 'sparkle'], [/markdown.*bbcode/, 'keycaps', 'books'], [/bbcode/, 'keycaps', 'bubble'], [/\bhtml\b/, 'code', 'pencil'], [/cloudflare|serverless/, 'cloud', 'server'],
    [/\bsearch\b/, 'magnifier'], [/(your|my) first|step.by.step|introduc|beginner/, 'bulb'], [/calendar|date/, 'calendar'], [/privacy|private/, 'lock'], [/copilot|\bai\b/, 'sparkle', 'chip'], [/bot\b/, 'robot', 'chat'],
];
export function castOf(p) {
    if (p.cast) return p.cast;
    const out = new Set(), read = s => { for (const [re, ...o] of CAST) { if (out.size > 2) return; if (re.test(s)) o.forEach(x => out.size < 3 && out.add(x)); } };
    read(`${p.title} ${p.slug.replace(/-/g, ' ')}`.toLowerCase());
    if (out.size < 2) read(`${p.tags.join(' ')} ${p.excerpt || ''}`.toLowerCase());
    collections[collectionOf(p)].cast.forEach(o => out.size < 3 && out.add(o));
    return p.cast = [...out];
}
const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Where the lead, the second and the small object sit, from the centre, and how large they are.
const LAY = [
    [[-.1, .01, 1.22], [.37, .2, .66], [.33, -.3, .44]], [[.1, .02, 1.2], [-.38, .2, .64], [-.33, -.29, .43]],
    [[-.05, .05, 1.2], [.38, -.2, .62], [-.42, -.24, .42]], [[.07, .04, 1.22], [-.37, -.2, .62], [.42, .27, .44]],
];
const SHAPES = ['disc', 'arch', 'rings', 'band', 'quarter'];
// Two sizes of each object: 360 px and 800 px. The browser takes the one that fits.
export const artSet = name => `${HERE}art/${name}-s.webp 360w, ${HERE}art/${name}.webp 800w`;
export const BIG = '(max-width:760px) 340px, 640px';
export const obj = (name, size = 's', extra = '') => `<img src="${HERE}art/${name}${size === 's' ? '-s' : ''}.webp" srcset="${artSet(name)}" sizes="${size === 's' ? (extra.includes('lazy') ? 'auto, ' : '') + '250px' : BIG}" width="800" height="800" alt="" draggable="false" ${extra}>`;
// scale: 's' small pictures, 'l' large ones. lean moves the whole group sideways.
export function cover(p, { size = 's', eager = false, few = 3 } = {}) {
    const n = seedOf(p.slug), cast = castOf(p).slice(0, few), lay = LAY[n % 4];
    return `<div class="cover ${SHAPES[(n >>> 3) % 5]}" aria-hidden="true"><i class="shape"></i>${cast.map((o, i) => { const [x, y, s] = lay[i]; return `<span class="ob o${i}" data-o="${o}" style="--x:${x};--y:${y};--s:${s};--r:${((n >>> (4 + i * 3)) % 9) - 4 + (i ? (x > 0 ? 7 : -7) : 0)}deg">${obj(o, size, (eager ? 'fetchpriority="high"' : '') + (eager === true ? '' : ' loading="lazy"'))}</span>`; }).join('')}</div>`;
}
export const paint = p => { const c = collections[collectionOf(p)], flip = seedOf(p.slug) % 2; return `--hue:${flip ? c.hue : c.deep};--deep:${flip ? c.deep : c.hue};--on:${flip || c.on === '#fff' ? c.on : '#17133b'}`; };
export const paintSet = k => { const c = collections[k]; return `--hue:${c.hue};--deep:${c.deep};--on:${c.on}`; };


// The post page: the server sends it with safeText() inside, the browser then puts the full text in.
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ACTS = `<div class="acts"><button type="button" class="pill" data-like aria-pressed="false">${ic('<path d="M12 20S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.5 2.7C20.5 15 12 20 12 20z"/>')}<span>Like</span></button><button type="button" class="pill" data-share>${ic('<path d="M10 14a4.5 4.5 0 0 0 6.5.3l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.3 1.3M14 10a4.5 4.5 0 0 0-6.5-.3l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3"/>')}Copy link</button></div>`;
// The cover is lazy here so that a look without covers never fetches it; the server asks for it early in <head> for the others.
export function postHTML(p, text) {
    const k = collectionOf(p);
    return `<article class="post" style="${paint(p)}">
<header class="big" data-live><div class="words"><a class="pill back" href="/blog/">${ic('<path d="M19 12H5M11 6l-6 6 6 6"/>')}All posts</a><h1>${esc(p.name)}</h1><p class="meta"><a href="/blog/?set=${k}#all">${collections[k].name}</a><time datetime="${esc(p.created_at)}">${day(p.created_at)}</time><span>${p.minutes} min read</span><span data-views></span></p></div><div data-cover>${cover(p, { size: 'l', eager: 'preloaded' })}</div></header>
<div class="read">
<div class="side"><details class="toc" data-toc open hidden><summary>${ic('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>')}<span>In this post</span></summary><nav aria-label="In this post"><ul></ul></nav></details><p class="left"><i aria-hidden="true"></i><span data-left>${p.minutes} min left</span></p>${ACTS}</div>
<div class="prose" data-body>${text}</div>
</div>
<div class="after"><div class="tags">${p.tags.map(tagLink).join('')}</div>${ACTS}</div>
<nav class="near" data-near aria-label="Older and newer posts"></nav>
<section class="next" data-next aria-labelledby="next-h" hidden><h2 id="next-h">Keep going</h2><div class="wall" data-related></div></section>
</article>`;
}
export const tagLink = t => `<a class="tag" href="/blog/?tag=${encodeURIComponent(t)}#all" data-tag="${esc(t)}">${esc(topic(t))}</a>`;
export const MISSING = `<div class="note wide"><h1>This post isn’t here</h1><p>It may have been moved or taken down.</p><p><a class="btn" href="/blog/">See all posts</a></p></div>`;
// The picture shown when a post is shared and has none of its own: one per collection.
export const shareOf = p => `/blog/g/share/${collectionOf(p)}.jpg`;
