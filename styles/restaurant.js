// The restaurant style: a set table with lids to lift, projects as dishes, and an order ticket that becomes a message.
const $ = (s, el = document) => el.querySelector(s);
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Ids that are not on the page are skipped, and a project with no place here is seated by home().
const COURSES = [
    ['starters', 'Starters', 'Neighbourhood favourites, served first.', ['handy', 'led', 'spin']],
    ['mains', 'Mains', 'The big plates. Come hungry and stay a while.', ['aba', 'silver', 'shul', 'kollel', 'dinner']],
    ['sides', 'Sides', 'Good with everything, and good every day.', ['news', 'jtech']],
    ['kitchen', 'From the kitchen', 'Tools and Windows work. This is where it gets hot.', ['tools', 'video', 'filter']],
    ['desserts', 'Desserts', 'You always have room for one of these.', ['music', 'games']],
];
const home = s => /github\.com|windows/i.test(s.innerHTML) ? 'kitchen' : 'starters';
const SPECIALS = [
    ['handy', 'Sunday is for the shelf that never got hung.'],
    ['tools', 'Somebody is going to email you a PDF today. Be ready.'],
    ['music', 'Best served while you’re doing something else.'],
    ['news', 'Halfway through the week. Catch up on what you missed.'],
    ['dinner', 'Shabbos is coming and nobody has cooked yet.'],
    ['shul', 'Check the times before candle lighting. Then close the computer.'],
    ['', 'The kitchen is resting. Everything on the menu will keep.'],
];
const SAME = { jtechforumsmoderator: 'jtechforums' }; // one project, two names on the page
const key = n => { const k = n.toLowerCase().replace(/[^a-z0-9]/g, ''); return SAME[k] || k; };

