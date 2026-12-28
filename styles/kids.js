// Kids: a felt town. Beep the car drives to a house, children build a small page, match pictures, find donuts and earn stickers.
const IMG = '/img/kids/', KEY = 'sk_kids';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = (name, w, h, cls = '', alt = '') => `<img src="${IMG}${name}.webp" width="${w}" height="${h}" alt="${alt}" class="${cls}" draggable="false">`;
const icons = {
    speak: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', stop: 'M7 7h10v10H7z', home: 'M4 11.500 12 4.500l8 7M6.500 10v9h11v-9M10.500 19v-5h3v5',
    next: 'M5 12h14M13 6l6 6-6 6', back: 'M19 12H5M11 6l-6 6 6 6', out: 'M10 5H5v14h14v-5M14 4.500h5.500V10M19 5l-8 8', again: 'M5 12a7 7 0 1 0 2.200-5.100M5 4.500V9h4.500', open: 'M6 9.500l6 6 6-6', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l4.500 4.500M20.500 10 16 14.500', hand: 'M8 12V6.500a1.500 1.500 0 0 1 3 0V11V5a1.500 1.500 0 0 1 3 0v6V6.500a1.500 1.500 0 0 1 3 0V14c0 4-2 6-5 6-3.500 0-4.700-2-6.500-5.500-.8-1.600 1-2.500 2-1.300z',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
const readBtn = sel => `<button type="button" class="kb read" data-read="${sel}" hidden>${ic('speak')}<span>Read it to me</span></button>`;

// The words on the page, retold for children. Every fact comes from the project's own description.
const words = {
    aba: 'Some children have autism. This website helps their parents find a place that can help. It shows which places are near home.',
    silver: 'Sometimes it helps to talk about how you feel. This website says a quiet hello. Then people can plan a first call.',
    music: 'This one plays music! You can type a Hebrew song name with English letters. It still finds the song.',
    shul: 'This is a shul’s website. It shows the times to daven. It even counts down to the next minyan!',
    video: 'Do you have lots of little videos? This program joins them into one long movie. It can add music, too.',
    dinner: 'A caterer cooks food for lots of people. People order the food on a website. The workers can see every order.',
    handy: 'A handyman fixes things in your house. This is a handyman’s website. It says: small jobs, big difference!',
    news: 'What is new today? This website tells people the news. It can send the news in a text, too.',
    kollel: 'A kollel is a place to learn Torah. This website shows when people daven and which classes they can go to.',
    led: 'This shop has house numbers that light up. Now people can find your house in the dark!',
    games: 'You can play chess with the computer. You can play checkers and connect four, too. Try tic-tac-toe. You can’t beat it!',
    tools: 'This is a toolbox for computer files. It can change videos, sounds and pictures. Your files stay on your own computer.',
    jtech: 'People come here to talk about computers and phones. Shalom helps look after it. He builds new parts for it, too.',
    filter: 'Some of the internet is not for kids. This program helps keep that part closed. Shalom is still making it better.',
    lot: 'Nothing is built here yet. What would you put here? You can make a web page of your own!',
};
const prizes = [
    ['look', 'First look', 'Look inside a house.'], ['drive', 'Good driver', 'Look inside 5 houses.'], ['all', 'Whole town', 'Look inside all 14 houses.'],
    ['page', 'Page maker', 'Make a web page.'], ['match', 'Sharp eyes', 'Match all the pictures.'], ['donut', 'Donut finder', 'Find all 5 donuts.'],
];
const pages = {
    boat: { title: 'My boat', press: 'Sail away', done: 'Off it goes! Your button worked.', color: '#a9d8ef' }, cake: { title: 'My cake', press: 'Take a bite', done: 'Yum! Your button worked.', color: '#fbf5e6' },
    flower: { title: 'My flower', press: 'Make it grow', done: 'It grew! Your button worked.', color: '#b5e09b' }, fish: { title: 'My fish', press: 'Swim', done: 'Splash! Your button worked.', color: '#f9c6d0' },
};
const colors = [['#a9d8ef', 'Blue'], ['#b5e09b', 'Green'], ['#f9c6d0', 'Pink'], ['#f9d264', 'Yellow'], ['#fbf5e6', 'White']];

// --- What this browser remembers: houses seen, donuts, stickers ----------------------
const kept = { seen: [], donuts: [], got: [] };
try { const k = JSON.parse(localStorage.getItem(KEY)); for (const n in kept) if (Array.isArray(k?.[n])) kept[n] = k[n]; } catch { /* nothing saved, or storage is blocked */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* it still works until the page closes */ } };

