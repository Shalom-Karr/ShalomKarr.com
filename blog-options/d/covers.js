// Turns any post into a cover: which title it belongs to, which drawing, which inks, which layout, which words.
import { A } from './scenes1.js';
import { B } from './scenes2.js';
import { C } from './scenes3.js';
import { esc } from './core.js';
const SCENES = { ...A, ...B, ...C };

// Inks. s1 and s2 are the sky, k the darkest, w the lightest, a and b the two loud ones.
const ink = (s1, s2, k, d, m, l, w, a, b) => ({ s1, s2, k, d, m, l, w, a, b, skin: '#e9b58f', hair: '#4a2a1e' });
export const INKS = {
    dusk: ink('#1d2b5c', '#e9826b', '#121a3a', '#2c3f7a', '#5c6db3', '#f6c79a', '#fff3df', '#f7b93e', '#d9485a'),
    night: ink('#0f1d45', '#2a559a', '#0a1230', '#1c3470', '#4b78b8', '#a9d0ec', '#f3f7ff', '#ffc93c', '#ef6f53'),
    moss: ink('#dfe7c5', '#b2cb98', '#16342c', '#2d5a45', '#6a9a62', '#cfdfa6', '#fbfbee', '#f08a35', '#c8373f'),
    tomato: ink('#e4472f', '#f59158', '#3a0f1c', '#8f1f2b', '#f29a66', '#ffd2a3', '#fff4e4', '#ffd143', '#1f6f78'),
    sea: ink('#0f6e78', '#7fcdbb', '#072d36', '#0b4b57', '#35998f', '#bfe6d3', '#f7fcf2', '#ff8a4c', '#e2564b'),
    lilac: ink('#cdbfe6', '#f6d8d6', '#2a1c4a', '#58408f', '#9479c6', '#eadcf4', '#fffafc', '#f5bd3a', '#e8573b'),
    mustard: ink('#f3b62f', '#fbe08c', '#2b2113', '#7d4a14', '#d98a1e', '#fde7a9', '#fffaea', '#d8402f', '#1d5f6e'),
    sky: ink('#5fb3e0', '#d7eef2', '#12304f', '#2a6a9e', '#7db8d8', '#c9e6ee', '#ffffff', '#f7c53b', '#ef5b3c'),
    rose: ink('#f2a3a0', '#fbdfc9', '#451a35', '#98345a', '#dd6a76', '#fbd5c8', '#fff7f1', '#f6b93b', '#2c7a7b'),
    slate: ink('#dbe5ea', '#c2d2da', '#17222c', '#3e5566', '#8aa3b2', '#d7e3e8', '#ffffff', '#f3b52e', '#e2432f'),
    plum: ink('#3a1647', '#b8406f', '#1c0a28', '#5c2466', '#a9528f', '#f3b6c2', '#fff1ee', '#ffb53d', '#36b1a8'),
    pine: ink('#123f3a', '#3d8f6d', '#082522', '#1a5a4d', '#56a583', '#c8e6c4', '#f6fbef', '#ffb03a', '#ef5d4e'),
};
const names = Object.keys(INKS);

// The titles on the rack. `is` places a future post that no drawing rule recognises.
export const TITLES = {
    robots: { name: 'Small Robots', tag: 'For people who make the chat do things', is: /groupme|bot\b|bots\b|webhook|apps.script|automation/ },
    night: { name: 'Night Shift', tag: 'What the AI did while you slept', is: /\bai\b|claude|gemini|gpt|agent|llm|prompt/ },
    flip: { name: 'Flip', tag: 'Small phones, big ideas', is: /phone|sms|kosher|android|text messag|voice/ },
    lock: { name: 'Lock & Key', tag: 'How things break and how they hold', is: /secur|audit|phish|scam|hack|reverse|password|encrypt|privacy/ },
    sundown: { name: 'Sundown', tag: 'Jewish time, kept by computers', is: /jewish|zmanim|shul|shabb|halach|torah|hebrew|yeshiva|luach/ },
    rows: { name: 'Rows & Columns', tag: 'Numbers that earn their keep', is: /sql|analytic|data|postgres|spreadsheet|report/ },
    door: { name: 'Front Door', tag: 'Websites, and who comes to them', is: /portfolio|website|e.?commerce|client|case.study|clinic|seo|design/ },
    cloud: { name: 'Cloudland', tag: 'No servers were harmed', is: /cloud|serverless|hosting|domain|dns|deploy|email/ },
    vanilla: { name: 'Vanilla', tag: 'The magazine of plain JavaScript', is: /javascript|css|vanilla|animation|browser|pwa|canvas|three/ },
    bold: { name: 'Bold & Italic', tag: 'Make your words look better', is: /markdown|bbcode|html|writing|format/ },
    square: { name: 'Town Square', tag: 'News and neighbors', is: /news|community|forum|discourse|moderat/ },
    step: { name: 'Step One', tag: 'Start here, bring coffee', is: /beginner|tutorial|guide|intro|how to|first/ },
    corner: { name: 'The Corner', tag: 'Whatever turned up this week', is: /./ },
};