const STEEL = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="r-steel"><stop offset="0" stop-color="#8f9aa6"/><stop offset=".3" stop-color="#fff"/><stop offset=".62" stop-color="#cfd6dc"/><stop offset="1" stop-color="#7d8894"/></linearGradient></defs></svg>';
const FORK = '<svg viewBox="0 0 42 320" aria-hidden="true"><path fill="url(#r-steel)" d="M3 6a3 3 0 0 1 6 0v58a2.500 2.500 0 0 0 4.200 0V6a3 3 0 0 1 6 0v58a2 2 0 0 0 3.600 0V6a3 3 0 0 1 6 0v58a2.500 2.500 0 0 0 4.200 0V6a3 3 0 0 1 6 0v74c0 20-12 26-13 38l5 184c0 9-4 15-10 15s-10-6-10-15l5-184C15 106 3 100 3 80z"/></svg>';
const KNIFE = '<svg viewBox="0 0 34 330" aria-hidden="true"><path fill="url(#r-steel)" d="M9 4c12 16 17 52 17 96 0 30-2 56-3 78h2l3 130c0 11-4 18-10 18s-10-7-10-18z"/><path d="M8 178h17" stroke="#7d8894" stroke-width="1.500"/></svg>';
const SPOON = '<svg viewBox="0 0 52 330" aria-hidden="true"><path fill="url(#r-steel)" d="M26 3c14 0 22 20 22 42 0 24-10 36-18 42l5 226c0 8-4 13-9 13s-9-5-9-13l5-226C14 81 4 69 4 45 4 23 12 3 26 3z"/><path fill="#fff" opacity=".55" d="M15 22c-5 10-6 28 0 40-2-14-1-28 0-40z"/></svg>';
const GLASS = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#eaf6ff" opacity=".55"/><circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/><circle cx="100" cy="100" r="80" fill="#bfe0ee" opacity=".8"/><g transform="rotate(-18 92 108)"><circle cx="92" cy="108" r="46" fill="#ffd13b"/><circle cx="92" cy="108" r="40" fill="#fff6cf"/><path fill="#ffe27a" d="M92 104 80 72a36 36 0 0 1 24 0zM96 105l16-31a36 36 0 0 1 16 19zM97 110l33-10a36 36 0 0 1-2 24zM95 114l28 18a36 36 0 0 1-20 12zM90 114l3 33a36 36 0 0 1-23-8zM87 111l-26 21a36 36 0 0 1-5-23zM87 106l-31-11a36 36 0 0 1 16-19z"/></g><rect x="112" y="46" width="42" height="42" rx="9" transform="rotate(24 133 67)" fill="#fff" opacity=".6"/><rect x="128" y="112" width="36" height="36" rx="8" transform="rotate(-14 146 130)" fill="#fff" opacity=".5"/><path d="M34 66a74 74 0 0 1 38-34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>';
const STRANDS = [[30, 9, 8], [46, 15, 11], [66, 20, 14], [88, 23, 16], [111, 23, 16], [133, 20, 14], [153, 15, 11], [169, 9, 8]];
const BREAD = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#fffefb"/><circle cx="100" cy="100" r="91" fill="none" stroke="#2746b8" stroke-width="3"/><circle cx="100" cy="100" r="76" fill="#efeff3"/><g transform="rotate(-24 100 100)"><ellipse cx="102" cy="110" rx="80" ry="36" fill="#6e1136" opacity=".18"/>${STRANDS.map(([x, l, w], i) => { const up = i % 2 ? 1 : -1; return `<g transform="rotate(${up * 38} ${x} ${100 + up * w * .5})"><ellipse cx="${x}" cy="${100 + up * w * .5}" rx="${l + 7}" ry="${w * 1.35}" fill="#cf7d22" stroke="#8f4a0c" stroke-width="2.5"/><path d="M${x - l * .6} ${96 + up * w * .5}h${l * 1.2}" stroke="#f3b95a" stroke-width="${w * .4}" stroke-linecap="round"/><path d="M${x - 5} ${93 + up * w * .5}h.1M${x + 5} ${99 + up * w * .5}h.1" stroke="#fff3d0" stroke-width="3.5" stroke-linecap="round"/></g>`; }).join('')}</g></svg>`;
const RIM = `<svg class="rim" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="#2746b8"><circle cx="200" cy="200" r="194" stroke-width="3"/><circle cx="200" cy="200" r="160" stroke-width="1.500"/></g><g fill="#2746b8">${Array.from({ length: 30 }, (_, i) => `<g transform="rotate(${i * 12} 200 200)"><path d="M200 38c-5-6-5-13 0-20 5 7 5 14 0 20zM198 37c-8 0-13-4-15-11 8 0 13 4 15 11zM202 37c8 0 13-4 15-11-8 0-13 4-15 11z"/></g>`).join('')}</g></svg>`;
// Painted in blue on the plate of a project that has no picture.
const PAINT = '<div class="shot painted"><svg viewBox="0 0 200 180" aria-hidden="true"><path d="M40 132h120M52 132a48 48 0 0 1 96 0M100 84v-8M34 144h132M72 118a30 30 0 0 1 18-20"/><circle cx="100" cy="70" r="6"/><path d="M66 56q-8-9 0-17t0-17M100 50q-8-9 0-17t0-17M134 56q-8-9 0-17t0-17"/></svg></div>';
const PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', MINUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
const LOOK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>', PEN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5"/></svg>';
const addButton = name => `<button type="button" class="add" data-dish="${esc(name)}"></button>`;

const lines = n => { const k = key(n).length; return [1 + k % 3, 1 + k % 2]; }; // napkins and high fives, decided by the length of the name
export function bill(order) {
    const sum = order.map(lines).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
    return { napkins: sum[0], fives: sum[1] };
}
export function letter(order) {
    const list = order.length < 3 ? order.join(' and ') : `${order.slice(0, -1).join(', ')} and ${order.at(-1)}`;
    return `Hi Shalom, I just sat down at your restaurant and ordered ${list}. I’d love to hear more about ${order.length === 1 ? 'it' : 'them'}.`;
}