// --- Sounds, only after a child turns them on ------------------------------------------
let sound = false, audio;
function pling(...notes) {
    if (!sound) return;
    audio ??= new AudioContext();
    notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.1;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.32);
    });
}

// --- Reading aloud with the browser's own voice ------------------------------------------
const voiceBox = window.speechSynthesis;
let reading;
function quiet() {
    if (!reading) return;
    const b = reading; reading = null; voiceBox.cancel();
    b.classList.remove('on'); b.innerHTML = `${ic('speak')}<span>Read it to me</span>`;
}
function read(b) {
    if (reading === b) return quiet();
    quiet();
    const say = new SpeechSynthesisUtterance($$(b.dataset.read).map(e => e.innerText.trim()).join('. ')), v = voiceBox.getVoices().filter(x => x.lang.startsWith('en'));
    say.lang = 'en-US'; say.rate = 0.88; say.voice = v.find(x => x.localService && /US/i.test(x.lang)) || v[0] || null;
    say.onend = say.onerror = () => { if (reading === b) quiet(); };
    reading = b; b.classList.add('on'); b.innerHTML = `${ic('stop')}<span>Stop reading</span>`;
    voiceBox.cancel(); voiceBox.speak(say);
}
function voicesReady() { if (voiceBox?.getVoices().length) { document.documentElement.classList.add('can-read'); $$('.read').forEach(b => { b.hidden = false; }); } }

