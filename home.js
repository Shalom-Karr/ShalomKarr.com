// Home page behaviour shared by every style. styles/NAME.css sets the look; street.js, studio.js and bold.js there add moving first screens.
import { allProjects, projectList, postHTML } from '/cards.mjs';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STYLE = document.documentElement.dataset.style || 'studio', rides = ['street', 'studio', 'bold'].includes(STYLE); // these turn scrolling into a trip past the projects
const live = location.hostname === 'shalomkarr.com' || location.hostname.endsWith('.pages.dev');
const idle = window.requestIdleCallback || (f => setTimeout(f, 200));

const SUPABASE = 'https://qvoxpfigbukidlmshiei.supabase.co/rest/v1/';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2b3hwZmlnYnVraWRsbXNoaWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyOTM2OTEsImV4cCI6MjA2NTg2OTY5MX0.CEbyeIw6QiMxbLBhU7x7Re7SL_unWJMyaJQPS9y-k60';
const EMAILJS = { key: '6XAGlx_tFQG41xPB3', service: 'service_wcrrkbp', template: 'template_qgcjka4' };

// --- The trip along the projects -----------------------------------------------
const street = $('.street'), stage = $('.stage'), stops = $$('.stop'), dots = $$('.map a');
let scene, at = -1;

const place = () => {
    const r = street.getBoundingClientRect(), run = r.height - stage.offsetHeight;
    return Math.min(1, Math.max(0, -r.top / run)) * (stops.length - 1);
};
function drive() {
    const f = place(), i = Math.round(f);
    scene?.drive?.(f);
    if (i === at) return;
    at = i; stage.classList.toggle('at-0', i === 0);
    stops.forEach((s, k) => s.classList.toggle('on', k === i));
    dots.forEach((d, k) => k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
}
function goTo(i) {
    i = Math.min(stops.length - 1, Math.max(0, i));
    if (!rides) { (i ? stops[i] : document.body).scrollIntoView(); return; }
    const run = street.offsetHeight - stage.offsetHeight;
    scrollTo({ top: street.offsetTop + run * i / (stops.length - 1), behavior: still ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) { e.preventDefault(); goTo(Number(a.dataset.go)); }
});
const toast = t => { $('#toast')?.remove(); const d = document.createElement('div'); d.id = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3600); };

let audio;
function honk() {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    for (const [s, d] of [[0, 0.12], [0.18, 0.26]]) for (const f of [415, 523]) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(0.05, t + s + 0.015); g.gain.setValueAtTime(0.05, t + s + d); g.gain.linearRampToValueAtTime(0, t + s + d + 0.04);
        o.connect(g).connect(audio.destination); o.start(t + s); o.stop(t + s + d + 0.05);
    }
}
if (STYLE !== 'street') { $('.foot-end h2').textContent = 'Thanks for looking around.'; $('.fe-do [data-go]').lastChild.data = 'Back to the top'; }
if (STYLE === 'street' || !rides) $('.first [data-go]').textContent = 'Take the drive';
if (!rides) for (const a of $$('.first [data-go]')) { a.href = '?style=street'; a.removeAttribute('data-go'); }
if (rides) {
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; drive(); }); } }, { passive: true });
    addEventListener('resize', drive);
    const fromHash = () => { const i = stops.findIndex(s => location.hash === '#stop-' + s.dataset.stop); if (i > 0) goTo(i); };
    addEventListener('hashchange', fromHash);
    drive(); fromHash();
    addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]') || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.documentElement.classList.contains('racing') || street.getBoundingClientRect().bottom < innerHeight * 0.6) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.floor(place() + 0.02) + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.ceil(place() - 0.02) - 1); }
        if (e.key === 'Enter' && at > 0 && scene?.enter && document.activeElement === document.body) scene.enter(at);
    });
}
if (!['shul', 'paper'].includes(STYLE)) { // those two are style sheets only
    import(`/styles/${STYLE}.js`).then(async m => { scene = await m.start({ stage, stops, place, goTo, toast, honk }); if (rides) drive(); stage.classList.add('ready'); })
        .catch(err => { console.warn('This style runs without its script:', err); });
}

