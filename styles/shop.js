// The shop style: every project is a product with its own drawn packaging, a basket that fills up, and a till that writes the message for you.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const things = n => `${n} ${n === 1 ? 'thing' : 'things'}`;
const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { add: 'M12 5v14M5 12h14', out: 'M5 12h14', see: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5', next: 'M5 12h14M13 6l6 6-6 6', till: 'M4 11h16v9H4zM7 11V5h10v6M8 15h.01M12 15h.01M16 15h.01', back: 'M12 20V5M6 11l6-6 6 6', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5' };

const KINDS = [['all', 'Everything'], ['biz', 'Business websites'], ['shul', 'Shuls and learning'], ['news', 'News and community'], ['fun', 'Music, video and games'], ['tool', 'Everyday tools'], ['lock', 'Locks and filters']];

/* ---------- Stock list ----------
   re: matches the project's address. s: package shape. c: [package, accent, second accent, ink]. t: the words on the package.
   in: "What's in the box", taken from the wording already on the page. Anything not listed here gets stranger(). */
const STOCK = [
    { id: 'aba', re: /ontarget/, k: 'biz', s: 'wide', lay: 'photo', c: ['#0f5f66', '#ffc933', '#fff', '#fff'], t: ['On Target', 'ABA'], pic: ['aba', 380, 70, 250, 280], shot: 'aba', in: ['An autism therapy company’s website', 'Words written for parents who need answers quickly', 'Therapy and autism evaluations for children'] },
    { id: 'silver', re: /silverblue/, k: 'biz', s: 'box', lay: 'photo', f: 'fs', c: ['#dfe9fa', '#23408e', '#93aee6', '#23408e'], t: ['Silverblue', 'Connections'], pic: ['room', 60, 60, 260, 330], shot: 'silver', in: ['A headline that glides in', 'A moving first screen', 'A page for each of 12 states'] },
    { id: 'music', re: /skmusic/, k: 'fun', s: 'record', f: 'fs', c: ['#17110c', '#e2b04a', '#7c2f2a', '#e2b04a'], t: ['SK Music'], shot: 'music', in: ['A filtered music player', 'A search that understands Hebrew typed in English letters', 'No waiting for a search server: it runs in your browser'] },
    { id: 'shul', re: /khalyereim/, k: 'shul', s: 'box', m: 'arch', f: 'fs', c: ['#17405c', '#e9b93f', '#fff', '#fff'], t: ['Khal', 'Yereim'], shot: 'shul', in: ['Prayer times and a countdown to the next minyan', 'Digital mikvah passes', 'Donations', 'Pages in Hebrew and English', 'Its own print layout tool'] },
    { id: 'video', re: /video-tool/, k: 'fun', s: 'tub', corn: 1, c: ['#1e8a5b', '#fff', '#ffd95e', '#123f2b'], t: ['Camp', 'Movie', 'Maker'], shot: 'video', in: ['A free Windows program', 'Title blocks', 'Music and transitions', 'Simple editing'] },
    { id: 'dinner', re: /dinner-?done/, k: 'biz', s: 'tub', c: ['#fff', '#ff6a3d', '#ffd333', '#c93a10'], t: ['Dinner', 'Done'], in: ['Online ordering for a caterer', 'A staff dashboard', 'Stock, invoices and orders to follow'] },
    { id: 'handy', re: /yshandymen/, k: 'biz', s: 'paint', m: 'hammer', c: ['#10294a', '#f58220', '#fff', '#fff'], t: ['Y.S.', 'Handymen'], shot: 'handy', in: ['A Cleveland handyman’s website', 'Repairs, replacements and odd jobs around the home', 'Small jobs. Big difference.'] },
    { id: 'feed', re: /sknews.*feed/, k: 'news', s: 'bag', m: 'bird', c: ['#0b2f38', '#35dcb9', '#ffd333', '#fff'], t: ['SK News', 'Feed'], shot: 'news', in: ['A live feed', 'Text message alerts', 'Lists of community chats and sites', 'Two control panels for the editors'] },
    { id: 'kollel', re: /tlkollel/, k: 'shul', s: 'box', d: 34, m: 'book', f: 'fs', c: ['#7c1f26', '#f2dcb4', '#d9a441', '#f2dcb4'], t: ['Torah Life', 'Kollel'], shot: 'kollel', in: ['A changing prayer schedule', 'Class listings', 'Donations', 'Three study sessions with daily groups'] },
    { id: 'led', re: /addressitled/, k: 'biz', s: 'blister', m: 'sign', c: ['#1b3b8f', '#ff4338', '#ffe9a0', '#fff'], t: ['AddressIt', 'LED'], shot: 'led', in: ['A shop for house numbers that light up', 'Signs by Illumicor', 'A way for people to find you in the dark'] },
    { id: 'games', re: /skgames|games\.shalom/, k: 'fun', s: 'wide', m: 'board', c: ['#5b34d6', '#ffd23f', '#fff', '#fff'], t: ['SK Games'], shot: 'games', in: ['Chess against the computer', 'Checkers and connect four', 'A tic-tac-toe you can’t beat', 'Wolf & sheep, and memory match', 'No installs and no ads'] },
    { id: 'tools', re: /sk-tools|\/tools\.shalom/, k: 'tool', s: 'case', m: 'tools', c: ['#2a55ea', '#ffd333', '#fff', '#fff'], t: ['SK Tools'], shot: 'tools', in: ['A PDF editor', 'Video, audio and image converters', 'A contact file splitter', 'A calculator', 'A Claude chat (bring your own key)', 'Your files never leave your computer'] },
    { id: 'jtech', re: /jtechforums\.org/, k: 'news', s: 'blister', m: 'whistle', c: ['#141414', '#fff', '#ff5a36', '#fff'], t: ['JTech', 'Forums'], shot: 'jtech', in: ['One moderator (me)', 'The plugins the forum runs on', 'A Jewish tech community of thousands', 'GroupMe and Google Apps Script tutorials'] },
    { id: 'filter', re: /contentfilter/, k: 'lock', s: 'bag', m: 'cone', c: ['#f6f3ea', '#b5491f', '#5c2a14', '#5c2a14'], t: ['Shalom Karr', 'Filter'], shot: 'filter', in: ['Web address filtering', 'Network blocking', 'A watchdog that resists tampering', 'An agent written in Rust', 'An online dashboard', 'It’s in beta, so it still misses things'] },
    { id: 'telshe', re: /telshe/, k: 'shul', s: 'tin', slot: 1, m: 'coin', f: 'fs', c: ['#1f5a3e', '#eac86f', '#fff', '#fff'], t: ['Telshe', 'Yeshiva', 'Tax credits'], in: ['A giving page', 'Ohio and federal scholarship tax credits in plain words', 'A calculator for how much you can give'] },
    { id: 'goldstein', re: /goldstein/, k: 'biz', s: 'tin', m: 'cups', f: 'fs', c: ['#f0dcb2', '#a8501a', '#3a2417', '#3a2417'], t: ['Shmuel', 'Goldstein', 'Coaching'], shot: 'goldstein', in: ['Life and relationship coaching', 'Honest conversation', 'Practical tools'] },
    { id: 'everychild', re: /everychild/, k: 'biz', s: 'seed', m: 'flower', c: ['#2461bd', '#ffc21a', '#fff', '#fff'], t: ['Every', 'Child', 'ABA'], shot: 'everychild', in: ['A website for an ABA therapy company', 'Everything about their in-home therapy'] },
    { id: 'newbridges', re: /newbridges/, k: 'biz', s: 'wide', lay: 'photo', c: ['#fff', '#5b2c91', '#ffb400', '#5b2c91'], t: ['New', 'Bridges', 'ABA'], pic: ['newbridges', 375, 80, 245, 300], shot: 'newbridges', in: ['Building skills, one step at a time', 'ABA therapy for children with autism', 'Skills that help a child connect, grow and thrive'] },
    { id: 'baltcrn', re: /baltcrn/, k: 'news', s: 'case', m: 'hands', c: ['#fff', '#1f4f8f', '#e5341f', '#1f4f8f'], t: ['Baltimore', 'Community Resources'], shot: 'baltcrn', in: ['Plain guides to SNAP, Medicaid and WIC', 'Answers to common questions', 'An editor with a live preview for the people who run it'] },
    { id: 'luach', re: /luach/, k: 'shul', s: 'wide', m: 'clock', f: 'fs', c: ['#3b2216', '#e9b44c', '#fff', '#fbe7bd'], t: ['CMH', 'Luach'], shot: 'luach', in: ['Display boards for shuls', 'Jewish calendar times', 'The weather', 'Keeps working offline'] },
    { id: 'hock', re: /thehock/, k: 'news', s: 'tin', m: 'mega', c: ['#ff7a1a', '#141414', '#fff', '#141414'], t: ['The Hock', 'Cleveland'], shot: 'hock', in: ['A weekly email', 'WhatsApp updates', 'Local news, events and deals'] },
    { id: 'news', re: /sknews/, k: 'news', s: 'carton', m: 'chat', c: ['#fff', '#0f9a86', '#0b2f38', '#0b2f38'], t: ['SK', 'News'], shot: 'news', in: ['News sent to your phone as text messages', 'Discussions', 'Stories from a wide range of websites'] },
    { id: 'brutes', re: /skbrutes/, k: 'tool', s: 'blister', m: 'dial', c: ['#3c4350', '#ffd23f', '#fff', '#fff'], t: ['SK', 'Brutes'], in: ['A 4-digit code to crack', 'A lesson in why strong passwords matter'] },
    { id: 'mp4', re: /mp4convert|convert\.shalom/, k: 'fun', s: 'blister', m: 'battery', c: ['#ffd23f', '#1c55d8', '#141414', '#141414'], t: ['SK', 'Convert'], in: ['A converter for videos, music, pictures and documents', 'Files that open on other devices'] },
    { id: 'skfilter', re: /skfilter/, k: 'lock', s: 'spray', m: 'bubbles', c: ['#25a9dd', '#fff', '#0a3d63', '#0a3d63'], t: ['SK', 'Filter'], in: ['Filters for GroupMe groups', 'Automatic removal of unwanted messages', 'Settings for the people who run the group'] },
    { id: 'pdf', re: /fileeditor|pdf\.shalom/, k: 'tool', s: 'blister', m: 'scissors', c: ['#12a57c', '#fff', '#ff5a48', '#fff'], t: ['Visual', 'PDF Editor'], in: ['Joins PDFs and pictures into one', 'Puts pages in a new order', 'Edits pages'] },
    { id: 'torah', re: /torah-anytime/, k: 'shul', s: 'wide', m: 'cassette', c: ['#e8622c', '#ffe6b0', '#3a1c10', '#fff'], t: ['Torah', 'Anytime', 'Downloader'], in: ['A desktop app', 'A lecture downloader', 'Saves as MP4 or MP3'] },
    { id: 'kiosk', re: /kiosk-exit/, k: 'lock', s: 'box', m: 'keyhole', c: ['#1b2a5c', '#86dfff', '#ffd333', '#fff'], t: ['Kiosk', 'Exit', 'Guard'], in: ['One 7.9 MB program', 'A locked, single-window Windows computer', 'A password to get out', 'A firewall that only lets chosen sites through', 'Updates itself'] },
    { id: 'widget', re: /shul-widget/, k: 'shul', s: 'blister', m: 'phone', c: ['#7b5cf0', '#fff', '#ffd333', '#fff'], t: ['Shul', 'Widget'], in: ['A widget for the Android home screen', 'Live prayer times from a shul’s calendar', 'In use at several synagogues'] },
    { id: 'yta', re: /ytakollel/, k: 'shul', s: 'wide', m: 'menorah', f: 'fs', c: ['#11316f', '#ffce3a', '#fff', '#fff'], t: ['YTA Kollel'], in: ['A short web address', 'It takes you straight to the kollel’s Menorah Sweepstakes page'] },
    { id: 'unfilter', re: /unfilter/, k: 'lock', s: 'tin', ring: 1, m: 'key', c: ['#ffd333', '#141414', '#e3291c', '#141414'], t: ['RevealOS', 'Unfilter'], in: ['Full internet access for filtered phones', 'Apps that work again'] },
    { id: 'jtools', re: /jtechtools/, k: 'tool', s: 'jar', c: ['#e3291c', '#ffd333', '#35b6e8', '#141414'], t: ['Jtech', 'Tools'], in: ['Dislikes', 'Email sending', 'Tools for moderators', 'Six admin tabs', 'One install for the lot'] },
];

