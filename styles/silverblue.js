// Silverblue style: the moving room, the doors, sections that slide in, the cards and the belt. Without this file the page still reads top to bottom.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const symbol = paths => `<svg class="sym" viewBox="0 0 24 24" aria-hidden="true">${paths.map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;

const NAV = {
    '#about': '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-3.600 3-6 7-6s7 2.400 7 6"/>',
    '#projects': '<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="M3 9h18"/>',
    '#opensource': '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
    '/blog/': '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>',
    '#contact': '<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="m4 7 8 6 8-6"/>',
};
const DOORS = [['sites', 'Websites', 'stop-aba'], ['music', 'Music', 'stop-music'], ['movies', 'Movies', 'stop-video'], ['games', 'Games', 'stop-games']];
const SCREENS = ['aba', 'shul', 'led', 'music', 'kollel'];
const HALVES = ['handy', 'news', 'kollel', 'led', 'jtech', 'filter'];
const STEPS = [['Say hi', 'Write, call or text, whichever you like.'], ['Tell me about it', 'An idea, a question or a weird computer problem.'], ['See where it goes', 'Sometimes it’s a quick answer. Sometimes it’s a whole website.']];
const CARDS = {
    'Websites and apps': ['Sites for shuls, clinics and local businesses, and apps that run right in your browser.', ['M3 5h18v14H3z', 'M3 9h18', 'M6 13h6M6 16h4', 'M15 13h3v3h-3z']],
    'AI integrations': ['Connecting AI to the tools people already use.', ['M8 8h8v8H8z', 'M10 8V4M14 8V4M10 20v-4M14 20v-4', 'M8 10H4M8 14H4M20 10h-4M20 14h-4', 'M11 12h2']],
    'AI operations': ['Keeping the AI running after the first exciting day.', ['M2 13h4l2.500-6 4 11 3-8 1.500 3h5']],
    'Workflow automation': ['Handing the boring parts to a computer.', ['M4 12a8 8 0 0 1 14-5.300', 'M18.500 2.500V7H14', 'M20 12a8 8 0 0 1-14 5.300', 'M5.500 21.500V17H10']],
    'Security testing': ['The kind of hacking where you’re invited in.', ['M12 3l8 3v5.500c0 4.500-3.300 8-8 9.500-4.700-1.500-8-5-8-9.500V6z', 'm8.500 12 2.500 2.500 4.500-5']],
    'Phone systems': ['Calls, texts, and phone numbers that move without getting lost.', ['M8 3 4.500 4.500C4 13 11 20 19.500 19.500L21 16l-4.500-2.500-2 2c-2.500-1-4.800-3.300-6-6l2-2z', 'M14 4c3 .4 5.600 3 6 6', 'M14 7.500c1.300.3 2.200 1.200 2.500 2.500']],
};

function firstScreen(first) {
    const go = $('.go', first), [drive, all] = go.children;
    go.prepend(all); all.classList.remove('line'); drive.classList.add('line'); drive.textContent = 'Try my 3D street';

    const say = document.createElement('div'); say.className = 'say'; say.append(...first.children);
    const room = make(`<div class="room" aria-hidden="true"><div class="reel"><div><img src="/img/silverblue/desk.svg" alt=""><div class="night"></div><div class="glow"></div><div class="shade"></div><div class="screen">${SCREENS.map((n, i) => `<img src="/img/work/${n}-700.webp" alt="" style="--i:${i}">`).join('')}</div></div><div><img src="/img/silverblue/sill.svg" alt=""></div></div><div class="dark"></div></div>`);
    const lamp = make(`<button type="button" class="lamp">${icon('<path d="M8 3h8l3 9H5zM12 12v8M8 20.500h8"/>')}<span>Turn on the lamp</span></button>`);
    lamp.addEventListener('click', () => { const on = first.classList.toggle('lit'); $('span', lamp).textContent = on ? 'Turn off the lamp' : 'Turn on the lamp'; });
    const pick = make(`<nav class="pick" aria-labelledby="pick-h"><h2 id="pick-h">What brings you here?</h2><div class="doors">${DOORS.map(([pic, name, to]) => `<a href="#${to}"><img src="/img/silverblue/${pic}.svg" alt="" width="480" height="640"><span>${name}</span></a>`).join('')}</div></nav>`);
    say.append(lamp); first.append(room, say, pick);
}

