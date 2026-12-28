// The cover system. A post’s own words choose its collection (a colour) and its cast (up to three objects from /art).
// A new post needs nothing: its title, tags and excerpt are enough. To draw a new object, see studio/.
const HERE = new URL('.', import.meta.url).pathname;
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
export const obj = (name, size = 's', extra = '') => `<img src="${HERE}art/${name}${size === 's' ? '-s' : ''}.webp" width="${size === 's' ? 360 : 800}" height="${size === 's' ? 360 : 800}" ${size === 's' ? `srcset="${HERE}art/${name}-s.webp 360w,${HERE}art/${name}.webp 800w" sizes="${extra.includes('lazy') ? 'auto,' : ''}250px"` : ''} alt="" draggable="false" decoding="async" ${extra}>`;
// scale: 's' small pictures, 'l' large ones. lean moves the whole group sideways.
export function cover(p, { size = 's', eager = false, few = 3 } = {}) {
    const n = seedOf(p.slug), cast = castOf(p).slice(0, few), lay = LAY[n % 4];
    return `<div class="cover ${SHAPES[(n >>> 3) % 5]}" aria-hidden="true"><i class="shape"></i>${cast.map((o, i) => { const [x, y, s] = lay[i]; return `<span class="ob o${i}" data-o="${o}" style="--x:${x};--y:${y};--s:${s};--r:${((n >>> (4 + i * 3)) % 9) - 4 + (i ? (x > 0 ? 7 : -7) : 0)}deg">${obj(o, size, eager ? 'fetchpriority="high"' : 'loading="lazy"')}</span>`; }).join('')}</div>`;
}
export const paint = p => { const c = collections[collectionOf(p)], flip = seedOf(p.slug) % 2; return `--hue:${flip ? c.hue : c.deep};--deep:${flip ? c.deep : c.hue};--on:${flip || c.on === '#fff' ? c.on : '#17133b'}`; };
export const paintSet = k => { const c = collections[k]; return `--hue:${c.hue};--deep:${c.deep};--on:${c.on}`; };

// Pointing at a cover turns its objects: nine drawn views, loaded the first time they are needed.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), sheets = {};
const sheet = o => sheets[o] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i.src); i.onerror = () => ok(''); i.src = `${HERE}art/${o}-t.webp`; });
const frame = (el, f) => { el.style.backgroundPositionX = f * 12.5 + '%'; el.dataset.f = f; };
async function ready(ob) {
    if (ob.dataset.t) return; ob.dataset.t = 1;
    if (ob.offsetWidth * devicePixelRatio > 620) return;
    const src = await sheet(ob.dataset.o); if (!src) return;
    const i = document.createElement('i'); i.className = 'turn'; i.style.backgroundImage = `url(${src})`; frame(i, 4); ob.append(i); ob.classList.add('turning');
}
function look(host, mx, my) {
    host.querySelectorAll('.ob').forEach((ob, i) => { ob.style.setProperty('--mx', mx); ob.style.setProperty('--my', my); ready(ob); const t = ob.querySelector('.turn'); if (t) frame(t, Math.max(0, Math.min(8, Math.round(4 + mx * 4.4)))); });
}
export function liveCovers(root = document) {
    if (calm.matches || !matchMedia('(hover:hover)').matches) return;
    let on = null, back = 0;
    root.addEventListener('pointermove', e => {
        const h = e.target.closest?.('[data-live]');
        if (on && h !== on) { rest(on); on = null; }
        if (!h) return; on = h; clearInterval(back);
        const b = h.getBoundingClientRect(); look(h, ((e.clientX - b.left) / b.width - .5) * 2, ((e.clientY - b.top) / b.height - .5) * 2);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { if (on) rest(on); on = null; });
    function rest(h) {
        h.querySelectorAll('.ob').forEach(o => { o.style.setProperty('--mx', 0); o.style.setProperty('--my', 0); });
        const go = setInterval(() => { let busy = false; h.querySelectorAll('.turn').forEach(t => { const f = +t.dataset.f; if (f !== 4) { busy = true; frame(t, f + Math.sign(4 - f)); } }); if (!busy) clearInterval(go); }, 45); back = go;
    }
}