let audio;
function ding() {
    audio ??= new AudioContext(); audio.resume();
    const t = audio.currentTime;
    for (const [f, v, d] of [[2093, .16, 1.6], [4310, .07, .9], [6270, .03, .5]]) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
    }
}

export function start({ stage, stops, toast }) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, street = $('.street'), first = stops[0], end = stops.at(-1);
    const stop = id => stops.find(s => s.dataset.stop === id), nameOf = s => $('h2', s).textContent;
    const today = new Date().getDay(), dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    // --- The set table ---
    const drive = first.querySelector('.go .btn'); // it points at the street style, which is the wrong door here
    drive.textContent = 'See the menu'; drive.href = '#menu-sheet';
    document.body.append(el(STEEL)); // here, because a gradient inside a hidden drawing paints nothing
    first.prepend(el(RIM));
    const table = el('<div class="table"></div>');
    stage.prepend(table); table.append($('ol', stage));
    const pictured = stops.filter(s => $('img', s)), favourites = ['aba', 'music', 'shul'].map(stop).filter(s => pictured.includes(s));
    const covered = [...new Set([...favourites, ...pictured])].slice(0, 3).map((s, i) => {
        const name = nameOf(s), src = $('img', s).getAttribute('src');
        const c = el(`<div class="cover c${i + 1}"><button type="button" class="cloche" aria-expanded="false"><span class="dish"><img src="${src}" alt="" width="700" height="438"${s.dataset.stop === 'aba' ? ' style="object-position:86% 0"' : ''}></span><span class="lid"></span><span class="tag">Lift the lid</span></button><div class="card" hidden><b>${esc(name)}</b>${addButton(name)}</div></div>`);
        return c;
    });
    const lift = (c, up) => {
        const b = $('.cloche', c); c.classList.toggle('open', up); c.classList.toggle('shut', !up);
        b.setAttribute('aria-expanded', up); $('.tag', c).textContent = up ? 'Put the lid back' : 'Lift the lid'; $('.card', c).hidden = !up;
    };
    table.append(el('<span class="napkin" aria-hidden="true"></span>'), el(`<span class="fork">${FORK}</span>`), el(`<span class="knife">${KNIFE}</span>`), el(`<span class="spoon">${SPOON}</span>`), ...covered,
        el(`<span class="glass">${GLASS}</span>`), el(`<span class="bread">${BREAD}</span>`),
        el('<button type="button" class="bell"><span class="brass"><i></i></span><span class="tag">Ring the bell</span></button>'));
    table.addEventListener('click', e => { const c = e.target.closest('.cloche')?.parentElement; if (c) lift(c, !c.classList.contains('open')); });
    if (still) lift(covered[0], true); else setTimeout(() => { if (!covered[0].matches('.open,.shut')) lift(covered[0], true); }, 900);

    const answers = ['Order up!', 'Coming, coming.', 'We heard you the first time.', 'The bell is lovely, isn’t it?', 'The cook has put in earplugs.', 'Fine. You can keep the bell.'];
    let rings = 0;
    $('.bell').addEventListener('click', e => {
        ding(); toast(answers[Math.min(rings++, answers.length - 1)]);
        if (!still) $('.brass', e.currentTarget).animate([{ transform: 'scale(1)' }, { transform: 'scale(.94) rotate(-4deg)' }, { transform: 'scale(1.03) rotate(3deg)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    });

    // --- The menu ---
    const service = el('<div class="service"><div class="sheet" id="menu-sheet"></div><aside class="pass" aria-label="Your order"></aside></div>'), sheet = $('.sheet', service), pass = $('.pass', service);
    const dishes = stops.slice(1, -1), chosen = stop(SPECIALS[today][0]);
    const special = today === 6 ? 'A long nap' : nameOf(chosen || dishes[today % dishes.length]), why = today === 6 || chosen ? SPECIALS[today][1] : 'The cook’s pick of the day.';
    sheet.append(el(`<div class="board"><p>${dayName}’s special</p><h2>${special}</h2><p>${why}</p>${today === 6 ? '' : addButton(special)}</div>`));
    const placed = COURSES.flatMap(c => c[3]);
    for (const [id, title, line, ids] of COURSES) {
        const served = [...ids.map(stop).filter(Boolean), ...dishes.filter(s => !placed.includes(s.dataset.stop) && home(s) === id)];
        if (!served.length) continue;
        const c = el(`<section class="course" id="${id}" aria-labelledby="${id}-h"><header><h2 id="${id}-h">${title}</h2><p>${line}</p></header><ol></ol></section>`);
        for (const s of served) {
            if (!$('.shot', s)) s.prepend(el(PAINT));
            const say = el('<div class="say"></div>'), act = el(`<div class="do">${addButton(nameOf(s))}</div>`), a = $('a.btn', s);
            say.append($('h2', s), $('p', s), act); if (a) act.append(a);
            s.append(say); $('ol', c).append(s);
        }
        sheet.append(c);
    }
    $('h2', end).textContent = 'This table is free';
    const free = el('<ol class="free"></ol>'); const chat = el('<div class="say"></div>'); chat.append(...end.children); end.append(chat); end.prepend(el(`<div class="setting" aria-hidden="true">${FORK}<i></i>${KNIFE}</div>`)); free.append(end);
    sheet.append(free, $('#projects'));
    street.after(service);
    $('#skills').before($('#about'));

    for (const [id, title] of [['projects', 'The full menu: every project'], ['skills', 'The pantry: what I work with'], ['opensource', 'Open source: free recipes'], ['blog', 'From the blog, while you wait'], ['contact', 'Tell the chef, or just say hi']]) $(`#${id} h2`).textContent = title;
    const face = $('#about img'), cook = el('<figure class="cook"><figcaption class="tag">The cook</figcaption></figure>'); face.before(cook); cook.prepend(face);

    // --- The order ---
    let order = [];
    try { order = JSON.parse(sessionStorage.getItem('sk_order')) || []; } catch { /* storage blocked */ }
    if (!Array.isArray(order) || order.some(n => typeof n !== 'string')) order = [];
    const has = n => order.some(o => key(o) === key(n));
    const ticket = el(`<div class="ticket"><div class="slot"><div class="paper"><h2>Your order</h2><p class="when">${dayName}, the good table by the window</p><ul></ul><div class="sum"></div></div></div><div class="printer"><p role="status" class="heard"></p><button type="button" class="tell">${PEN}Put my order in a message</button><small>This only fills in the message box. Nothing is sent until you press Send message.</small></div></div>`);
    pass.append(ticket);
    const dialog = el('<dialog id="order" aria-label="Your order"><button type="button" class="btn" data-close>Back to the menu</button></dialog>');
    const dock = el(`<button type="button" class="dock" hidden>${LOOK}<span></span></button>`);
    document.body.append(dialog, dock);
    const paper = $('.paper', ticket), list = $('ul', ticket);

    const label = b => {
        const on = has(b.dataset.dish), text = on ? 'Take off my order' : 'Add to my order';
        if (b.dataset.on === String(on)) return;
        b.dataset.on = on; b.innerHTML = `${on ? MINUS : PLUS}<span>${text}</span>`; b.setAttribute('aria-label', `${text}: ${b.dataset.dish}`);
    };
    const labels = () => document.querySelectorAll('[data-dish]').forEach(label);
    let passSeen = false, tableTaken = false;
    const showDock = () => { dock.hidden = !order.length || passSeen || tableTaken; };
    function paint() {
        const { napkins, fives } = bill(order);
        list.innerHTML = order.map((n, i) => `<li><span>${esc(n)}</span><button type="button" class="off" data-off="${i}" aria-label="Remove ${esc(n)}">Remove</button></li>`).join('');
        $('.sum', ticket).innerHTML = order.length
            ? `<dl><div><dt>Napkins you’ll need</dt><dd>${napkins}</dd></div><div><dt>Looking out the window</dt><dd>free</dd></div><div class="total"><dt>Total</dt><dd>${plural(fives, 'high five')}</dd></div></dl><p>This bill is a joke. Shalom does accept high fives.</p>`
            : '<p>Nothing yet. Press “Add to my order” on anything that looks good, and it prints here.</p>';
        $('.tell', ticket).disabled = !order.length;
        $('span', dock).textContent = `See my order, ${plural(order.length, 'dish', 'dishes')}`;
        try { sessionStorage.setItem('sk_order', JSON.stringify(order)); } catch { /* storage blocked */ }
        labels(); showDock();
    }
    // The printer sits at the bottom and pushes the paper up, so new lines come out of the slot.
    function print(change) {
        const before = paper.offsetHeight; change(); paint();
        const grew = paper.offsetHeight - before;
        list.parentElement.parentElement.scrollTop = 1e6;
        if (!still && grew > 0) paper.animate([{ transform: `translateY(${grew}px)` }, { transform: 'none' }], { duration: 620, easing: 'steps(9)' });
    }
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-dish]'), off = e.target.closest('[data-off]');
        if (b) {
            const n = b.dataset.dish, on = has(n);
            print(() => { order = on ? order.filter(o => key(o) !== key(n)) : [...order, n]; });
            $('.heard', ticket).textContent = on ? `${n} is off your order.` : `${n} is on your order.`;
            if (!on && !still && !dock.hidden) dock.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
        }
        if (off) {
            const i = Number(off.dataset.off), [n] = order.splice(i, 1); paint();
            $('.heard', ticket).textContent = `${n} is off your order.`;
            (list.children[Math.min(i, order.length - 1)]?.querySelector('button') || (dialog.open ? $('[data-close]', dialog) : ticket.closest('.sheet, .pass'))).focus();
        }
    });
    pass.tabIndex = -1;
    dock.addEventListener('click', () => { dialog.prepend(ticket); dialog.showModal(); });
    dialog.addEventListener('close', () => { pass.append(ticket); showDock(); });
    new IntersectionObserver(e => { passSeen = e.at(-1).isIntersecting; showDock(); }).observe(pass);
    new IntersectionObserver(e => { tableTaken = e.at(-1).isIntersecting; showDock(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('#contact'));

    const form = $('#contact-form'), note = el('<p class="order-note" role="status"></p>'); form.prepend(note);
    let written = '';
    $('.tell', ticket).addEventListener('click', () => {
        const box = form.elements.message, text = letter(order);
        if (written && box.value.includes(written)) box.value = box.value.replace(written, () => text);
        else box.value = box.value.trim() ? `${box.value.trimEnd()}\n\n${text}` : text;
        written = text;
        if (dialog.open) dialog.close();
        note.textContent = 'Your order is in the message box below. Add your name and email, then press Send message.';
        form.scrollIntoView();
        (form.elements.from_name.value ? box : form.elements.from_name).focus({ preventScroll: true });
    });
    form.addEventListener('reset', () => { note.textContent = ''; written = ''; });

    // --- Every project gets its own order button, also after the list is refreshed ---
    const grid = $('#projects-grid'), long = el('<button type="button" class="long">Show full descriptions</button>');
    grid.before(long); grid.classList.add('short');
    long.addEventListener('click', () => { const short = grid.classList.toggle('short'); long.textContent = short ? 'Show full descriptions' : 'Show short descriptions'; });
    const serve = () => { for (const li of grid.children) if (!$('.add', li) && $('h3', li)) li.insertAdjacentHTML('beforeend', addButton($('h3', li).textContent)); labels(); };
    new MutationObserver(serve).observe(grid, { childList: true });
    serve(); paint();
    document.documentElement.classList.add('served');
    return {};
}