// --- Style picker and other dialogs ---------------------------------------------
$$('[data-style-pick]').forEach(a => { if (a.dataset.stylePick === STYLE) a.setAttribute('aria-current', 'true'); });
document.addEventListener('click', e => {
    if (e.target.closest('[data-open-styles]')) $('#styles').showModal();
    if (e.target.closest('[data-close]') || e.target.matches('dialog')) e.target.closest('dialog').close();
});

// --- End of the road ------------------------------------------------------------
new IntersectionObserver(e => e[0].target.classList.toggle('in', e[0].isIntersecting), { threshold: 0.15 }).observe($('.end-road'));
$('#year').textContent = new Date().getFullYear();

// --- Lists: baked at build time, refreshed here so an edit in the admin shows at once ---
async function rows(query) {
    const r = await fetch(SUPABASE + query, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    if (!r.ok) throw new Error(r.status);
    return r.json();
}
const plain = e => e.textContent.replace(/\s+/g, ' ').trim(); // line endings differ between the baked page and the database
async function refresh(list, build, ...queries) {
    for (const q of queries) {
        try {
            const data = await rows(q);
            if (data.length) { const next = build(data), t = document.createElement('ul'); t.innerHTML = next; if (plain(t) !== plain(list)) list.innerHTML = next; }
            return;
        } catch { /* the baked list is already on screen */ }
    }
}
async function stars() {
    const spans = $$('[data-repo]'), show = d => spans.forEach(s => { const n = d[s.dataset.repo]; if (typeof n === 'number') s.textContent = `${n} ${n === 1 ? 'star' : 'stars'}`; });
    let saved; try { saved = JSON.parse(localStorage.getItem('gh_stars_v1')); } catch { /* storage blocked */ }
    if (saved?.data) show(saved.data);
    if (saved && Date.now() - saved.ts < 8 * 3600e3) return;
    const get = async u => { const r = await fetch('https://api.github.com/' + u); return r.ok ? r.json() : []; };
    try {
        const lists = await Promise.all([get('users/Shalom-Karr/repos?per_page=100'), get('users/Shalom-Karr/repos?per_page=100&page=2'), get('repos/JTech-Forums/JtechTools')]);
        const data = Object.fromEntries(lists.flat().filter(r => r.full_name).map(r => [r.full_name, r.stargazers_count]));
        if (!Object.keys(data).length) return;
        show(data); localStorage.setItem('gh_stars_v1', JSON.stringify({ ts: Date.now(), data: Object.fromEntries(spans.map(s => [s.dataset.repo, data[s.dataset.repo]])) }));
    } catch { /* the baked counts stay */ }
}

// --- Contact form ---------------------------------------------------------------
let mailer;
const loadMailer = () => mailer ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js'; s.crossOrigin = 'anonymous';
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.key }); ok(window.emailjs); };
    s.onerror = () => { mailer = null; no(new Error('EmailJS did not load')); };
    document.head.append(s);
});
const form = $('#contact-form');
form.addEventListener('focusin', () => loadMailer().catch(() => {}), { once: true });
form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = $('#contact-submit'), say = $('#contact-status');
    b.disabled = true; b.textContent = 'Sending'; say.textContent = '';
    try { await (await loadMailer()).sendForm(EMAILJS.service, EMAILJS.template, form); say.textContent = 'Message sent. I’ll get back to you soon.'; form.reset(); }
    catch (err) { console.error('Contact form:', err); say.textContent = 'The message didn’t send. Please email shalomkarr@gmail.com.'; }
    b.disabled = false; b.textContent = 'Send message';
});