// One line per drawing: title, layout, inks, the subject it was drawn for, and the wider words that may borrow it later.
const RULES = [
    ['nightshift', 'night', 'comic', 'night', /automatic-ai|solved an employee/, /agent|claude|autonomous|overnight|help.?desk/],
    ['record', 'sundown', 'full', 'plum', /sk music/, /music|song|audio|playlist|hebrew/],
    ['exploded', 'lock', 'frame', 'mustard', /reverse.engineering/, /decompil|firmware|hardware|driver|kernel|teardown/],
    ['keygate', 'lock', 'pocket', 'dusk', /windows.*pin/, /windows|recover|password|login|locked/],
    ['plan', 'vanilla', 'full', 'night', /home architect/, /3d|three-js|planner|svg|floor|map|architect/],
    ['platelock', 'lock', 'top', 'tomato', /noshnet/, /audit|restaurant|review|vulnerab/],
    ['shulboard', 'sundown', 'frame', 'sea', /luach/, /display|kiosk|schedule|board|minyan/],
    ['plugin', 'square', 'full', 'lilac', /discourse/, /plugin|extension|add-on|integration|mcp/],
    ['rowhouses', 'door', 'full', 'dusk', /baltimore/, /community|resource|nonprofit|assistance|city/],
    ['ballpark', 'robots', 'full', 'night', /mlb/, /sport|score|baseball|game day|live score/],
    ['omer', 'sundown', 'top', 'dusk', /sefira|omer/, /counting|holiday|calendar|shavuos|pesach/],
    ['eye', 'rows', 'frame', 'tomato', /google analytics/, /tracking|privacy|cookies|surveil/],
    ['phish', 'lock', 'comic', 'sea', /smishing/, /phish|scam|fraud|spam|malware/],
    ['flipcinema', 'flip', 'full', 'tomato', /youtube on/, /video|ffmpeg|film|stream|movie/],
    ['twins', 'bold', 'pocket', 'mustard', /markdown and bbcode/, /markdown|syntax|cheat|compare/],
    ['robotcloud', 'robots', 'full', 'sky', /deploying.*groupme/, /serverless|worker|lambda|cron|hosted/],
    ['pigeon', 'robots', 'frame', 'rose', /email notification bot/, /notif|alert|forward|deliver/],
    ['pulse', 'rows', 'full', 'pine', /real-time analytics/, /real.?time|monitor|metrics|dashboard|uptime/],
    ['washer', 'door', 'frame', 'sky', /spincycle/, /rental|laundry|appliance|shop|store/],
    ['typewriter', 'night', 'top', 'mustard', /blog from scratch/, /blog|write|content|author/],
    ['gallery', 'door', 'frame', 'rose', /developer portfolio/, /portfolio|cursor|design|gallery|glass/],
    ['stetho', 'door', 'full', 'sea', /healthcare/, /health|hospital|corporate|office|operations|billing/],
    ['conductor', 'night', 'full', 'plum', /embracing ai/, /\bai\b|orchestr|team|copilot|codex|llm/],
    ['kite', 'door', 'full', 'sky', /every child/, /child|therapy|kids|school|camp/],
    ['bridge', 'door', 'full', 'dusk', /new bridges/, /clinic|bridge|migrat|platform|move/],
    ['birds', 'cloud', 'frame', 'pine', /markdown-first blog/, /publish|static|pages|cms|press/],
    ['chess', 'vanilla', 'pocket', 'sea', /classic games/, /game|chess|algorithm|puzzle|minimax/],
    ['mailbox', 'cloud', 'map', 'night', /zoho/, /mail|smtp|inbox|dkim|mx record/],
    ['fielddoor', 'lock', 'pocket', 'moss', /web app secure/, /secure|public|access|permission|auth/],
    ['thermostat', 'robots', 'full', 'plum', /nest/, /thermostat|smart home|iot|weather|device/],
    ['cloche', 'door', 'top', 'pine', /dinner done/, /e.?commerce|food|cater|order|checkout|cart/],
    ['morning', 'robots', 'frame', 'tomato', /good.morning/, /schedul|trigger|daily|timer|morning/],
    ['busphone', 'robots', 'map', 'sea', /routeme.*(add people|automatically)/, /route|invite|join|google voice|transit/],
    ['reader', 'robots', 'comic', 'moss', /bot.reads.websites/, /read|scrap|article|summar/],
    ['telescope', 'night', 'top', 'night', /build-conversational-ai/, /search|web|crawl|research|live data/],
    ['darkroom', 'robots', 'frame', 'plum', /building the sk image/, /photo|image|gallery|picture/],
    ['belljar', 'vanilla', 'frame', 'moss', /pdf editor/, /pdf|client.side|offline|document|file/],
    ['album', 'robots', 'full', 'lilac', /sk image bot: email/, /album|attachment|share|gmail/],
    ['planes', 'flip', 'full', 'dusk', /sk dm bot/, /\bdm|message|chat client|conversation/],
    ['signpainter', 'bold', 'frame', 'sea', /bbcode formatting/, /format|font|type|text style/],
    ['rotary', 'robots', 'top', 'mustard', /callback url/, /callback|webhook|request|http|phone call/],
    ['umbrella', 'flip', 'full', 'slate', /family link/, /family|account|parent|protect|google account/],
    ['workshop', 'step', 'full', 'moss', /introduction to visual studio/, /editor|vscode|vs code|tools|setup|install/],
    ['camera', 'robots', 'full', 'mustard', /images emailed/, /camera|images|print|scan/],
    ['switchboard', 'flip', 'frame', 'tomato', /building routeme/, /voice|phone system|call|operator|telnyx|sip/],
    ['planet', 'step', 'full', 'night', /github repository/, /github|first|begin|hello|launch/],
    ['balloon', 'cloud', 'full', 'sky', /website for free with cloudflare/, /cloudflare|hosting|free|lift/],
    ['nameplate', 'cloud', 'map', 'slate', /custom domain/, /domain|dns|name|brand|address/],
    ['mirrorlake', 'step', 'pocket', 'rose', /live server/, /preview|refresh|reload|localhost|test/],
    ['boat', 'cloud', 'frame', 'sky', /free with github pages/, /deploy|ship|release|go live/],
    ['parallax', 'vanilla', 'full', 'lilac', /scrolling animation/, /scroll|animation|motion|parallax|css/],
    ['branches', 'step', 'full', 'moss', /git and github|using git/, /\bgit\b|branch|version|merge|open.source/],
    ['bulb', 'night', 'comic', 'tomato', /adding ai to/, /idea|gemini|model|prompt|gpt/],
    ['shul', 'sundown', 'full', 'dusk', /khal yereim/, /shul|synagogue|zmanim|halach|jewish|torah/],
    ['phonelamp', 'flip', 'top', 'night', /copilot ai/, /sms|flip phone|kosher|text/],
    ['sprue', 'robots', 'map', 'slate', /first groupme bot/, /step.by.step|kit|build your|assemble|parts/],
    ['tincans', 'robots', 'pocket', 'tomato', /bots communicate/, /communicat|protocol|api|connect|socket/],
    ['coffeefilter', 'robots', 'comic', 'lilac', /the sk filter/, /filter|moderat|block|clean/],
    ['sandwich', 'bold', 'top', 'sky', /using html/, /html|tag|markup|element/],
    ['broadcast', 'square', 'paper', 'plum', /sk news/, /news|feed|radio|broadcast|announce/],
    ['corner', 'corner', 'full', 'dusk', /karr street newsstand/, /shalom|cleveland|personal|life/],
];
const LAYOUTS = ['full', 'frame', 'top', 'pocket', 'comic', 'map'];