/* A project added in the admin that isn't on the list above still gets a package that suits it. */
const COLOURS = [['#0f5f66', '#ffc933', '#fff', '#fff'], ['#5b34d6', '#ffd23f', '#fff', '#fff'], ['#ffd333', '#1c55d8', '#141414', '#141414'], ['#fff', '#e3291c', '#141414', '#141414'], ['#1b3b8f', '#ff7a5c', '#fff', '#fff'], ['#12a57c', '#fff', '#ffd333', '#fff']];
function stranger(url, name, text, img) {
    const all = `${url} ${name} ${text}`.toLowerCase(), has = r => r.test(all), sum = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    const [s, m, k] = has(/music|song|audio|podcast/) ? ['record', '', 'fun'] : has(/\bgames?\b|chess|puzzle/) ? ['wide', 'board', 'fun'] : has(/filter|kiosk|\block|password|security/) ? ['blister', 'dial', 'lock']
        : has(/shul|synagogue|kollel|yeshiva|torah|davening/) ? ['box', 'book', 'shul'] : has(/news|forum|community|newsletter/) ? ['carton', 'chat', 'news'] : has(/video|movie|film/) ? ['tub', '', 'fun']
        : has(/android|phone|widget/) ? ['blister', 'phone', 'tool'] : has(/github|tool|convert|editor|plugin|download/) ? ['case', 'tools', 'tool'] : ['box', 'star', 'biz'];
    const words = name.split(/[\s-]+/), t = []; for (const w of words) { if (t.length && (t.at(-1) + w).length < 11) t[t.length - 1] += ' ' + w; else t.push(w); }
    const c = COLOURS[sum % COLOURS.length];
    return { s, m, k, corn: s === 'tub', c: s === 'tub' ? [c[0] === '#fff' ? c[1] : c[0], '#fff', '#ffd95e', '#141414'] : c, t: t.slice(0, 3), in: null, og: s === 'box' && img ? img : '' };
}