// --- Quick menu -------------------------------------------------------------------
const menu = $('#menu'), box = $('input', menu), list = $('ul', menu);
const go = h => () => { location.href = h; };
const items = [
    ...stops.map((s, i) => [i ? `Go to ${$('h2', s).textContent}` : 'Back to the start', () => goTo(i)]),
    ['About me', go('#about')], ['Every project', go('#projects')], ['What I work with', go('#skills')], ['Open source', go('#opensource')], ['Contact', go('#contact')], ['Blog', go('/blog/')],
    ['Change the style', () => $('#styles').showModal()], ['Honk', honk],
    ...(STYLE === 'street' ? [['Race', () => $('#race').click()], ['Street pass', () => $('#open-pass').click()], ['Switch day and night', () => $('#light').click()]] : []),
    ['Copy my email address', async () => { try { await navigator.clipboard.writeText('shalomkarr@gmail.com'); toast('Email address copied'); } catch { toast('shalomkarr@gmail.com'); } }],
    ['Call me', go('tel:+12164516698')], ['GitHub', () => open('https://github.com/Shalom-Karr', '_blank', 'noopener')],
];
let shown = items, pick = 0;
function paint() {
    const q = box.value.trim().toLowerCase(); shown = items.filter(([t]) => t.toLowerCase().includes(q)); pick = Math.min(pick, Math.max(0, shown.length - 1));
    list.replaceChildren(...shown.map(([t], i) => { const li = document.createElement('li'); li.id = 'm' + i; li.role = 'option'; li.textContent = t; li.setAttribute('aria-selected', i === pick); li.onclick = () => run(i); return li; }));
    if (!shown.length) list.textContent = 'Nothing by that name.';
    box.setAttribute('aria-activedescendant', 'm' + pick); list.children[pick]?.scrollIntoView({ block: 'nearest' });
}
const run = i => { const it = shown[i]; menu.close(); it?.[1](); };
const openMenu = () => { if (menu.open) return; box.value = ''; pick = 0; menu.showModal(); paint(); };
$('#open-menu').addEventListener('click', openMenu);
box.addEventListener('input', () => { pick = 0; paint(); });
menu.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d && shown.length) { e.preventDefault(); pick = (pick + d + shown.length) % shown.length; paint(); }
    if (e.key === 'Enter') { e.preventDefault(); run(pick); }
});
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menu.open ? menu.close() : openMenu(); } });

window.hire = () => { $('#contact').scrollIntoView(); return "Let's build something."; };
console.log('%cShalom Karr', 'color:#00664f;font:900 28px sans-serif', '\nTry window.hire(), press Ctrl+K, or honk the car.');

// --- After the page is ready ---------------------------------------------------
addEventListener('load', () => idle(() => {
    if (!navigator.connection?.saveData) $$('#projects-grid img').forEach(i => { i.loading = 'eager'; }); // ready before anyone scrolls there
    const p = 'profile_websites?select=title,url,description,technologies&order=';
    const pics = Object.fromEntries($$('#projects-grid a').filter(a => $('img', a)).map(a => [a.getAttribute('href'), $('img', a).getAttribute('src')]));
    refresh($('#projects-grid'), list => projectList(allProjects(list), pics), p + 'sort_order.asc.nullslast,created_at.desc', p + 'created_at.desc');
    refresh($('#blog-posts'), d => d.map(postHTML).join('\n'), 'posts?select=slug,title,excerpt,tags,created_at&is_published=eq.true&order=created_at.desc&limit=3');
    stars();
    if (!live) return; // previews must not count as visits
    import('/analytics.js').then(m => m.initAnalytics()).catch(() => {});
    import('/tracker.js').then(m => m.initTracker?.()).catch(() => {});
    const add = src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = s.onerror = ok; document.head.append(s); });
    Promise.all(['analytics-browser-2.11.1', 'plugin-session-replay-browser-1.8.0'].map(n => add(`https://cdn.amplitude.com/libs/${n}-min.js.gz`))).then(() => {
        try { window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1 })); window.amplitude.init('1c885336c34e4a886e13e859363a199a', { autocapture: { elementInteractions: true } }); } catch { /* blocked by the browser */ }
    });
}));