export function start({ stage, stops, toast, honk }) {
    const root = document.documentElement, main = $('main'), first = stops[0], houses = stops.slice(1), projects = houses.length - 1;
    const say = t => toast(t), listen = (type, fn, cap) => document.addEventListener(type, fn, cap);

    // --- Top bar: sound, style and the way out ---
    const nav = $('.top nav'), styleBtn = $('[data-open-styles]', nav), links = $$('a', nav);
    styleBtn.lastChild.data = 'Change style';
    const soundBtn = make(`<button type="button" class="sound" aria-pressed="false">${ic('mute')}<span>Sound is off</span></button>`);
    nav.prepend(soundBtn); nav.append(make(`<a href="?style=studio" class="normal">${ic('home')}Normal site</a>`));
    soundBtn.addEventListener('click', () => {
        sound = !sound; soundBtn.setAttribute('aria-pressed', sound); soundBtn.innerHTML = `${ic(sound ? 'speak' : 'mute')}<span>Sound is ${sound ? 'on' : 'off'}</span>`; pling(523, 784);
    });

    // --- First picture ---
    const intro = $('p', first), goes = $$('.go .btn', first);
    $('h1', first).innerHTML = art('shalom', 976, 350, 'n1', 'Shalom') + ' ' + art('karr', 621, 350, 'n2', 'Karr');
    $('.go', first).remove();
    first.prepend(make(`<div class="sky" aria-hidden="true">${art('sun', 300, 300, 'sun')}${art('cloud', 420, 220, 'c1')}${art('cloud', 420, 220, 'c2')}<div class="land"></div><div class="lane"></div></div>`));
    first.append(
        make(`<div class="hello bubble"><p id="k-hello"><b>Hello, I’m Beep.</b> Shalom makes websites. Tap a house to look inside. Five donuts are hiding here, too!</p>${readBtn('#k-hello')}</div>`),
        make(`<button type="button" class="beep" aria-label="Beep, the yellow car. Tap to say hello">${art('beep', 610, 400, 'body')}${art('wheel', 130, 130, 'w1')}${art('wheel', 130, 130, 'w2')}</button>`),
        make(`<nav class="signs" aria-label="Things to do"><a href="#town">${art('s-look', 260, 260)}Look in houses</a><a href="#make">${art('s-page', 260, 260)}Make a page</a><a href="#match">${art('s-match', 260, 260)}Match pictures</a><a href="#stickers">${art('s-all', 260, 260)}My stickers</a></nav>`));
    const greet = ['Beep beep!', 'Hello, friend!', 'Tap a house. I will drive there!', 'Did you find a donut yet?'];
    let hi = 0;
    $('.beep', first).addEventListener('click', e => { say(greet[hi++ % greet.length]); if (sound) honk(); hop(e.currentTarget); });

    // --- The town: every project is a house, with its real picture in the window ---
    const ol = $('ol', stage), svgNS = 'http://www.w3.org/2000/svg';
    first.after(make(`<li class="town-h" id="town"><h2>Look in the houses</h2><p>Shalom made all of these. Tap one!</p><span class="tree">${art('tree', 240, 330)}</span></li>`));
    const seenMark = s => { s.classList.add('seen'); $('h2 button', s)?.setAttribute('aria-label', `${$('h2', s).textContent.trim()}. You looked inside`); };
    houses.forEach(s => {
        const h = $('h2', s); h.innerHTML = `<button type="button">${h.innerHTML}</button>`;
        const pic = $('img', s); if (pic) { pic.loading = 'eager'; pic.decoding = 'sync'; pic.sizes = '(max-width: 700px) 45vw, 300px'; }
        if (kept.seen.includes(s.dataset.stop)) seenMark(s);
    });
    const road = document.createElementNS(svgNS, 'svg'); road.setAttribute('class', 'road'); road.setAttribute('aria-hidden', 'true');
    road.innerHTML = `<defs><pattern id="k-road" width="384" height="384" patternUnits="userSpaceOnUse"><image href="${IMG}road.webp" width="384" height="384"/></pattern></defs><path class="r-low"/><path class="r-top"/><path class="r-line"/>`;
    const small = make(`<span class="driver" aria-hidden="true">${art('beep', 610, 400, 'body')}${art('wheel', 130, 130, 'w1')}${art('wheel', 130, 130, 'w2')}</span>`);
    const wrap = make('<li class="roads" role="presentation"></li>'); wrap.append(road, small); ol.append(wrap);
    let track = [], stopAt = new Map(), pos = 0, trip = 0;
    function lay() {
        const box = ol.getBoundingClientRect(), W = ol.clientWidth, rows = [];
        for (const s of houses) { const r = s.getBoundingClientRect(), y = r.bottom - box.top - 62, row = rows.at(-1); const c = { s, x: r.left - box.left + r.width / 2, l: r.left - box.left, r: r.right - box.left }; if (row && Math.abs(row.y - y) < 40) row.c.push(c); else rows.push({ y, c: [c] }); }
        const L = Math.min(...rows.flatMap(r => r.c.map(c => c.l))), R = Math.max(...rows.flatMap(r => r.c.map(c => c.r))), room = L > 96;
        const xl = room ? L - 52 : -120, xr = room ? R + 52 : W + 120, q = 46;
        let d = `M-120 ${rows[0].y}`;
        rows.forEach((r, i) => {
            const right = i % 2 === 0, end = i === rows.length - 1, x = right ? xr : xl, k = right ? -1 : 1;
            if (end) d += `H${right ? W + 120 : -120}`;
            else d += `H${x + k * q}Q${x} ${r.y} ${x} ${r.y + q}V${rows[i + 1].y - q}Q${x} ${rows[i + 1].y} ${x + k * q} ${rows[i + 1].y}`;
        });
        road.setAttribute('width', W); road.setAttribute('height', ol.clientHeight); $$('path', road).forEach(p => p.setAttribute('d', d));
        const line = $('.r-top', road), len = line.getTotalLength(); track = [];
        for (let a = 0; a <= len; a += 10) { const p = line.getPointAtLength(a); track.push([p.x, p.y]); }
        stopAt = new Map(rows.flatMap(r => r.c.map(c => { let best = 0, far = 1e9; track.forEach((p, i) => { const g = Math.abs(p[0] - c.x) + Math.abs(p[1] - r.y) * 3; if (g < far) { far = g; best = i; } }); return [c.s, best]; })));
        cancelAnimationFrame(trip); park(stopAt.get(here));
    }
    let here = houses[0], way = 1;
    function park(i) {
        pos = i; const a = Math.floor(i), p = track[Math.min(a, track.length - 1)]; if (!p) return;
        small.style.transform = `translate(${p[0]}px,${p[1]}px) scaleX(${way})`; small.style.setProperty('--turn', `${i * 26 * way}deg`);
    }
    function drive(s, then) {
        cancelAnimationFrame(trip); here = s;
        const from = pos, to = stopAt.get(s) ?? from, time = Math.min(1000, 260 + Math.abs(to - from) * 7);
        if (still.matches || Math.abs(to - from) < 2) { park(to); then?.(); return; }
        const t0 = performance.now();
        const step = t => {
            const k = Math.min(1, (t - t0) / time), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, i = from + (to - from) * e, a = track[Math.floor(i)], b = track[Math.min(track.length - 1, Math.max(0, Math.floor(i) + Math.sign(to - from)))];
            if (a && b && Math.abs(b[0] - a[0]) > 2) way = Math.sign(b[0] - a[0]);
            park(i);
            if (k < 1) trip = requestAnimationFrame(step); else { way = 1; park(to); then?.(); }
        };
        trip = requestAnimationFrame(step);
    }
    new ResizeObserver(lay).observe(ol);

    // --- Inside a house ---
    const story = make(`<dialog id="story" class="kd" aria-labelledby="story-h"><div class="pic"></div><div class="tell"><h2 id="story-h"></h2><p id="story-p"></p><div class="kbs">${readBtn('#story-h, #story-p')}<a class="kb red visit"></a><button type="button" class="kb next">${ic('next')}Next house</button><button type="button" class="kb line" data-close>${ic('back')}Back to town</button></div></div></dialog>`);
    document.body.append(story);
    let inside = 0;
    function show(i) {
        quiet(); inside = i;
        const s = houses[i], id = s.dataset.stop, pic = $('.shot img', s), a = $('a.btn', s), v = $('.visit', story), name = s.kName ??= $('h2', s).textContent.trim();
        $('#story-h').textContent = name; $('#story-p').textContent = words[id] || $('p', s).textContent;
        $('.pic', story).innerHTML = pic ? `<img src="${pic.getAttribute('src').replace('-700', '')}" width="1400" height="875" alt="The first page of ${name.replace(/"/g, '')}">` : art('h-' + id, 560, 660, 'house', '');
        v.hidden = !a; if (a) { v.href = id === 'lot' ? '#make' : a.href; if (id === 'lot') v.removeAttribute('target'); else v.target = '_blank'; v.rel = 'noopener'; v.innerHTML = id === 'lot' ? `${ic('next')}Make a web page` : `${ic('out')}Go to this website`; }
        if (!story.open) story.showModal();
        story.scrollTop = 0;
        if (!kept.seen.includes(id)) { kept.seen.push(id); keep(); }
        seenMark(s); prizeCheck();
    }
    ol.addEventListener('click', e => {
        const s = e.target.closest('.stop'), i = houses.indexOf(s);
        if (i < 0 || !e.target.closest('h2 button')) return;
        pling(392, 523); hop(s);
        if (here === s && Math.abs(pos - stopAt.get(s)) > 2) { cancelAnimationFrame(trip); park(stopAt.get(s)); show(i); return; } // a second tap does not wait for Beep
        drive(s, () => { if (sound) honk(); show(i); });
    });
    $('.next', story).addEventListener('click', () => { const i = (inside + 1) % houses.length; drive(houses[i]); pling(523); show(i); $('#story-h').scrollIntoView({ block: 'nearest' }); });
    $('.visit', story).addEventListener('click', e => { if (houses[inside].dataset.stop === 'lot') { e.preventDefault(); story.close(); $('#make').scrollIntoView(); } });
    story.addEventListener('close', quiet);
    const hop = el => { if (!still.matches) el.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], { duration: 480, easing: 'ease-out' }); };

    // --- Make a web page ---
    const street = $('.street');
    const maker = make(`<section class="k-make" id="make" aria-labelledby="make-h"><div class="k-in"><div class="k-side"><h2 id="make-h">Make a web page</h2><p id="make-p">A web page has a title, a picture and a button. Put them on the page!</p>${readBtn('#make-h, #make-p')}
<div class="pick" role="group" aria-label="Pick a picture"><h3>Pick a picture</h3><div class="row pics">${Object.keys(pages).map(n => `<button type="button" data-pic="${n}" aria-pressed="false" aria-label="${n[0].toUpperCase() + n.slice(1)}">${art('m-' + n, 360, 330)}</button>`).join('')}</div></div>
<div class="pick" role="group" aria-label="Pick a color"><h3>Pick a color</h3><div class="row cols">${colors.map(([c, n]) => `<button type="button" data-color="${c}" style="--c:${c}" aria-pressed="false" aria-label="${n}"></button>`).join('')}</div></div></div>
<div class="k-desk"><div class="page" role="group" aria-label="Your web page"><div class="bar"><i></i><i></i><i></i><span>My web page</span></div><div class="slots"><div class="slot"></div><div class="slot"></div><div class="slot"></div></div></div>
<div class="tray" role="group" aria-label="Pieces for your page"><button type="button" class="piece p-title" data-p="title"></button><button type="button" class="piece p-pic" data-p="pic"></button><button type="button" class="piece p-press" data-p="press"></button></div>
<p class="note" role="status">Drag a piece onto the page, or tap it.</p><button type="button" class="kb line again">${ic('again')}Start again</button></div></div></section>`);
    street.after(maker);
    const page = $('.page', maker), tray = $('.tray', maker), slots = $$('.slot', maker), note = $('.note', maker), order = $$('.piece', maker);
    let pic = 'boat', dragged = false;
    const full = () => slots.every(s => s.firstElementChild);
    function setPic(n, tint = true) {
        pic = n; const p = pages[n], [t, i, b] = order;
        t.textContent = p.title; i.innerHTML = art('m-' + n, 360, 330); i.setAttribute('aria-label', `Picture of a ${n}`); b.textContent = p.press;
        $$('[data-pic]', maker).forEach(x => x.setAttribute('aria-pressed', x.dataset.pic === n)); if (tint) setColor(p.color);
    }
    function setColor(c) { page.style.setProperty('--page', c); $$('[data-color]', maker).forEach(x => x.setAttribute('aria-pressed', x.dataset.color === c)); }
    function put(piece, where) {
        const old = piece.parentElement, other = where !== tray && where.firstElementChild;
        if (other && other !== piece) old.append(other);
        where.append(piece);
        const done = full(); page.classList.toggle('done', done);
        note.textContent = done ? `You made a web page! Now press “${pages[pic].press}”.` : tray.children.length === 3 ? 'Drag a piece onto the page, or tap it.' : `Good! ${tray.children.length} more to go.`.replace('1 more to go', 'One more to go');
        pling(done ? 659 : 440, done ? 880 : 554);
        if (done) win('page');
    }
    const tapped = piece => {
        const back = document.activeElement === piece;
        if (piece.parentElement === tray) put(piece, slots.find(s => !s.firstElementChild));
        else if (!full()) put(piece, tray);
        else if (piece.dataset.p === 'press') {
            const m = $('.p-pic img', maker); note.textContent = pages[pic].done; pling(523, 659, 784); if (sound) honk();
            m.classList.remove('play'); void m.offsetWidth; m.classList.add('play', 'a-' + pic);
        } else note.textContent = 'You can drag it to a new spot. Or press “Start again”.';
        if (back) piece.focus();
    };
    maker.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pic) { setPic(b.dataset.pic); pling(494); } else if (b.dataset.color) { setColor(b.dataset.color); pling(587); }
        else if (b.matches('.again')) { order.forEach(p => tray.append(p)); page.classList.remove('done'); setPic(pic, false); note.textContent = 'Drag a piece onto the page, or tap it.'; }
        else if (b.matches('.piece')) { if (dragged) dragged = false; else tapped(b); }
    });
    for (const p of order) p.addEventListener('pointerdown', e => {
        if (e.button) return;
        dragged = false; const x = e.clientX, y = e.clientY; let on = false;
        const under = ev => { p.style.visibility = 'hidden'; const el = document.elementFromPoint(ev.clientX, ev.clientY); p.style.visibility = ''; return el?.closest('.slot') || (el?.closest('.page') && (slots.find(s => !s.firstElementChild) || p.parentElement)); };
        const move = ev => {
            if (!on && Math.hypot(ev.clientX - x, ev.clientY - y) < 8) return;
            if (!on) { on = true; p.setPointerCapture(ev.pointerId); p.classList.add('lift'); }
            p.style.translate = `${ev.clientX - x}px ${ev.clientY - y}px`; const s = under(ev); slots.forEach(q => q.classList.toggle('over', q === s));
        };
        const up = ev => {
            p.removeEventListener('pointermove', move); p.removeEventListener('pointerup', up); p.removeEventListener('pointercancel', up);
            if (!on) return;
            const s = ev.type === 'pointerup' ? under(ev) : p.parentElement; p.classList.remove('lift'); p.style.translate = ''; slots.forEach(q => q.classList.remove('over'));
            dragged = ev.type === 'pointerup'; setTimeout(() => { dragged = false; }, 60); put(p, s || tray);
        };
        p.addEventListener('pointermove', move); p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    });
    setPic('boat');

    // --- Match two pictures ---
    const match = make(`<section class="k-match" id="match" aria-labelledby="match-h"><div class="k-in"><div class="k-side"><h2 id="match-h">Match the pictures</h2><p id="match-p">Turn over two cards. Are they the same? Take all the time you want.</p><p class="note" role="status">Tap a card to turn it over.</p><div class="kbs">${readBtn('#match-h, #match-p')}<button type="button" class="kb again">${ic('again')}New cards</button></div></div><div class="table"><ul class="cards"></ul></div></div></section>`);
    maker.after(match);
    const cards = $('.cards', match), told = $('.note', match), withPic = houses.filter(s => $('.shot img', s)).map(s => ({ name: $('h2', s).textContent.trim(), src: $('.shot img', s).getAttribute('src') }));
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let up = [];
    function deal() {
        const four = mix([...withPic]).slice(0, 4); up = [];
        cards.innerHTML = mix([...four, ...four]).map((c, i) => `<li><button type="button" class="card" data-name="${c.name}" data-n="${i + 1}" aria-label="Card ${i + 1}, face down"><span class="back">${art('wheel', 130, 130)}</span><span class="face"><img src="${c.src}" width="700" height="438" alt="" draggable="false"><b>${c.name}</b></span></button></li>`).join('');
        told.textContent = 'Tap a card to turn it over.';
    }
    const turn = (c, open) => { c.classList.toggle('up', open); c.setAttribute('aria-label', open ? `Card ${c.dataset.n}: ${c.dataset.name}` : `Card ${c.dataset.n}, face down`); };
    match.addEventListener('click', e => {
        if (e.target.closest('.again')) { deal(); pling(392, 440); return; }
        const c = e.target.closest('.card'); if (!c || c.matches('.up')) return;
        if (up.length === 2) { up.forEach(x => turn(x, false)); up = []; }
        turn(c, true); up.push(c); pling(440);
        if (up.length === 1) { told.textContent = `This is ${c.dataset.name}. Find the other one!`; return; }
        if (up[0].dataset.name !== c.dataset.name) { told.textContent = 'Not the same. Tap another card.'; return; }
        up.forEach(x => x.classList.add('pair')); up = []; pling(523, 659);
        if ($$('.card:not(.pair)', cards).length) told.textContent = `You matched ${c.dataset.name}!`; else { told.textContent = 'You matched them all!'; win('match'); }
    });
    deal();

    // --- Stickers ---
    const book = make(`<section class="k-stick" id="stickers" aria-labelledby="stick-h"><div class="k-in"><h2 id="stick-h">My stickers</h2><p id="stick-p">Play, and you get stickers. They stay on this computer.</p>${readBtn('#stick-h, #stick-p, .sheet')}<ul class="sheet">${prizes.map(([id, name, how]) => `<li data-prize="${id}">${art('s-' + id, 260, 260)}<h3>${name}</h3><p>${how}</p></li>`).join('')}</ul><p class="found" role="status"></p><div class="kbs"><button type="button" class="kb line clear">${ic('again')}Take off my stickers</button><button type="button" class="kb red sure" hidden>Yes, take them off</button><button type="button" class="kb line stay" hidden>No, keep them</button></div></div></section>`);
    match.after(book);
    function drawBook() {
        for (const li of $$('[data-prize]', book)) { const got = kept.got.includes(li.dataset.prize); li.classList.toggle('got', got); $('p', li).textContent = got ? 'You got it!' : prizes.find(p => p[0] === li.dataset.prize)[2]; }
        const n = kept.donuts.length; $('.found', book).textContent = n === 5 ? 'You found all 5 donuts!' : `You found ${n} of 5 donuts.`;
    }
    function win(id) {
        if (kept.got.includes(id)) return;
        kept.got.push(id); keep(); drawBook(); pling(523, 659, 784, 1047); say(`You got a sticker: ${prizes.find(p => p[0] === id)[1]}!`);
        const t = $('#toast'), top = $$('dialog[open]').at(-1); if (t) { t.prepend(make(art('s-' + id, 260, 260))); top?.append(t); } // a toast behind an open dialog cannot be seen
    }
    function prizeCheck() { const n = kept.seen.filter(x => x !== 'lot').length; if (n) win('look'); if (n >= 5) win('drive'); if (n >= projects) win('all'); }
    const ask = on => { $('.clear', book).hidden = on; $('.sure', book).hidden = $('.stay', book).hidden = !on; $(on ? '.stay' : '.clear', book).focus(); };
    book.addEventListener('click', e => {
        if (e.target.closest('.clear')) ask(true);
        if (e.target.closest('.stay')) ask(false);
        if (e.target.closest('.sure')) { kept.seen = []; kept.donuts = []; kept.got = []; keep(); houses.forEach(s => { s.classList.remove('seen'); $('h2 button', s).removeAttribute('aria-label'); }); $$('.donut').forEach(d => { d.classList.remove('found'); d.setAttribute('aria-label', 'A hidden donut. Tap to pick it up'); }); drawBook(); ask(false); }
    });

    // --- Who is Shalom ---
    const photo = $('#about img');
    const meet = make(`<section class="k-meet" id="meet" aria-labelledby="meet-h"><div class="k-in"><div class="photo"><img src="${photo.getAttribute('src')}" width="800" height="800" alt="Shalom Karr in a dark suit and tie"></div><div><h2 id="meet-h">This is Shalom</h2><p id="meet-p">Shalom makes websites and apps in Cleveland, Ohio. Families use them. Shuls and shops use them, too. He also teaches computers to do the boring jobs.</p>${readBtn('#meet-h, #meet-p')}</div></div></section>`);
    book.after(meet);

    // --- Donuts ---
    [[first, 'd1'], [$('.tree', ol), 'd2'], [$('.k-desk', maker), 'd3'], [$('.table', match), 'd4'], [$('.photo', meet), 'd5']].forEach(([box, id]) => {
        const got = kept.donuts.includes(id);
        box.append(make(`<button type="button" class="donut ${id}${got ? ' found' : ''}" data-donut="${id}" aria-label="${got ? 'You found this donut' : 'A hidden donut. Tap to pick it up'}">${art('donut', 200, 200)}</button>`));
    });
    listen('click', e => {
        const d = e.target.closest('[data-donut]'); if (!d) return;
        if (kept.donuts.includes(d.dataset.donut)) { say('You found this one!'); return; }
        kept.donuts.push(d.dataset.donut); keep(); hop(d); d.classList.add('found'); d.setAttribute('aria-label', 'You found this donut'); drawBook(); pling(659, 784);
        const n = kept.donuts.length; if (n === 5) win('donut'); else say(`You found a donut! That makes ${n} of 5.`);
    });
    drawBook();

    // --- For grown-ups: the whole site, folded up ---
    const grown = make(`<section class="k-grown" id="grown-ups" aria-labelledby="grown-h"><div class="k-in"><div class="grown-top">${art('shoes', 520, 300, 'shoes')}<div><h2 id="grown-h">For grown-ups</h2><p id="grown-p">Kids, this part has long words. Please get a grown-up. Grown-ups, the whole website is here.</p>${readBtn('#grown-h, #grown-p')}</div></div><nav class="g-nav" aria-label="For grown-ups"></nav><div class="folds"></div></div></section>`);
    meet.after(grown); $('.g-nav', grown).append(...links);
    const town = make('<section id="featured"><h2>The houses in the town</h2><ul></ul></section>');
    $('ul', town).before(make('<div class="from-top"></div>')); $('.from-top', town).append(intro, ...goes);
    houses.forEach(s => { const li = document.createElement('li'), h = document.createElement('h3'), a = $('a.btn', s)?.cloneNode(true); h.textContent = $('h2', s).textContent; li.append(h, $('p', s).cloneNode(true)); if (a) li.append(a); $('ul', town).append(li); });
    const folds = $('.folds', grown);
    for (const [sec, label] of [[$('#about'), 'About Shalom'], [town, 'The houses in the town'], [$('#projects'), 'Every project'], [$('#skills'), 'What Shalom works with'], [$('#opensource'), 'Open source'], [$('#blog'), 'The blog'], [$('#contact'), 'Write or call']]) {
        const own = $(':scope > h2', sec); if (own) own.classList.add('own');
        sec.classList.add('fold'); sec.prepend(make(`<h3 class="fold-h"><button type="button" aria-expanded="false">${label}${ic('open')}</button></h3>`)); folds.append(sec);
    }
    const unfold = (sec, on) => { sec.classList.toggle('unfolded', on); $('.fold-h button', sec).setAttribute('aria-expanded', on); };
    grown.addEventListener('click', e => { const b = e.target.closest('.fold-h button'); if (b) { const s = b.closest('.fold'); unfold(s, !s.classList.contains('unfolded')); } });
    const visitHash = h => { const el = h.length > 1 && document.getElementById(decodeURIComponent(h.slice(1))), sec = el && el.closest('.fold'); if (sec) { unfold(sec, true); requestAnimationFrame(() => sec.scrollIntoView()); } };
    listen('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) visitHash(a.getAttribute('href')); });
    addEventListener('hashchange', () => visitHash(location.hash)); visitHash(location.hash);

    // --- Get a grown-up: the form, the phone, email and chat, and every way off this site ---
    const contact = $('#contact');
    contact.append(make(`<div class="gate">${art('shoes', 520, 300, 'shoes')}<div><h3 id="gate-h">Get a grown-up</h3><p id="gate-p">This part is for writing to Shalom or calling him. It asks for a name and an email, so a grown-up has to do it. Kids, you don’t need to type anything.</p><div class="kbs">${readBtn('#gate-h, #gate-p')}<button type="button" class="kb red">I’m a grown-up. Open this part</button></div></div></div>`));
    $('.gate .red', contact).addEventListener('click', () => { quiet(); contact.classList.add('ok'); $('#contact-form input').focus(); });
    const leave = make(`<dialog id="leave" class="kd" aria-labelledby="leave-h">${art('shoes', 520, 300, 'shoes')}<h2 id="leave-h"></h2><p id="leave-p"></p><div class="kbs">${readBtn('#leave-h, #leave-p')}<button type="button" class="kb" data-close>${ic('back')}Stay here</button><a class="kb line" data-ok></a></div></dialog>`);
    document.body.append(leave); leave.addEventListener('close', quiet);
    const personal = [[/^mailto:/, 'This sends an email to Shalom.'], [/^tel:/, 'This calls Shalom on the phone.'], [/^sms:/, 'This sends a text to Shalom.'], [/groupme\.com/, 'This sends Shalom a message in GroupMe.'], [/\/blog\/admin/, 'This door is only for Shalom.']];
    function stopFirst(href, tab) {
        const own = personal.find(([r]) => r.test(href)), go = $('[data-ok]', leave);
        $('#leave-h').textContent = own ? 'Get a grown-up' : 'This goes to a new website';
        $('#leave-p').textContent = own ? `${own[1]} A grown-up needs to do this part.` : `You will leave this page and go to ${new URL(href).hostname.replace(/^www\./, '')}. Ask a grown-up first.`;
        go.href = href; go.innerHTML = own ? 'I’m a grown-up. Go on' : `${ic('out')}Go there`; if (tab) go.target = '_blank'; else go.removeAttribute('target'); go.rel = 'noopener';
        quiet(); leave.showModal();
    }
    const guard = e => {
        const a = e.target.closest?.('a[href]'); if (!a || e.button > 1) return;
        if (a.matches('[data-ok]')) { setTimeout(() => leave.close()); return; }
        if (!personal.some(([r]) => r.test(a.href)) && (!/^https?:/.test(a.href) || a.host === location.host)) return;
        e.preventDefault(); e.stopPropagation(); stopFirst(a.href, a.target === '_blank' || e.button === 1);
    };
    listen('click', guard, true); listen('auxclick', guard, true);
    // The quick menu has three of the same doors.
    const doors = { 'Call me': 'tel:+12164516698', GitHub: 'https://github.com/Shalom-Karr', 'Copy my email address': 'mailto:shalomkarr@gmail.com' }, menu = $('#menu');
    const menuDoor = (e, o) => { const href = doors[o?.textContent.trim()]; if (!href) return; e.preventDefault(); e.stopPropagation(); menu.close(); stopFirst(href, href.startsWith('https')); };
    menu.addEventListener('click', e => menuDoor(e, e.target.closest('[role=option]')), true);
    menu.addEventListener('keydown', e => { if (e.key === 'Enter') menuDoor(e, $('[aria-selected=true]', menu)); }, true);

    // --- Read it to me ---
    if (voiceBox && 'SpeechSynthesisUtterance' in window) { voicesReady(); voiceBox.addEventListener?.('voiceschanged', voicesReady); addEventListener('pagehide', quiet); }
    listen('click', e => { const b = e.target.closest('.read'); if (b) read(b); });

    root.classList.add('kids-on'); lay();
    document.fonts?.ready.then(lay);
    return {};
}