/* ---------- Drawing ---------- */
const gauge = el('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-cyl"><stop offset="0" stop-opacity=".42"/><stop offset=".16" stop-opacity=".06"/><stop offset=".3" stop-color="#fff" stop-opacity=".34"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-opacity=".08"/><stop offset="1" stop-opacity=".46"/></linearGradient><linearGradient id="k-steel"><stop offset="0" stop-color="#7e878c"/><stop offset=".28" stop-color="#fbfdfe"/><stop offset=".55" stop-color="#c3cbd0"/><stop offset=".8" stop-color="#eef2f4"/><stop offset="1" stop-color="#79828a"/></linearGradient><linearGradient id="k-glass" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".34" stop-color="#fff" stop-opacity=".1"/><stop offset=".36" stop-color="#fff" stop-opacity=".3"/><stop offset=".56" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".26"/></linearGradient><linearGradient id="k-fold" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".16"/></linearGradient></defs><text font-size="100"></text></svg>');
let widths = {};
const measure = (s, f) => { const key = f + s; if (widths[key]) return widths[key]; const t = $('text', gauge); t.setAttribute('class', f); t.textContent = s; return widths[key] = t.getComputedTextLength() || s.length * 60; };
// Sets lines of type, each as large as the width allows. anchor: 'middle' or 'start'.
function type(lines, x, y, w, max, fill, f = 'fa', anchor = 'middle', gap = 5) {
    let out = '';
    for (const l of lines) {
        const wide = f === 'fa' && l.length < 5 ? 'fw' : f === 'fa' && l.length > 10 ? 'fn' : f, size = Math.min(max, 100 * w / measure(l, wide));
        y += size * .73; out += `<text x="${x}" y="${y.toFixed(1)}" font-size="${size.toFixed(1)}" class="${wide}" text-anchor="${anchor}" fill="${fill}">${esc(l)}</text>`; y += gap;
    }
    return { out, y };
}
const heightOf = (lines, w, max, f = 'fa', gap = 5) => type(lines, 0, 0, w, max, '', f, 'middle', gap).y;
const put = (m, x, y, s, a, b, c) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${ART[m](a, b, c)}</g>`;
const svg = (w, h, inner, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" focusable="false">${inner}</svg>`;
const line = (d, c, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const bar = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;

// Pictures for the packages, each in a 100 x 100 square. a: accent, b: second accent, c: ink.
const ART = {
    arch: (a, b) => dot(50, 34, 24, a) + fill('M4 100V58h92v42zM0 50h100v6H0z', b) + [12, 33, 54, 75].map(x => fill(`M${x} 92V74a6.5 6.5 0 0 1 13 0v18z`, '#17405c')).join(''),
    hammer: (a, b) => `<g transform="rotate(38 50 50)">${bar(44, 28, 13, 74, a, 5)}${fill('M22 10h44c12 0 18 6 20 18H64v8H40v-8H22z', b)}</g>`,
    bird: (a, b) => fill('M10 60c0-26 18-42 40-42 14 0 22 8 24 18l20 6-19 6c-2 26-18 40-38 40-16 0-27-12-27-28z', a) + fill('M10 60 0 30l28 8z', a) + dot(60, 34, 4, '#0b2f38') + fill('M22 54c10-8 28-6 34 6-6 14-28 14-34-6z', b) + line('M34 87v11M46 87v11', b, 4) + [80, 92, 72, 88].map((x, i) => dot(x, 90 + i % 2 * 7, 3.4, b)).join(''),
    book: (a, b) => fill('M50 26C38 14 20 12 4 16v62c16-4 34-2 46 10 12-12 30-14 46-10V16c-16-4-34-2-46 10z', a) + line('M50 28v58', b, 3) + line('M14 32c10-1 18 1 26 6M14 46c10-1 18 1 26 6M14 60c10-1 18 1 26 6M86 32c-10-1-18 1-26 6M86 46c-10-1-18 1-26 6M86 60c-10-1-18 1-26 6', b, 3),
    sign: (a, b) => bar(2, 22, 96, 56, '#111827', 9) + `<rect x="7" y="27" width="86" height="46" rx="5" fill="none" stroke="${a}" stroke-width="2.5"/><g class="glow"><text x="50" y="66" font-size="44" text-anchor="middle" class="fa" fill="${b}">123</text></g>` + dot(12, 32, 1.6, '#fff') + dot(88, 32, 1.6, '#fff'),
    board: (a, b) => [...Array(16)].map((_, i) => (i + (i >> 2)) % 2 ? bar(i % 4 * 25, (i >> 2) * 25, 25, 25, a) : bar(i % 4 * 25, (i >> 2) * 25, 25, 25, b)).join('') + fill('M50 8a15 15 0 0 1 9 27l5 5h-6c1 18 5 26 13 32v14H29V72c8-6 12-14 13-32h-6l5-5a15 15 0 0 1 9-27z', '#e3291c'),
    tools: (a, b) => `<g transform="rotate(-40 50 50)">${bar(44, 34, 12, 62, b, 6)}${fill('M34 4v18a16 16 0 0 0 32 0V4l-9 7v10H43V11z', b)}</g><g transform="rotate(40 50 50)">${bar(47, 40, 6, 50, '#dfe5ea', 2)}${bar(40, 2, 20, 40, a, 8)}</g>`,
    whistle: (a, b) => fill('M4 34h62a30 30 0 1 1-26 32L4 52z', b) + dot(66, 63, 13, '#141414') + dot(70, 68, 7, a) + line('M52 34V18', a, 5) + `<circle cx="52" cy="12" r="7" fill="none" stroke="${a}" stroke-width="4"/>` + line('M88 22l8-8M78 16l3-11M95 34l5-2', a, 4),
    cone: (a, b) => fill('M6 12h88L64 70H36z', a) + line('M28 14l16 54M72 14 56 68M50 14v54', '#f6f3ea', 2) + fill('M50 78c7 9 10 13 10 17a10 10 0 0 1-20 0c0-4 3-8 10-17z', b, 'transform="translate(0 -8)"'),
    coin: (a, b) => dot(50, 50, 44, a) + `<circle cx="50" cy="50" r="35" fill="none" stroke="#1f5a3e" stroke-width="3" stroke-dasharray="2 5"/>` + fill('M50 24 78 42v6H22v-6zM27 52h8v18h-8zM41 52h8v18h-8zM53 52h8v18h-8zM66 52h8v18h-8zM22 73h56v6H22z', '#1f5a3e'),
    cups: (a, b) => fill('M4 10h56a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H26L12 62V50H4z', a) + fill('M96 40H74v8a10 10 0 0 1-10 10H40v20a6 6 0 0 0 6 6h28l14 12V84h8z', b) + line('M16 23h38M16 35h24', '#f0dcb2', 4) + line('M52 70h32', '#f0dcb2', 4),
    flower: (a, b) => line('M50 98V54', '#7fd06b', 6) + fill('M50 90c-22 2-30-10-32-22 18 0 30 6 32 22zM50 82c18 0 26-10 28-20-16 0-26 6-28 20z', '#7fd06b') + [0, 60, 120, 180, 240, 300].map(r => `<ellipse cx="50" cy="16" rx="11" ry="16" fill="${a}" transform="rotate(${r} 50 34)"/>`).join('') + dot(50, 34, 11, b),
    hands: (a, b) => fill('M50 92C10 64 4 44 6 30 8 12 34 4 50 26 66 4 92 12 94 30c2 14-4 34-44 62z', b) + fill('M44 28h12v14h14v12H56v14H44V54H30V42h14z', '#fff'),
    clock: (a, b) => bar(0, 14, 100, 72, '#140b06', 8) + `<text x="50" y="58" font-size="34" text-anchor="middle" class="fa" fill="${a}">2:25</text>` + bar(10, 68, 80, 4, a, 2) + bar(10, 76, 46, 4, '#7a5530', 2) + dot(16, 24, 3, '#ff6a3d'),
    mega: (a, b) => fill('M8 38h22l44-26v70L30 58H8z', a) + fill('M18 60h16l6 30H26z', a) + line('M84 32c6 8 6 22 0 30M93 22c10 14 10 36 0 50', b, 6),
    chat: (a, b, c) => bar(20, 2, 60, 96, c, 12) + bar(26, 12, 48, 74, '#dff6f1', 4) + bar(31, 20, 32, 14, a, 6) + bar(37, 39, 32, 14, c, 6) + bar(31, 58, 36, 20, a, 6),
    dial: (a, b) => line('M30 46V28a20 20 0 0 1 40 0v18', '#dfe5ea', 10) + bar(12, 42, 76, 56, a, 10) + [0, 1, 2, 3].map(i => bar(19 + i * 16, 54, 13, 30, '#20242c', 3) + `<text x="${25.5 + i * 16}" y="75" font-size="16" text-anchor="middle" class="fa" fill="#fff">${'2580'[i]}</text>`).join(''),
    battery: (a, b) => [6, 54].map((x, i) => bar(x + 13, 2, 14, 10, '#c3cbd0', 2) + bar(x, 9, 40, 89, i ? '#e3291c' : a, 5) + bar(x, 28, 40, 30, '#fff') + `<text x="${x + 20}" y="48" font-size="13" text-anchor="middle" class="fn" fill="#141414">${i ? 'MP4' : 'WMV'}</text>` + bar(x + 5, 12, 5, 82, '#ffffff55', 2)).join(''),
    bubbles: (a, b, c) => fill('M8 12h52a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H30L16 60V48H8a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z', c) + line('M16 30l8 8 18-18', '#7fe07a', 7) + dot(80, 66, 14, c) + dot(52, 80, 9, c) + dot(82, 32, 6, c) + dot(76, 61, 4, '#fff') + dot(49, 77, 3, '#fff'),
    scissors: (a, b) => bar(46, 12, 48, 62, '#fff', 3) + line('M56 28h28M56 40h28M56 52h16', '#9db3ab', 3) + `<g transform="rotate(-18 40 50)">${fill('M37 4 47 62h-8zM43 4 33 62h8z', '#cfd7dc')}<circle cx="28" cy="78" r="13" fill="none" stroke="${b}" stroke-width="8"/><circle cx="54" cy="78" r="13" fill="none" stroke="${b}" stroke-width="8"/>${dot(40, 58, 3, '#141414')}</g>`,
    cassette: (a, b, c) => bar(0, 16, 100, 68, c, 7) + bar(8, 24, 84, 36, a, 4) + bar(26, 34, 48, 20, c, 10) + dot(37, 44, 7, a) + dot(63, 44, 7, a) + dot(37, 44, 2.5, c) + dot(63, 44, 2.5, c) + fill('M22 84l5-16h46l5 16z', a),
    keyhole: (a, b) => bar(14, 2, 72, 96, a, 8) + dot(50, 40, 17, '#1b2a5c') + fill('M42 44h16l8 36H34z', '#1b2a5c') + dot(24, 14, 3, '#1b2a5c') + dot(76, 14, 3, '#1b2a5c') + dot(24, 86, 3, '#1b2a5c') + dot(76, 86, 3, '#1b2a5c'),
    phone: (a, b) => bar(20, 0, 60, 100, '#1c1536', 11) + bar(25, 9, 50, 80, a, 4) + bar(30, 15, 40, 32, b, 6) + dot(50, 31, 10, '#1c1536') + line('M50 26v5l4 3', b, 2.5) + [0, 1, 2, 3, 4, 5].map(i => bar(30 + i % 3 * 14.5, 54 + (i / 3 | 0) * 15, 11, 11, ['#ff5a48', '#12a57c', '#2a55ea', '#ffd333', '#7b5cf0', '#35b6e8'][i], 3)).join(''),
    menorah: (a, b) => line('M50 92V24M10 28c0 26 80 26 80 0M20 28c0 18 60 18 60 0M30 28c0 11 40 11 40 0M40 28c0 5 20 5 20 0M34 94h32', a, 4) + [10, 20, 30, 40, 50, 60, 70, 80, 90].map(x => fill(`M${x} ${x === 50 ? 4 : 10}c4 5 4 10 0 13-4-3-4-8 0-13z`, b, 'class="flame"')).join(''),
    key: (a, b) => `<g transform="rotate(-38 50 50)"><circle cx="24" cy="50" r="17" fill="none" stroke="${b}" stroke-width="11"/>${bar(40, 45, 58, 11, b, 2)}${bar(74, 54, 8, 16, b)}${bar(88, 54, 8, 12, b)}</g>`,
    star: (a, b) => [0, 45, 90, 135].map(r => `<ellipse cx="50" cy="50" rx="13" ry="48" fill="${a}" transform="rotate(${r} 50 50)"/>`).join('') + dot(50, 50, 15, b),
    plug: (a, b) => line('M50 100V74', b, 7) + fill('M22 38h56v14a28 28 0 0 1-56 0z', a) + bar(32, 12, 9, 26, '#6b757b', 2) + bar(59, 12, 9, 26, '#6b757b', 2),
};
const photo = (p, x, y, w, h) => p.og ? `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 1200 630" preserveAspectRatio="xMidYMid slice"><image href="${esc(p.og)}" width="1200" height="630"/></svg>`
    : `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${p.pic.slice(1).join(' ')}" preserveAspectRatio="xMidYMid slice"><image href="/img/work/${p.pic[0]}${p.pic[0] === 'room' ? '' : '-700'}.webp" width="700" height="438" preserveAspectRatio="xMidYMid slice"/></svg>`;

const joined = p => p.t.join(' ');
// The flat side of a box: the name running up it, and a barcode.
const side = (p, d, h) => svg(d, h, bar(0, 0, d, h, p.c[0]) + `<g transform="translate(${d / 2} ${h - 14}) rotate(-90)">${type([joined(p)], 0, -d * .15, h - 28, d * .42, p.c[3], p.f, 'start').out}</g>` + bar(0, 0, d, h, '#0000002e'));
const cube = (p, w, h, d, front) => ({ w, h, html: `<span class="cube" style="--d:${d}"><span class="face">${front}</span><span class="face rt" style="width:calc(${d}*var(--u))">${side(p, d, h)}</span><span class="face lf" style="width:calc(${d}*var(--u))">${side(p, d, h)}</span></span>` });

const SHAPES = {
    box(p) {
        const w = 134, h = p.d ? 186 : 204, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 26, 34, f);
        const top = h - th - 26, s = Math.min(94, top - 22), inner = p.og || p.lay === 'photo' ? photo(p, 0, 0, w, top) + bar(0, top, w, 5, a) : put(p.m, (w - s) / 2, (top - s) / 2 + 5, s, a, b, ink);
        return cube(p, w, h, p.d || 58, svg(w, h, bar(0, 0, w, h, bg) + inner + type(p.t, w / 2, top + 14, w - 26, 34, ink, f).out + bar(0, 0, w, h, 'url(#k-fold)')));
    },
    wide(p) {
        const w = 192, h = 148, [bg, a, b, ink] = p.c, f = p.f || 'fa';
        if (p.t.length === 1) { const th = heightOf(p.t, w - 24, 38, f); return cube(p, w, h, 46, svg(w, h, bar(0, 0, w, h, bg) + put(p.m, 52, 10, h - th - 34, a, b, ink).replace('translate(52', `translate(${(w - (h - th - 34)) / 2}`) + type(p.t, w / 2, h - th - 10, w - 24, 38, ink, f).out + bar(0, 0, w, h, 'url(#k-fold)'))); }
        const th = heightOf(p.t, 88, 30, f), art = p.lay === 'photo' ? photo(p, 100, 0, 92, h) + bar(96, 0, 5, h, a) : put(p.m, 103, 34, 80, a, b, ink);
        return cube(p, w, h, 46, svg(w, h, bar(0, 0, w, h, bg) + art + type(p.t, 10, (h - th) / 2, 80, 30, ink, f, 'start').out + bar(0, 0, w, h, 'url(#k-fold)')));
    },
    // A tin's label is drawn twice, side by side, so sliding it along looks like turning the tin.
    tin(p) {
        const w = 124, h = 166, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 34, 25, f), one = put(p.m, 33, 10, 58, a, b, ink) + type(p.t, w / 2, 130 - th - 2, w - 34, 25, ink, f).out;
        const lid = p.slot ? bar(42, 7, 40, 4, '#3a4247', 2) : p.ring ? `<ellipse cx="62" cy="9" rx="13" ry="3.5" fill="none" stroke="#525b61" stroke-width="3"/>` : '';
        return { w, h, html: svg(w, h, fill(`M0 12v142c0 7 28 12 62 12s62-5 62-12V12z`, 'url(#k-steel)') + `<svg y="20" width="${w}" height="132" viewBox="0 0 ${w} 132"><g class="roll" style="--r:-${w}px">${bar(0, 0, w * 2, 132, bg)}${bar(0, 0, w * 2, 5, a)}${bar(0, 127, w * 2, 5, a)}${one}<g transform="translate(${w})">${one}</g></g></svg>` + fill('M0 12v142c0 7 28 12 62 12s62-5 62-12V12z', 'url(#k-cyl)') + `<ellipse cx="62" cy="11" rx="62" ry="10.5" fill="url(#k-steel)"/><ellipse cx="62" cy="11" rx="54" ry="7.5" fill="#aeb8bd"/>${lid}`) };
    },
    paint(p) {
        const w = 156, h = 170, [bg, a, b, ink] = p.c, th = heightOf(p.t, w - 40, 27), one = put(p.m, 48, 6, 58, a, b, ink) + type(p.t, w / 2, 118 - th - 4, w - 40, 27, ink).out;
        return { w, h, html: svg(w, h, line('M10 58C10-8 146-8 146 58', '#8b949a', 4) + fill('M0 40v116c0 8 35 14 78 14s78-6 78-14V40z', 'url(#k-steel)') + `<svg y="42" width="${w}" height="118" viewBox="0 0 ${w} 118"><g class="roll" style="--r:-${w}px">${bar(0, 0, w * 2, 118, bg)}${one}<g transform="translate(${w})">${one}</g></g></svg>` + fill('M0 40v116c0 8 35 14 78 14s78-6 78-14V40z', 'url(#k-cyl)') + `<ellipse cx="78" cy="40" rx="78" ry="13" fill="url(#k-steel)"/><ellipse cx="78" cy="39" rx="68" ry="9" fill="${a}"/>` + fill('M22 46c0 4 0 34 7 34s6-20 8-24 6-2 7 6 9 8 10-2v-8z', a)) };
    },
    blister(p) {
        const w = 132, h = 206, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 28, 26, f), y = th + 48, bh = h - y - 12, s = Math.min(82, bh - 14);
        return { w, h, html: `<span class="hang">${svg(w, h, `<path fill-rule="evenodd" d="M10 0h112a10 10 0 0 1 10 10v186a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10V10A10 10 0 0 1 10 0zM48 12a5 5 0 0 0 0 10h11a7 7 0 0 0 14 0h11a5 5 0 0 0 0-10H73a7 7 0 0 0-14 0z" fill="${bg}"/>` + type(p.t, w / 2, 36, w - 28, 26, ink, f).out + bar(12, y, w - 24, bh, '#ffffff40', 14) + `<g class="toy">${put(p.m, (w - s) / 2, y + (bh - s) / 2, s, a, b, ink)}</g>` + `<rect x="12" y="${y}" width="${w - 24}" height="${bh}" rx="14" fill="url(#k-glass)" stroke="#ffffff8c" stroke-width="2"/>`)}</span>` };
    },
    bag(p) {
        const w = 138, h = 206, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 32, 30, f);
        return { w, h, html: svg(w, h, fill('M10 8h118l-3 22c8 40 13 90 11 168-28 10-106 10-134 0C0 120 5 70 13 30z', bg) + fill('M7 0h124v22H7z', a) + line('M12 6h114M12 11h114M12 16h114', '#00000026', 1.5) + put(p.m, 24, 40, 88, a, b, ink) + type(p.t, w / 2, h - th - 18, w - 32, 30, ink, f).out + fill('M7 22c4 60-3 120-5 176 4 2 8 3 13 4C10 140 18 80 18 22z', '#00000030') + fill('M131 22c-4 60 3 120 5 176-4 2-8 3-13 4 5-62-3-122-3-180z', '#0000003d') + fill('M30 24c-5 50-6 110-3 178l12 2C35 130 36 70 42 24z', '#ffffff30')) };
    },
    record(p) {
        const w = 184, h = 184, [bg, a, b, ink] = p.c, f = p.f || 'fa';
        return { w, h, html: svg(w, h, `<g class="disc">${dot(92, 92, 86, '#0c0c0e')}${[78, 68, 58, 48, 40].map(r => `<circle cx="92" cy="92" r="${r}" fill="none" stroke="#3a3a42" stroke-width="1.5"/>`).join('')}${fill('M92 92 60 14a86 86 0 0 1 40-8zM92 92l32 78a86 86 0 0 1-40 8z', '#ffffff24')}${dot(92, 92, 30, a)}${dot(92, 92, 4, '#fff')}</g>` + bar(0, 0, w, h, bg, 2) + [66, 52, 38].map((r, i) => `<circle cx="92" cy="78" r="${r}" fill="none" stroke="${a}" stroke-width="${1.5 + i}"/>`).join('') + line('M82 96V54l30-8v40', a, 6) + `<ellipse cx="73" cy="97" rx="11" ry="8" fill="${a}"/><ellipse cx="103" cy="87" rx="11" ry="8" fill="${a}"/>` + type([joined(p)], w / 2, 152, w - 36, 27, ink, f).out + bar(0, 0, w, h, 'url(#k-fold)')) };
    },
    seed(p) {
        const w = 122, h = 172, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 40, 19, f, 4);
        return { w, h, html: `<span class="hang">${svg(w, h, bar(0, 0, w, h, '#fff', 2) + bar(6, 24, w - 12, h - 30, bg) + line('M0 18h122', '#0000001f', 1.5) + bar(40, 7, 42, 5, a, 2) + type(p.t, w / 2, 33, w - 40, 19, ink, f, 'middle', 4).out + put(p.m, 61 - (h - th - 48) / 2, th + 39, h - th - 46, a, b, ink) + bar(0, 0, w, h, 'url(#k-fold)'))}</span>` };
    },
    carton(p) {
        const w = 116, h = 210, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 22, 34, f);
        return cube(p, w, h, 0, svg(w, h, bar(8, 0, 100, 18, a) + line('M8 9h100', '#0000002b', 1.5) + fill('M8 18h100l8 40H0z', a) + fill('M8 18h100L58 58z', '#00000026') + bar(0, 58, w, h - 58, bg) + fill('M0 150c30-18 60 16 116-8v68H0z', a) + type(p.t, w / 2, 68, w - 22, 34, ink, f).out + put(p.m, 58 - (140 - th) / 2 * .96, 74 + th, (134 - th) * .98, '#ffd333', b, ink) + bar(0, 58, w, h - 58, 'url(#k-fold)')));
    },
    jar(p) {
        const w = 130, h = 178, [bg, a, b, ink] = p.c, cs = [a, b, bg, '#12a57c', '#7b5cf0', '#ff7a1a'];
        const plugs = [...Array(9)].map((_, i) => `<g transform="translate(${6 + i % 3 * 36 + (i / 3 | 0) % 2 * 8} ${118 - (i / 3 | 0) * 38}) rotate(${(i * 67) % 80 - 40} 22 22)">${put('plug', 0, 0, 46, cs[i % 6], cs[i % 6])}</g>`).join('');
        return { w, h, html: svg(w, h, fill('M6 44C6 34 14 30 22 28h86c8 2 16 6 16 16v118a14 14 0 0 1-14 14H20a14 14 0 0 1-14-14z', '#ffffff80') + `<svg x="8" y="36" width="114" height="136" viewBox="8 36 114 136"><g class="toy">${plugs}</g></svg>` + bar(18, 116, 94, 48, '#fff', 4) + type(p.t, w / 2, 121, 70, 21, ink, 'fa', 'middle', 4).out + fill('M6 44C6 34 14 30 22 28h86c8 2 16 6 16 16v118a14 14 0 0 1-14 14H20a14 14 0 0 1-14-14z', 'url(#k-glass)', 'stroke="#fff" stroke-width="3"') + bar(14, 4, 102, 26, bg, 5) + bar(14, 4, 102, 26, 'url(#k-cyl)', 5)) };
    },
    case(p) {
        const w = 190, h = 156, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, w - 40, 32, f);
        return { w, h, html: svg(w, h, line('M66 32V14a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v18', ink === '#fff' ? '#20262b' : a, 9) + bar(0, 26, w, 130, bg, 12) + bar(0, 26, w, 130, 'url(#k-fold)', 12) + put(p.m, 63, 36, 98 - th, a, b, ink).replace('translate(63', `translate(${95 - (98 - th) / 2}`) + type(p.t, w / 2, 146 - th, w - 40, 32, ink, f).out + [22, 144].map(x => bar(x, 20, 24, 22, 'url(#k-steel)', 3) + bar(x + 7, 32, 10, 6, '#5b646a', 2)).join('')) };
    },
    spray(p) {
        const w = 112, h = 214, [bg, a, b, ink] = p.c, f = p.f || 'fa', th = heightOf(p.t, 70, 30, f);
        return { w, h, html: svg(w, h, `<g class="puff">${dot(-8, 18, 5, '#fff')}${dot(-20, 10, 4, '#fff')}${dot(-20, 27, 5, '#fff')}${dot(-34, 17, 6, '#fff')}</g>` + fill('M20 8h54c12 0 20 8 20 22H58v14H40V30H26l-6 8c-4-2-5-4-4-8l4-6h-8V10z', b) + line('M34 32c0 10-6 14-10 18', b, 6) + bar(36, 42, 28, 16, '#fff') + fill('M34 58h32c2 22 40 26 40 56v88a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12v-88c0-30 26-34 28-56z', bg) + bar(14, 112, 84, 92, a, 8) + put(p.m, 34, 116, 88 - th - 6, bg, b, ink) + type(p.t, 56, 198 - th, 70, 30, ink, f).out + fill('M34 58h32c2 22 40 26 40 56v88a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12v-88c0-30 26-34 28-56z', 'url(#k-cyl)')) };
    },
    tub(p) {
        const w = 146, h = p.corn ? 196 : 184, [bg, a, b, ink] = p.c, f = p.f || 'fa', top = p.corn ? 46 : 44, th = heightOf(p.t, 74, 22, f);
        const corn = [[24, 40], [48, 34], [74, 38], [100, 33], [122, 41], [36, 20], [62, 16], [88, 18], [110, 22], [74, 4]].map(([x, y], i) => `<g class="${i > 4 ? 'pop' : ''}" style="--i:${i}">${dot(x - 7, y, 10, '#fff3c4')}${dot(x + 7, y - 2, 10, '#ffe89a')}${dot(x, y + 7, 9, '#fff8dc')}${dot(x, y - 6, 8, b)}</g>`).join('');
        const flaps = line('M14 52C14-10 132-10 132 52', '#8b949a', 3.5) + fill('M10 44 34 22h78l24 22z', '#e9e4dc') + fill('M10 44 34 22l10 22zM136 44l-24-22-10 22z', '#d5cec3');
        const stripes = p.corn ? [0, 1, 2, 3].map(i => fill(`M${10 + i * 36} ${top}h18L${36 + i * 24 - 3} ${h}h-12z`.replace(/L\S+ \S+h-12/, `L${33 + i * 23} ${h}h-11.5`), a)).join('') : dot(73, 108, 46, a);
        return { w, h, html: svg(w, h, (p.corn ? corn : flaps) + fill(`M4 ${top}h138L120 ${h}H26z`, bg) + stripes + (p.corn ? dot(73, 122, 46, a) + `<circle cx="73" cy="122" r="46" fill="none" stroke="${bg}" stroke-width="4"/>` : '') + type(p.t, 73, (p.corn ? 122 : 108) - th / 2 + 1, 74, 22, p.corn ? ink : '#7a1f05', f).out + fill(`M4 ${top}h138L120 ${h}H26z`, 'url(#k-fold)') + (p.corn ? bar(0, top - 3, w, 7, a, 3) : '')) };
    },
};
const pack = p => { const k = SHAPES[p.s](p); return `<span class="pk s-${p.s}" data-pack="${esc(p.id)}" style="--w:${k.w};--h:${k.h}" aria-hidden="true">${k.html}</span>`; };