// Gives every post its cover, oldest first, so a new post never changes an old one.
export function dressRack(posts) {
    const used = {}, issue = {}, near = p => `${p.slug} ${p.title}`.toLowerCase(), meant = {};
    const order = [...posts].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.slug.localeCompare(b.slug));
    for (const q of RULES) { const p = order.find(p => !meant[p.slug] && q[4].test(near(p))); if (p) { meant[p.slug] = q; used[q[0]] = .5; } }
    order.forEach((p, n) => {
        const wide = `${near(p)} ${p.tags.join(' ')} ${p.excerpt || ''}`.toLowerCase(), exact = meant[p.slug];
        let rule = exact, title = rule?.[1];
        if (!rule) {
            title = Object.keys(TITLES).find(t => TITLES[t].is.test(near(p) + ' ' + p.tags.join(' ')));
            const fits = RULES.filter(q => q[5].test(wide)), pool = fits.length ? fits : RULES.filter(q => q[1] === title);
            rule = [...(pool.length ? pool : RULES)].sort((a, b) => (used[a[0]] || 0) - (used[b[0]] || 0))[0];
        }
        const again = !exact && used[rule[0]]; used[rule[0]] = n + 1; issue[title] = (issue[title] || 0) + 1;
        p.cover = { scene: rule[0], title, layout: again ? LAYOUTS[n % 6] : rule[2], inks: again ? names[(names.indexOf(rule[3]) + 1 + n % 10) % 12] : rule[3], no: issue[title], car: /car\(/.test(SCENES[rule[0]].toString()) };
    });
    return posts;
}