function sections(stops) {
    let side = 0;
    for (const s of stops.slice(1)) {
        if (HALVES.includes(s.dataset.stop)) s.classList.add('half');
        else if ($('.shot', s)) s.classList.toggle('r', side++ % 2 === 1);
    }
    $('#stop-dinner').prepend(make(symbol(['M3 17h18', 'M4.500 17a7.500 7.500 0 0 1 15 0', 'M12 9.500V7.500', 'M5 20h14'])));
    const end = stops.at(-1);
    $('h2', end).textContent = 'Starting is easy';
    $('p', end).after(make(`<ol class="steps">${STEPS.map(([t, d], i) => `<li style="--i:${i}"><b>${t}</b>${d}</li>`).join('')}</ol>`));
}

function skills() {
    const kit = $('#skills'), dl = $('dl', kit), names = s => s.textContent.trim();
    const mine = $('dd', dl), cards = $$('span', mine).filter(s => CARDS[names(s)]);
    if (cards.length === mine.children.length) {
        const ul = make(`<ul class="ways-in">${cards.map((s, i) => { const [text, paths] = CARDS[names(s)]; return `<li style="--i:${i}">${symbol(paths)}<b>${names(s)}</b><span>${text}</span></li>`; }).join('')}</ul>`);
        mine.parentElement.remove(); dl.before(ul);
    }
    const row = `<ul>${$$('dd span:not(.nologo)', dl).filter((_, i) => i % 2 === 0).map(s => `<li>${s.innerHTML}</li>`).join('')}</ul>`;
    dl.before(make(`<div class="belt" aria-hidden="true">${row}${row}</div>`));
    const facts = make('<div class="facts"><div><h3>The whole toolbox</h3><p>Open a row to see what’s in it.</p></div></div>');
    dl.before(facts); facts.append(dl);
    $$('dl>div', facts).forEach((d, i) => {
        const dt = $('dt', d), dd = $('dd', d), b = document.createElement('button');
        dd.id = 'kit-' + i; b.type = 'button'; b.setAttribute('aria-controls', dd.id); b.append(dt.textContent, document.createElement('i'));
        const show = on => { b.setAttribute('aria-expanded', on); dd.hidden = !on; };
        b.addEventListener('click', () => show(dd.hidden)); show(i === 0); dt.replaceChildren(b);
    });
}

// Long lists start short: the style sheet hides everything from item `from` on.
function shorten(all, from, more, less) {
    const b = make(`<button type="button" class="btn more">${more}</button>`);
    all.classList.add('short'); $('ul', all).after(b);
    b.addEventListener('click', () => {
        const short = all.classList.toggle('short'); b.textContent = short ? more : less;
        if (short) all.scrollIntoView({ behavior: 'instant' });
        else $(`li:nth-child(${from}) a`, all)?.focus({ preventScroll: true });
    });
}

function motion(stops) {
    const run = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)));
    run.observe(stops[0]); run.observe($('.belt'));
    if (still) return;
    const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.replace('wait', 'in') || e.target.classList.add('in'); once.unobserve(e.target); } }), { rootMargin: '0px 0px -22%' });
    for (const s of stops.slice(1)) { s.classList.add('sl'); once.observe(s); }
    const cards = $('.ways-in'); if (cards) { cards.classList.add('wait'); once.observe(cards); }

    // The pictures drift a little against the scroll, as on the site this look comes from.
    const near = new Set(), pics = $$('.stop .shot');
    let queued = false;
    const drift = () => { queued = false; for (const p of near) { const r = p.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); p.firstElementChild.style.transform = `translateY(${(-9.090 * k).toFixed(2)}%)`; } };
    const seen = new IntersectionObserver(es => { es.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target)); drift(); });
    pics.forEach(p => seen.observe(p));
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(drift); } }, { passive: true });
}

export function start({ stops }) {
    for (const [to, d] of Object.entries(NAV)) $(`.top nav a[href="${to}"]`)?.prepend(make(icon(d)));
    firstScreen(stops[0]); sections(stops); skills();
    shorten($('#projects'), 10, 'Show every project', 'Show fewer projects');
    shorten($('#opensource'), 8, 'Show more code', 'Show less code'); $('#opensource>a.btn').classList.add('line');
    motion(stops);
    document.documentElement.classList.add('has-room');
    const plate = $('.plate');
    new IntersectionObserver(([e]) => plate.classList.toggle('away', e.isIntersecting)).observe($('h1'));
    if (location.hash.startsWith('#stop-')) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}