const WISHES = ['I like this one.', 'I’d like something like this.', 'How does it work?', 'Can you help me with mine?'];
const BASKET_BACK = '<svg class="bk-back" viewBox="0 0 260 250" aria-hidden="true"><path d="M52 128C52 20 208 20 208 128" fill="none" stroke="#12309a" stroke-width="9"/><path d="M10 122h240l-8 34H18z" fill="#12309a"/></svg>';
const BASKET_FRONT = `<svg class="bk-front" viewBox="0 0 260 250" aria-hidden="true"><path d="M8 130h244l-22 106a12 12 0 0 1-12 10H42a12 12 0 0 1-12-10z" fill="#2a55ea"/>${[0, 1, 2].map(r => [...Array(9 - r)].map((_, i) => `<rect x="${33 + r * 4 + i * (22 - r * .2) + r * 4}" y="${156 + r * 28}" width="10" height="19" rx="5" fill="#12309a"/>`).join('')).join('')}<path d="M2 122a6 6 0 0 1 6-6h244a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="#4f76ff"/></svg>`;

export function start({ stage, stops, toast }) {
    const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const main = $('main'), projects = $('#projects'), grid = $('#projects-grid'), form = $('#contact-form'), box = form.elements.message;
    document.body.append(gauge); grid.classList.add('shelf');

    // --- Stock ---
    const shelf = new Map();
    const bare = u => u.replace(/^https?:\/\/(www\.)?|\/+$/gi, '').toLowerCase();
    const find = url => STOCK.find(p => p.re.test(url.toLowerCase()));
    const enrol = (id, base, o) => { const was = shelf.get(id); shelf.set(id, { ...base, ...was, ...Object.fromEntries(Object.entries(o).filter(([, v]) => v)), id }); return shelf.get(id); };
    const words = n => (n?.textContent || '').trim();
    const added = id => basket.has(id);
    const addLabel = id => added(id) ? `${icon(I.out)}Take out` : `${icon(I.add)}Add to basket`;
    const addButton = p => `<button type="button" class="add" data-add="${esc(p.id)}" aria-label="${added(p.id) ? `Take ${esc(p.name)} out of the basket` : `Add ${esc(p.name)} to the basket`}">${addLabel(p.id)}</button>`;

    let saved = []; try { saved = JSON.parse(localStorage.getItem('shop_basket')) || []; } catch { /* storage blocked */ }
    const basket = new Map(Array.isArray(saved) ? saved.filter(x => Array.isArray(x) && WISHES[x[1]]) : []);

    // Featured products in the window
    const first = stops[0], end = stops.at(-1);
    for (const li of stops.slice(1, -1)) {
        const a = $('a.btn', li), name = words($('h2', li)), base = find(a?.href || name.replace(/\s/g, '-')) || stranger(a?.href || '', name, words($('p', li)), '');
        const p = enrol(base.id || bare(a?.href || name), base, { name, lead: words($('p', li)), url: a?.href, go: words(a) });
        li.dataset.id = p.id;
        li.prepend(el(`<button type="button" class="see" data-see="${esc(p.id)}" aria-haspopup="dialog" aria-label="Look at ${esc(name)}">${pack(p)}</button>`));
        li.append(el(addButton(p)));
    }
    // The rest of the stock. The list is refilled from the database after load, so this runs again whenever it changes.
    function stockShelves() {
        for (const li of grid.children) {
            const a = $('a', li); if (!a || $('.pk', a)) continue;
            const url = a.getAttribute('href'), name = words($('h3', li)), text = words($('p', li)), img = $('img', a)?.getAttribute('src'), base = find(url) || stranger(url, name, text, img);
            const p = enrol(base.id || bare(url), base, { text, url: a.href, og: base.og }), was = shelf.get(p.id);
            was.name ||= name; was.pic0 = img; was.find = `${name} ${was.name} ${text} ${KINDS.find(k => k[0] === p.k)[1]}`.toLowerCase();
            li.dataset.id = p.id; a.dataset.see = p.id; a.setAttribute('aria-haspopup', 'dialog');
            a.prepend(el(pack(p))); li.append(el(addButton(p)));
        }
        for (const id of [...basket.keys()]) if (!shelf.has(id) && grid.children.length) basket.delete(id);
    }

    // --- Front of the shop ---
    const [browse, all] = $$('.go .btn', first);
    all.textContent = 'See everything I’ve built'; first.querySelector('.go').prepend(all); all.classList.remove('line');
    browse.remove();
    $('.go', first).append(el(`<button type="button" class="btn line" data-surprise>${icon(I.dice)}Pick one for me</button>`));
    $('h2', end).textContent = 'This shelf is free';
    end.prepend(el(`<svg class="gaps" viewBox="0 0 520 170" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round"><rect x="6" y="30" width="96" height="138" rx="4"/><path d="M134 60c0-8 96-8 96 0v100c0 8-96 8-96 0zM134 60c0 9 96 9 96 0"/><path d="M262 34h100l-6 20c10 50 10 80 8 114H260c-2-34-2-64 8-114z"/><rect x="392" y="62" width="122" height="106" rx="10"/><path d="M430 62V46h46v16"/></g><text x="54" y="112" text-anchor="middle" class="fa" font-size="30" fill="currentColor">?</text><text x="453" y="128" text-anchor="middle" class="fa" font-size="30" fill="currentColor">?</text></svg>`));

    // --- Aisles: filters and search ---
    main.insertBefore(projects, $('#about'));
    grid.before(el(`<div class="aisles"><div class="signs" role="group" aria-label="Show">${KINDS.map(([k, n], i) => `<button type="button" data-kind="${k}" aria-pressed="${!i}">${n} <b></b></button>`).join('')}</div><label class="hunt"><span>${icon(I.find)}Search the shop</span><input type="search" autocomplete="off"></label><p class="count" role="status"></p></div>`));
    $('.aisles').before(el('<svg class="burst" viewBox="0 0 200 200" role="img" aria-label="Everything is free to look at"><path d="' + [...Array(36)].map((_, i) => { const r = i % 2 ? 84 : 98, t = i * Math.PI / 18; return `${i ? 'L' : 'M'}${(100 + r * Math.sin(t)).toFixed(1)} ${(100 - r * Math.cos(t)).toFixed(1)}`; }).join('') + 'z" fill="#ffd333"/><g transform="rotate(-9 100 100)" text-anchor="middle" fill="#12261f"><text x="100" y="72" class="fa" font-size="17">Everything is</text><text x="100" y="119" class="fw" font-size="50">Free</text><text x="100" y="146" class="fa" font-size="22">to look at</text></g></svg>'));
    grid.after(el('<div class="none" hidden><p>Nothing on the shelf by that name.</p><button type="button" class="btn" data-reset>Show everything again</button><a class="btn line" href="#contact">Ask me about it</a></div>'));
    const seek = $('.hunt input'), count = $('.count'); let kind = 'all';
    function sort(slide) {
        const q = seek.value.trim().toLowerCase(), lis = [...grid.children], fits = (li, k) => { const p = shelf.get(li.dataset.id); return p && (k === 'all' || p.k === k) && q.split(/\s+/).every(w => p.find.includes(w)); };
        const apply = () => {
            let n = 0; for (const li of lis) { li.hidden = !fits(li, kind); n += !li.hidden; }
            for (const b of $$('.signs button')) { b.setAttribute('aria-pressed', b.dataset.kind === kind); $('b', b).textContent = lis.filter(li => fits(li, b.dataset.kind)).length; }
            count.textContent = `${things(n)} on the shelves`; $('.none').hidden = n > 0;
        };
        if (!slide || still || !document.startViewTransition) return apply();
        lis.forEach((li, i) => li.style.viewTransitionName = 'pack-' + i);
        document.startViewTransition(apply).finished.finally(() => lis.forEach(li => li.style.viewTransitionName = ''));
    }
    const restock = () => { stockShelves(); sort(); };
    restock();
    new MutationObserver(() => { if ($$('a', grid).some(a => !$('.pk', a))) restock(); }).observe(grid, { childList: true });
    seek.addEventListener('input', () => sort());

    // --- Dialogs ---
    const product = el('<dialog id="product" aria-labelledby="product-h"></dialog>'), bag = el('<dialog id="bag" aria-labelledby="bag-h"></dialog>');
    document.body.append(product, bag);
    const repoOf = p => $$('#opensource li').find(li => $('h3', li) && $$('a', li).some(a => bare(a.href) === bare(p.url || '-') || find(a.href)?.id === p.id));
    function show(id) {
        const p = shelf.get(id); if (!p) return;
        const repo = repoOf(p), code = /github\.com/i.test(p.url || ''), shot = p.shot ? `/img/work/${p.shot}.webp` : p.pic0;
        const inside = [...(p.in || [`One thing I made, called ${p.name}`]), ...(repo ? [`Code you can read, mostly in ${words($('.repo span', repo))}`] : [])];
        product.innerHTML = `<div class="stand" style="--c:${p.c[0]}">${pack(p)}</div><div class="page"><h2 id="product-h" tabindex="-1">${esc(p.name)}</h2><p class="free">Free to look</p>
            ${p.lead ? `<p class="lead">${esc(p.lead)}</p>` : ''}${p.text && p.text !== p.lead ? `<p class="more">${esc(p.text)}</p>` : ''}
            ${shot ? `<img src="${esc(shot)}" alt="A picture of ${esc(p.name)}">` : ''}
            <section class="inside"><h3>What’s in the box</h3><ul>${inside.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
            <div class="acts">${p.url ? `<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">${icon(I.see)}${code ? 'See it on GitHub' : 'Open the real site'}</a>` : ''}<span class="addspot">${addButton(p)}</span><button type="button" class="btn line" data-next="${esc(id)}">Next product${icon(I.next)}</button><button type="button" class="btn line" data-close>Close</button></div>`;
        if (!product.open) product.showModal();
        product.scrollTop = 0; $('#product-h').focus({ preventScroll: true });
    }
    const pile = ids => { const rows = Math.ceil(ids.length / 4); return `<span class="bk" aria-hidden="true">${BASKET_BACK}<span class="bk-items">${ids.map((id, i) => { const row = i / 4 | 0; return `<span style="left:${28 + i % 4 * 14 + (row % 2) * 3}%;bottom:${34 + row * Math.min(13, 46 / rows)}%;rotate:${(i * 53) % 23 - 11}deg;z-index:${50 - row}">${pack(shelf.get(id))}</span>`; }).join('')}</span>${BASKET_FRONT}</span>`; };
    const inBasket = () => [...basket.keys()].filter(id => shelf.has(id));
    function showBag() {
        const ids = inBasket();
        bag.innerHTML = `<div class="stand">${pile(ids)}</div><div class="page"><h2 id="bag-h" tabindex="-1">Your basket</h2>${ids.length
            ? `<p>Tell me what you think of each one. At the till I’ll turn it into a message you can send me.</p><ul class="lines">${ids.map(id => `<li><span class="mini">${pack(shelf.get(id))}</span><label>${esc(shelf.get(id).name)}<select data-wish="${esc(id)}">${WISHES.map((w, i) => `<option value="${i}"${i === basket.get(id) ? ' selected' : ''}>${w}</option>`).join('')}</select></label><button type="button" class="add" data-add="${esc(id)}" aria-label="Take ${esc(shelf.get(id).name)} out of the basket">${icon(I.out)}Take out</button></li>`).join('')}</ul>`
            : '<p>It’s empty. Add anything you like the look of, and it’ll show up here.</p>'}</div>
            <div class="acts">${ids.length ? `<button type="button" class="btn" data-till>${icon(I.till)}Go to the till</button><button type="button" class="btn line" data-empty>${icon(I.bin)}Empty the basket</button>` : ''}<button type="button" class="btn line" data-close>Keep looking</button></div>`;
        if (!bag.open) { bag.showModal(); $('#bag-h').focus({ preventScroll: true }); }
    }

    // --- Basket ---
    const carry = el('<button type="button" id="carry" aria-haspopup="dialog"></button>'); document.body.append(carry);
    function weigh() {
        const ids = inBasket();
        carry.innerHTML = `${pile(ids)}<span class="tab">Basket: ${ids.length ? things(ids.length) : 'empty'}</span>`;
        carry.classList.toggle('bare', !ids.length);
        try { localStorage.setItem('shop_basket', JSON.stringify([...basket])); } catch { /* storage blocked */ }
        for (const b of $$('#top .add,#projects .add,#product .add')) {
            const p = shelf.get(b.dataset.add); if (!p) continue;
            b.innerHTML = addLabel(p.id); b.setAttribute('aria-label', added(p.id) ? `Take ${p.name} out of the basket` : `Add ${p.name} to the basket`);
            b.closest('li')?.classList.toggle('taken', added(p.id));
        }
        print();
    }
    function fly(from) {
        if (still || !from) return;
        const a = from.getBoundingClientRect(), b = carry.getBoundingClientRect(); if (!a.width) return;
        const ghost = from.cloneNode(true); ghost.classList.add('ghost'); ghost.style.left = a.left + 'px'; ghost.style.top = a.top + 'px'; ghost.style.setProperty('--u', getComputedStyle(from).getPropertyValue('--u'));
        ($('dialog[open]') || document.body).append(ghost);
        const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + 30 - a.top - a.height / 2;
        ghost.animate([{ transform: 'none' }, { transform: `translate(${x * .45}px,${Math.min(y * .3, -60)}px) rotate(-14deg) scale(.8)`, offset: .45 }, { transform: `translate(${x}px,${y}px) rotate(10deg) scale(.3)` }], { duration: 620, easing: 'cubic-bezier(.4,.1,.5,1)' }).finished.finally(() => ghost.remove());
        carry.animate([{ transform: 'none' }, { transform: 'translateY(9px) rotate(2deg)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 420, delay: 560 });
    }
    function swap(id, source) {
        if (added(id)) basket.delete(id); else { basket.set(id, 0); fly(source); }
        weigh();
    }

    // --- Counter: till, receipt and message ---
    $('#contact').append(el(`<div class="till"><svg viewBox="0 0 300 214" aria-hidden="true"><path d="M84 30h132v52H84z" fill="#12261f"/><path d="M92 38h116v36H92z" fill="#c7f5d5"/><text x="150" y="63" text-anchor="middle" class="fa" font-size="17" fill="#12261f">Free to look</text><path d="M138 82h24v20h-24z" fill="#a5160d"/><path d="M52 98h196l28 72H24z" fill="#ff5a48"/>${[0, 1, 2].map(r => [...Array(5)].map((_, i) => `<rect x="${66 + i * 36 - r * 4 + i * r * 2}" y="${108 + r * 19}" width="24" height="13" rx="3" fill="${i === 4 ? '#ffd333' : '#fff'}"/>`).join('')).join('')}<path d="M14 170h272v36a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#e3291c"/><path d="M52 188h196v10H52z" fill="#3b0803"/></svg><div class="roll-out"><div class="receipt"></div></div></div>`));
    let printed = false, written = '';
    const receipt = $('.receipt');
    function print() {
        const ids = inBasket(), now = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        const bars = [...'shalomkarr'].flatMap(c => [...c.charCodeAt(0).toString(2)]).map((b, i) => +b ? `<rect x="${i * 3}" width="2.200" height="40"/>` : '').join('');
        receipt.innerHTML = `<h3>Shalom Karr’s shop</h3><p>Cleveland, Ohio<br>${now}</p>${ids.length
            ? `<ul>${ids.map(id => `<li><span>${esc(shelf.get(id).name)}</span><span>Free</span></li>`).join('')}</ul><p class="sum"><span>${things(ids.length)}</span><span>Free</span></p><p>${printed ? 'It’s all in the message box. Nothing is sent until you press “Send message”.' : 'Ready when you are.'}</p>${printed ? '' : `<button type="button" class="btn" data-till>${icon(I.till)}Put it in my message</button>`}<button type="button" class="btn line" data-bag>Change the basket</button>`
            : '<p class="sum"><span>0 things</span><span>Free</span></p><p>Put a few things in your basket and they’ll be listed here.</p><a class="btn line" href="#projects">Go to the shelves</a>'}<svg class="bars" viewBox="0 0 210 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><p>Thanks for coming in. No returns, but do come back.</p>`;
    }
    function checkOut() {
        const ids = inBasket(); if (!ids.length) return;
        const text = `Hi Shalom,\n\nI had a look round your shop and put ${ids.length === 1 ? 'this' : 'these'} in my basket:\n\n${ids.map(id => `- ${shelf.get(id).name}: ${WISHES[basket.get(id)]}`).join('\n')}\n`;
        box.value = written && box.value.includes(written) ? box.value.replace(written, () => text) : box.value.trim() ? `${box.value.trimEnd()}\n\n${text}` : text;
        written = text; printed = true; box.style.height = 'auto'; box.style.height = Math.min(box.scrollHeight + 6, 460) + 'px';
        if (bag.open) bag.close();
        print();
        const head = $('#contact h2'); head.tabIndex = -1; head.focus({ preventScroll: true }); (innerWidth < 700 ? form : $('#contact')).scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
        if (!still) receipt.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: 1900, delay: 500, easing: 'steps(22,end)', fill: 'backwards' });
        toast('Your basket is in the message box. Press “Send message” when you’re happy with it.');
    }
    form.addEventListener('reset', () => { written = ''; printed = false; box.style.height = ''; print(); });

    document.addEventListener('click', e => {
        const hit = s => e.target.closest(s), t = e.target;
        const add = hit('[data-add]');
        if (add) { const id = add.dataset.add, home = add.closest('li,dialog'); printed = false; swap(id, home && !bag.contains(add) ? $('.pk', home) : null); if (bag.contains(add)) { showBag(); ($('.lines .add', bag) || $('[data-close]', bag)).focus(); } return; }
        const see = hit('[data-see]') || (hit('.stop[data-id] h2') && hit('.stop'));
        if (see && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); return show(see.dataset.see || see.dataset.id); }
        if (hit('[data-surprise]')) { const ids = [...shelf.keys()]; return show(ids[Math.random() * ids.length | 0]); }
        const next = hit('[data-next]'); if (next) { const ids = [...shelf.keys()]; return show(ids[(ids.indexOf(next.dataset.next) + 1) % ids.length]); }
        const sign = hit('[data-kind]'); if (sign) { kind = sign.dataset.kind; return sort(true); }
        if (hit('[data-reset]')) { kind = 'all'; seek.value = ''; sort(true); return seek.focus(); }
        if (hit('#carry') || hit('[data-bag]')) return showBag();
        if (hit('[data-empty]')) { basket.clear(); printed = false; weigh(); return showBag(); }
        if (hit('[data-till]')) return checkOut();
    });
    bag.addEventListener('change', e => { const s = e.target.closest('[data-wish]'); if (s) { basket.set(s.dataset.wish, +s.value); printed = false; weigh(); } });

    // The basket steps aside at the counter, where the receipt already lists what is in it.
    const near = new Set();
    new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? near.add(x.target) : near.delete(x.target)); carry.classList.toggle('away', near.size > 0); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#contact'));
    new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? near.add(x.target) : near.delete(x.target)); carry.classList.toggle('away', near.size > 0); }).observe($('.foot-end'));

    // --- The rest of the shop ---
    $('#about').append(el('<p class="badge"><b>Shalom</b>Happy to help</p>'));
    $('#skills').append(el(`<p class="keep-dry">Store in a cool, dry browser.</p>`));
    $('#opensource h2').textContent = 'Open source: take one free';

    root.classList.add('shopping');
    weigh();
    // Package lettering is measured, so it is set again once the real typeface has arrived.
    Promise.all(['900 100px Anybody', '400 100px "Young Serif"'].map(f => document.fonts.load(f))).then(() => {
        widths = {};
        for (const n of $$('.pk')) { const p = shelf.get(n.dataset.pack); if (p) n.replaceWith(el(pack(p))); }
    }).catch(() => {});
}