const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const on = (bg, c) => ratio(bg, c.w) >= ratio(bg, c.k) ? c.w : c.k;

// The first ground, counting from i, that its words can be read on.
export const ground = (list, i, c) => list.map((_, k) => list[(i + k) % list.length]).find(g => ratio(g, on(g, c)) >= 4.6) || c.k;

// Cover words. The part after a colon, a dash or in brackets becomes the smaller line.
export function words(p) {
    let [head, ...rest] = p.name.replace(/\s+/g, ' ').split(/: | — |\s(?=\()/); let deck = rest.join(' · ').replace(/[()]/g, '');
    if (rest.length && /^(security audit|step-by-step|beginners guide)/i.test(head)) { deck = head + (rest[1] ? ' · ' + rest.slice(1).join(' · ') : ''); head = rest[0]; }
    return { head, deck: deck.length > 92 ? '' : deck };
}
const DULL = /^(step|part|phase|option|path|\d)|prereq|what you|need|setup|setting|set up|how to|stack|wrap|conclusion|troubleshoot|code|architecture|try it|get started|features|outcomes|notes|header|list|image omitted|introduc|deploy|severity/i;
export const lines = p => (p.heads || []).filter(h => !DULL.test(h) && h.length > 9 && h.length < 44 && !p.name.includes(h)).slice(0, 3);

let uid = 0;
const CROP = { full: '0 46 300 400', comic: '0 40 300 330', frame: '10 78 280 262', top: '0 70 300 330', pocket: '26 72 250 300', map: '14 74 272 300', paper: '0 76 300 250' };
const LOW = { ballpark: 14, stetho: 12, parallax: 6, flipcinema: 6, thermostat: 24, robotcloud: 34, record: 30 };
export const art = (p, box, cls = 'art') => { const c = INKS[p.cover.inks]; return /^(https:\/\/|\/img\/)/.test(p.image_url || '') ? `<img class="${cls}" src="${esc(p.image_url)}" alt="" loading="lazy">` : `<svg class="${cls}" viewBox="${box || (p.cover.layout === 'full' && LOW[p.cover.scene] ? `0 ${LOW[p.cover.scene]} 300 400` : CROP[p.cover.layout])}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${SCENES[p.cover.scene](c, 'c' + ++uid)}</svg>`; };
export const month = iso => new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// Which ground the words sit on, per layout.
function grounds(p) {
    const c = INKS[p.cover.inks], dark = ratio(c.s1, '#ffffff') > 3;
    switch (p.cover.layout) {
        case 'frame': { const g = dark ? c.w : ground([c.b, c.d, c.a], p.cover.no, c); return { g, t: on(g, c), h: on(g, c) }; }
        case 'top': { const g = ground([c.a, c.w, c.b], p.cover.no, c); return { g, t: on(g, c), h: on(g, c) }; }
        case 'pocket': { const g = dark ? c.a : c.d; return { g, t: on(g, c), h: on(g, c) }; }
        case 'map': return { g: c.d, t: c.w, h: c.w };
        case 'comic': return { g: c.a, t: on(c.a, c), h: c.w };
        case 'paper': return { g: '#f4f1ea', t: '#17171c', h: '#17171c' };
        default: return { g: c.k, t: dark ? c.w : c.k, h: c.w };
    }
}
export function cover(p, big = false) {
    const c = INKS[p.cover.inks], t = TITLES[p.cover.title], w = words(p), g = grounds(p), size = w.head.length < 19 ? 1 : w.head.length < 32 ? 2 : w.head.length < 50 ? 3 : 4, cl = lines(p);
    return `<span class="cv f-${p.cover.layout} t-${p.cover.title} z${size}${big ? ' big' : ''}" style="--g:${g.g};--t:${g.t};--h:${g.h};--k:${c.k};--w:${c.w};--a:${c.a};--b:${c.b};--oa:${on(c.a, c)}">${art(p)}<span class="mh">${esc(t.name)}</span><span class="tg">${esc(t.tag)}</span><span class="no">No. ${p.cover.no}<span>${month(p.created_at)}</span></span><span class="wd"><strong>${esc(w.head)}</strong>${w.deck ? `<span class="dk">${esc(w.deck)}</span>` : ''}${cl.length ? `<span class="ln">${cl.map(x => `<span>${esc(x)}</span>`).join('')}</span>` : ''}</span><span class="gl"></span></span>`;
}
// The barcode on the back is the post's own address, one bar per letter.
export const barcode = s => { let x = 0, d = ''; for (const ch of s) { const v = ch.charCodeAt(0), a = 1 + v % 3, b = 1 + (v >> 2) % 3; d += `M${x} 0h${a}v40h${-a}z`; x += a + b; } return `<svg class="bar" viewBox="0 0 ${x} 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`; };
