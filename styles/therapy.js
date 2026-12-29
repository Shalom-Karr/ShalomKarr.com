// Therapy style: draws the thread down the page, the three breaths, and "Tell me where it hurts".
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)');

// --- Drawings. Each is one line that comes in at the lower left and leaves at the lower right. A point given twice makes a corner. ---
const two = (...p) => p.flatMap(q => [q, q]);
const scribble = (w, base, cx, cy, rx, ry, turns, from = 0) => {
    const p = [[0, base], [w * .1, base]];
    for (let t = from; t < from + turns; t += .22) p.push([cx + rx * (.6 * Math.cos(t + 2.4) + .4 * Math.cos(2.63 * t + 1)), cy + ry * (.58 * Math.sin(t + 2.4) + .42 * Math.sin(2.21 * t + .6))]);
    return [...p, [w * .92, base], [w, base]];
};
const ring = () => {
    const p = [[0, 300], [60, 312]];
    for (let a = 1.75; a < 1.75 + Math.PI * 4.1; a += .3) { const k = .94 + .05 * Math.sin(a * 1.45); p.push([150 + 148 * k * Math.cos(a), 160 + 156 * k * Math.sin(a)]); }
    return [...p, [240, 312], [300, 300]];
};
const ART = {
    chair: { w: 400, h: 350, pts: [[0, 348], [50, 349], ...two([85, 348]), [87, 324], [62, 312], [51, 270], [49, 225], [59, 188], [88, 176], [110, 194], [100, 216], [80, 209], [83, 186], [97, 150], [92, 100], [112, 58], [155, 41], [200, 37], [245, 41], [288, 58], [308, 100], [303, 150], [317, 186], [320, 209], [300, 216], [290, 195], [290, 230], [287, 262], [270, 270], [200, 272], [130, 270], [113, 262], [111, 243], [124, 236], [200, 238], [276, 236], [290, 225], [292, 194], [312, 176], [341, 188], [351, 225], [349, 270], [338, 312], [312, 324], [200, 328], [100, 324], ...two([86, 348]), [200, 351], [300, 349], ...two([314, 348]), ...two([315, 326]), ...two([317, 348]), [360, 349], [400, 348]],
        fills: '<path id="pebble" class="hold" fill="#fbdbd4" d="M36 190C22 88 92 2 206 0c108-2 176 74 170 182-3 74-28 128-60 166H88C58 308 42 250 36 190z"/><g id="seat"><path fill="#f3a9a4" d="M104 330l-32-12c-16-32-20-86-8-116 6-16 26-20 38-12 2-30-6-62 4-92 10-38 58-52 104-51 50 0 92 14 100 52 6 30-2 62 2 92 16-8 36 0 40 18 6 32 2 82-12 108-20 16-80 13-120 14-40 0-86 0-116-1z"/><path fill="#ee8f8f" d="M118 244h172l-4 26H122z"/></g>' },
    tangle: { w: 220, h: 170, pts: scribble(220, 168, 110, 84, 82, 74, 15), fills: '<path fill="#fbdbd4" d="M30 92C24 40 66 10 116 14c50 2 84 34 80 82-4 44-40 66-88 64-44-2-74-28-78-68z"/>' },
    cup: { w: 220, h: 170, pts: [[0, 168], [60, 168], [86, 167], [66, 146], [52, 106], ...two([48, 74]), [104, 82], ...two([160, 74]), [104, 66], [50, 73], [104, 83], ...two([160, 76]), [158, 92], [178, 82], [196, 98], [184, 122], [151, 126], [140, 148], [122, 167], [160, 168], [220, 168]], fills: '<path fill="#ffeaa6" d="M56 80h112c0 40-14 74-40 90H94C68 154 56 120 56 80z"/>', extra: 'M84 48c-10-12 10-18 0-34M110 46c-10-14 10-20 0-38M134 48c-10-12 10-18 0-34' },
    pane: { w: 220, h: 170, pts: [[0, 168], ...two([28, 168]), ...two([26, 24]), ...two([194, 22]), ...two([193, 54]), ...two([27, 56]), ...two([192, 59]), ...two([194, 168]), [110, 165], ...two([30, 167]), [120, 169], [220, 168]], fills: '<path fill="#dde9c1" d="M36 32h166v140H36z"/><path fill="#f3a9a4" d="M52 80h52v52H52z"/>', extra: 'M46 40h.1M62 40h.1M78 40h.1M122 84h50M122 104h42M122 124h50' },
    house: { w: 220, h: 170, pts: [[0, 168], ...two([42, 168]), ...two([42, 86]), ...two([22, 98]), ...two([110, 20]), ...two([146, 52]), ...two([146, 22]), ...two([164, 22]), ...two([164, 68]), ...two([198, 98]), ...two([180, 86]), ...two([180, 168]), ...two([128, 167]), [127, 124], [110, 108], [93, 124], ...two([92, 168]), [150, 170], [220, 168]], fills: '<path fill="#f3a9a4" d="M52 92l66-60 70 62v78H52z"/><path fill="#ffeaa6" d="M98 172v-46c4-16 26-16 30 0v46z"/>', extra: 'M156 10c-8-10 12-14 4-26s10-16 4-26' },
    ring: { w: 300, h: 320, pts: ring(), fills: '' },
    book: { w: 240, h: 160, pts: [[0, 156], ...two([24, 146]), ...two([22, 34]), [70, 20], ...two([120, 40]), [170, 20], ...two([218, 34]), ...two([216, 146]), [170, 130], ...two([121, 148]), ...two([120, 42]), ...two([119, 148]), [70, 130], ...two([25, 146]), [70, 157], [170, 157], [240, 156]], fills: '<path fill="#fbdbd4" d="M32 42c34-16 70-10 96 8v106c-26-18-62-22-96-8z"/><path fill="#ffeaa6" d="M128 50c26-18 64-24 96-8v106c-32-14-70-10-96 8z"/>', extra: 'M42 56c20-7 40-6 58 3M42 80c20-7 40-6 58 3M42 104c14-5 28-5 40-1M140 59c18-9 38-10 58-3M140 83c18-9 38-10 58-3' },
    plant: { w: 200, h: 210, pts: [[0, 206], ...two([70, 206]), ...two([56, 146]), ...two([99, 146]), [103, 112], [72, 112], [40, 92], ...two([22, 62]), [62, 62], [92, 84], [103, 112], [101, 74], [122, 70], [156, 50], ...two([174, 16]), [134, 20], [108, 44], [101, 74], [88, 50], [78, 26], ...two([86, 2]), [102, 26], [101, 74], [104, 112], ...two([101, 146]), ...two([144, 146]), ...two([130, 206]), [160, 207], [200, 206]], fills: '<path fill="#c02a5c" opacity=".3" d="M64 152h90l-16 58H80z"/><path fill="#c6d99c" d="M112 118C76 124 44 104 30 68c40-4 72 14 82 50zM110 80c4-34 30-56 72-60-6 38-32 60-72 60zM108 76C86 54 82 32 94 6c18 20 24 42 14 70z"/>' },
    hi: { w: 320, h: 180, pts: [[0, 160], [34, 146], [76, 88], [94, 34], [84, 8], [68, 24], [62, 84], ...two([60, 160]), [70, 118], [96, 88], [120, 98], [120, 134], [132, 160], [158, 142], ...two([184, 90]), [178, 134], [190, 158], [216, 150], [244, 128], [272, 120], [296, 128], [320, 120]], fills: '', extra: 'M192 56h.1' },
};
const KNOT = scribble(400, 348, 200, 178, 180, 164, 34, 2);

// Smooth curve through points (Catmull-Rom), as a path string.
const curve = p => p.reduce((d, b, i) => {
    if (!i) return `M${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    const a = p[i - 1], z = p[i - 2] ?? a, c = p[i + 1] ?? b, n = [a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (c[0] - a[0]) / 6, b[1] - (c[1] - a[1]) / 6, b[0], b[1]];
    return d + 'C' + n.map(v => v.toFixed(1)).join(' ');
}, '');
const NS = 'http://www.w3.org/2000/svg';
const sample = (pts, n) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', curve(pts)); const l = e.getTotalLength(); return Array.from({ length: n }, (_, i) => { const q = e.getPointAtLength(l * i / (n - 1)); return [q.x, q.y]; }); };

const FACE = `<g class="legs ink"><path d="M176 236c2 18 0 34-3 50l-14 2M224 236c-2 18 0 34 3 50l14 2"/></g>
<rect x="126" y="112" width="148" height="124" rx="12" fill="#fff" stroke="#1f3327" stroke-width="4"/><path class="ink" d="M126 140h148"/><path class="ink" style="stroke-width:7" d="M141 126.500h.1M155 126.500h.1M169 126.500h.1"/>
<g class="lids" fill="#1f3327"><ellipse cx="176" cy="172" rx="5.500" ry="7"/><ellipse cx="224" cy="172" rx="5.500" ry="7"/></g><path class="ink shut" d="M167 172q9 8 18 0M215 172q9 8 18 0" opacity="0"/><path class="ink mouth"/><path fill="#f3a9a4" d="M152 190a9 6 0 1 0 18 0 9 6 0 1 0-18 0M230 190a9 6 0 1 0 18 0 9 6 0 1 0-18 0"/>`;

const PATIENT = `<svg viewBox="0 0 400 330" role="img" aria-label="A drawing of a website that isn’t feeling well">
<ellipse cx="200" cy="304" rx="150" ry="13" fill="#e9c95f" opacity=".55"/>
<g class="ink"><path d="M158 238c3 22 0 42-3 60l-20 3M242 238c-3 22 0 42 3 60l20 3"/></g>
<g class="kb" data-on="pc"><path fill="#fbfdf7" stroke="#1f3327" stroke-width="4" stroke-linejoin="round" d="M62 240h276l26 34H36z"/><path class="ink" stroke-dasharray="8 10" d="M76 252h250M64 263h274"/></g>
<g class="body"><rect class="pane" x="60" y="36" width="280" height="204" rx="18" fill="#fff" stroke="#1f3327" stroke-width="4"/><g class="bar"><path class="ink" d="M60 78h280"/><path class="ink" style="stroke-width:10" d="M84 57h.1M106 57h.1M128 57h.1"/></g>
<g class="eyes"><g class="lids" fill="#1f3327"><ellipse cx="156" cy="136" rx="9" ry="12"/><ellipse cx="244" cy="136" rx="9" ry="12"/></g></g>
<path fill="#f3a9a4" d="M112 166a15 10 0 1 0 30 0 15 10 0 1 0-30 0M258 166a15 10 0 1 0 30 0 15 10 0 1 0-30 0"/>
<path class="ink sad" d="M176 186q12-14 24-3t24-2M138 116l22-8M262 116l-22-8"/><path class="ink glad" d="M172 172q28 28 56 0"/></g>
<g class="fuss" data-on="slow"><circle class="ink spin" cx="156" cy="136" r="15" stroke-dasharray="58 40"/><circle class="ink spin" cx="244" cy="136" r="15" stroke-dasharray="58 40"/><rect x="110" y="206" width="180" height="16" rx="8" fill="#fbfdf7" stroke="#1f3327" stroke-width="3"/><rect x="113" y="209" width="26" height="10" rx="5" fill="#c02a5c"/></g>
<g class="fuss" data-on="lost"><g stroke="#1f3327" stroke-width="4"><rect x="30" y="92" width="138" height="74" rx="10" fill="#fbdbd4" transform="rotate(-7 99 129)"/><rect x="222" y="160" width="146" height="78" rx="10" fill="#dde9c1" transform="rotate(5 295 199)"/><rect x="196" y="14" width="150" height="72" rx="10" fill="#ffeaa6" transform="rotate(4 270 50)"/></g><g font-family="Albert Sans,Arial,sans-serif" font-size="17" font-weight="600" fill="#1f3327"><text x="50" y="140" transform="rotate(-7 99 129)">Wait, read this</text><text x="246" y="206" transform="rotate(5 295 199)">And also this</text><text x="222" y="56" transform="rotate(4 270 50)">Before you go</text></g></g>
<g class="fuss" data-on="old"><path class="ink" style="stroke-width:2.500" d="M340 40l-66 0M340 40l-58 42M340 40l-22 66M340 40v78M296 40q0 18 8 26 12 4 24 14 6 10 12 12M280 40q0 30 14 34 20 6 28 24 8 8 18 8"/><rect x="104" y="202" width="192" height="26" fill="#1f3327"/><text x="200" y="221" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="16" fill="#ffeaa6">Best viewed in 1999</text></g>
<g class="patch"><path fill="#c02a5c" d="M272 168l54-8 8 52-54 9z"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 7" d="M279 174l41-6 6 38-41 7z"/></g></svg>`;

// key, button, what I’d do, the project to show (a data-stop on the page; left out if it’s gone), start of a message
const SORE = [
    ['slow', 'It’s slow', 'I’d take out what it doesn’t need, then load the rest in the right order.', 'music', 'my website is slow. The address is '],
    ['phone', 'It looks wrong on a phone', 'I’d lay it out for a thumb first and give the big screen its turn after that.', 'aba', 'my website looks wrong on a phone. The address is '],
    ['lost', 'Everything is shouting', 'I’d pick the one thing people came for, put it first, and ask the rest to sit down.', 'shul', 'my website is too busy and people can’t find things. The address is '],
    ['old', 'It’s from another era', 'I’d keep the parts people are fond of and rebuild the parts they put up with.', 'handy', 'my website is old and needs a rebuild. The address is '],
    ['none', 'I don’t have one yet', 'Then nothing is broken. We’d start with one question: what should it do for people?', 'led', 'I don’t have a website yet. It should '],
    ['pc', 'It’s my whole computer', 'I write Windows tools too, so tell me what it’s doing and what it should be doing.', 'filter', 'my computer needs help. What it’s doing: '],
];
const STEPS = [['tangle', 'You tell me what’s wrong', 'A messy description is fine. So is “it just feels off”.'], ['cup', 'We talk it through', 'I ask who visits, what they need, and what gets in their way.'], ['pane', 'I build it', 'You see it coming together, and speak up if something feels wrong.'], ['house', 'It goes home with you', 'A website that loads, fits a phone and knows what it’s for.']];
const knot = (art, mode) => `<i class="knot" data-art="${art}" data-mode="${mode}" aria-hidden="true"></i>`;

export async function start({ stage }) {
    const main = $('main'), first = $('.first'), folded = $('#projects');
    // --- Words and places --------------------------------------------------------
    $('h1', first).append(' looks after websites.');
    const drive = $('.go [href="?style=street"]', first); if (drive) drive.textContent = 'Take the drive down my street instead';
    $('.go', first).append(make('<a class="btn line" href="#hurts">Tell me where it hurts</a>'));
    $('.go .line', first).classList.remove('line');
    first.append(make(knot('chair', 'through')), make('<div class="breath"><p role="status"></p><button type="button" class="plain">Take three breaths with it</button></div>'));
    first.after(make('<li class="lead"><h2>Websites I’ve looked after</h2><p>Some came in broken, some were brand new. Each patch opens the real thing.</p></li>'));
    const cloth = $$('.stage .stop:not(.first,.end)'), rows = [2]; // rows of two and three that always fill the quilt
    for (let n = cloth.length - 2; n > 0;) { const r = n === 4 || n === 2 ? 2 : Math.min(3, n); rows.push(r); n -= r; }
    let nth = 0; rows.forEach((n, r) => { const row = cloth.slice(nth, nth += n), bare = row.findIndex(s => !$('figure', s)); if (row.length === 2) row.forEach(s => s.classList.add('pair')); row.forEach((s, i) => s.style.setProperty('--c', row.length === 1 ? 12 : row.length === 2 ? (r % 2 ? 12 - [7, 5][i] : [7, 5][i]) : bare < 0 ? 4 : i === bare ? 3 : i === (bare + 1) % 3 ? 5 : 4)); });
    if (cloth.length % 2) cloth[0].classList.add('odd');
    const hurts = make(`<section class="hurts" id="hurts"><h2>Tell me where it hurts</h2><p>Pick what’s wrong with your website. I only look after websites and computers, so this is as medical as it gets.</p><div class="sore" role="group" aria-label="What’s wrong">${SORE.map(s => `<button type="button" data-s="${s[0]}">${s[1]}</button>`).join('')}</div><div class="help" aria-live="polite"><p></p><div><button type="button" class="btn" data-write>Write to me about it</button><a class="plain" target="_blank" rel="noopener"></a></div></div><div class="patient">${PATIENT}<button type="button" class="plain" data-mend style="border:0;background:none;cursor:pointer">Make it better</button></div></section>`);
    const how = make(`<section class="how" id="how"><h2>How it goes</h2><ol class="steps">${STEPS.map(([a, h, p]) => `<li>${knot(a, 'step')}<h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>`);
    $('.street').after(hurts, how);
    const pic = $('.about>img'), face = make(`<div class="face">${knot('ring', 'right')}</div>`); pic.before(face); face.append(pic);
    for (const [s, a] of [['#opensource', 'book'], ['#blog', 'plant']]) { const el = $(s); el.classList.add('withknot'); $('h2', el).after(make(knot(a, 'right'))); }
    $('.hire>div').append(make(knot('hi', 'left')));
    folded.classList.add('folded');
    const more = make('<button type="button" class="btn line" aria-expanded="false" aria-controls="projects-grid">Show every project</button>'); $('#projects-grid').after(more);
    more.onclick = () => { const f = folded.classList.toggle('folded'); more.textContent = f ? 'Show every project' : 'Show fewer projects'; more.setAttribute('aria-expanded', !f); if (f) more.scrollIntoView({ block: 'center' }); };
    $('.skip').addEventListener('click', () => { if (folded.classList.contains('folded')) more.click(); });

    const top = $('.top'), high = () => top.classList.toggle('high', scrollY < 40); high(); addEventListener('scroll', high, { passive: true });

    // --- Tell me where it hurts --------------------------------------------------
    const patient = $('.patient'), mend = $('[data-mend]'), message = $('#contact-form [name=message]');
    let sore, wrote = '';
    const mended = ok => { patient.classList.toggle('ok', ok); mend.textContent = ok ? 'Undo that' : 'Make it better'; $('svg', patient).setAttribute('aria-label', ok ? 'The website again, with a patch sewn on and a smile' : `A drawing of an unhappy website: ${sore[1].toLowerCase()}`); };
    const ask = key => {
        sore = SORE.find(s => s[0] === key); patient.dataset.s = key; mended(false);
        $$('.sore button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === key));
        $('.help p').textContent = sore[2]; const a = $('.help a'), one = $(`.stop[data-stop="${sore[3]}"]`), link = one && $('a.btn', one); a.hidden = !link; if (link) { a.href = link.href; a.textContent = `See one I made: ${$('h2', one).textContent}`; }
    };
    ask('slow');
    hurts.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.s) ask(b.dataset.s);
        else if (b === mend) mended(!patient.classList.contains('ok'));
        else { // never write over something the visitor typed
            if (!message.value || message.value === wrote) message.value = wrote = `Hi Shalom, ${sore[4]}`;
            $('#contact').scrollIntoView(); message.focus({ preventScroll: true });
        }
    });
    const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('away', !e.isIntersecting))); seen.observe(hurts);

    // --- The thread --------------------------------------------------------------
    const svg = document.createElementNS(NS, 'svg'); svg.id = 'thread'; svg.setAttribute('aria-hidden', 'true'); main.prepend(svg);
    const N = 420, sat = sample(ART.chair.pts, N), tied = sample(KNOT, N);
    let calm = still.matches ? 1 : 0, pieces = [], hero, total = 0, drawn = 0, goal = 0, far = 0, raf = 0;

    function pose() { // 0 is a tangle, 1 is an armchair
        if (!hero) return;
        const { x, y, k, path, box } = hero, p = sat.map((s, i) => { const t = clamp(calm * 1.5 - .5 * Math.abs(i / N - .5) * 2), e = t * t * (3 - 2 * t); return [x + k * (tied[i][0] + (s[0] - tied[i][0]) * e), y + k * (tied[i][1] + (s[1] - tied[i][1]) * e)]; });
        let d = `M${p[0].map(v => v.toFixed(1))}`; for (let i = 1; i < N - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`;
        path.setAttribute('d', d + `L${p[N - 1].map(v => v.toFixed(1))}`);
        $('#seat', box).style.opacity = clamp(calm * 3 - 2); $('.legs', box).style.opacity = clamp(calm * 4 - 3);
        $('.mouth', box).setAttribute('d', `M184 ${(198 - 7 * calm).toFixed(1)}Q200 ${(186 + 20 * calm).toFixed(1)} 216 ${(198 - 7 * calm).toFixed(1)}`);
    }

    function build() {
        const o = main.getBoundingClientRect(), W = main.clientWidth, H = main.offsetHeight, pad = parseFloat(getComputedStyle(first).paddingLeft), m = Math.min(pad * .46, 46), L = m, R = W - m, vh = innerHeight;
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.setProperty('--w', W < 700 ? 3 : 4.5); svg.replaceChildren(); pieces = []; total = 0;
        let at = null, s = -vh; const loops = pad > 60;
        const add = (d, upto, box) => {
            const path = document.createElementNS(NS, 'path'); path.setAttribute('class', 'line'); path.setAttribute('d', d); path.setAttribute('pathLength', 1); svg.append(path);
            const len = path.getTotalLength(), to = Math.max(s + 30, upto); pieces.push({ path, len, from: total, s0: s, s1: to, box }); total += len; s = to; return path;
        };
        const down = (x, y0, y1, side) => { // a margin run: slightly unsteady, with a loop now and then
            const p = []; for (let y = y0 + 150, i = 0; y < y1 - 110; y += 170, i++) {
                p.push([x + (i % 2 ? 6 : -5) * (loops ? 1 : .6), y]);
                if (loops && i % 5 === 2) for (let a = 0; a < 7.3; a += .62) p.push([x - side * 19 * (1 - Math.cos(a)), y + 50 + 19 * Math.sin(a) + a * 2]);
            }
            return p;
        };
        for (const el of $$('.knot', main)) {
            const r = el.getBoundingClientRect(), art = ART[el.dataset.art], k = r.width / art.w, x = r.left - o.left, y = r.top - o.top + r.height - art.h * k, map = ([a, b]) => [x + a * k, y + b * k], pts = art.pts.map(map), floor = pts[0][1], end = pts.at(-1);
            const row = el.dataset.mode === 'step' ? $$('.steps li').filter(li => Math.abs(li.getBoundingClientRect().top - el.parentElement.getBoundingClientRect().top) < 5) : [], pos = row.indexOf(el.parentElement);
            let mode = el.dataset.mode; if (mode === 'step') mode = row.length === 1 ? 'right' : pos ? 'next' : 'through';
            const lead = [];
            if (!at) lead.push([-20, floor + 2], [x * .3, floor - 1], [x * .7, floor + 2]);
            else if (mode === 'next') lead.push(at, [(at[0] + x) / 2, floor + 3]);
            else {
                const sec = el.closest('section').getBoundingClientRect().top - o.top, want = mode === 'right' ? R : L;
                lead.push(at);
                if (at[2] !== want) { const dir = want === L ? 1 : -1; lead.push(...down(at[2], at[1], sec - 40, dir), [at[2], sec - 50], [at[2] - dir * 60, sec + 8], [W / 2, sec - 6], [want + dir * 60, sec + 10], [want, sec + 66], ...down(want, sec + 66, floor, -dir)); }
                else lead.push(...down(want, at[1], floor, want === R ? 1 : -1));
                lead.push([want, floor - 46]);
                if (mode === 'right') lead.push([want - 16, floor + 9], [end[0] - 8, floor + 13], [(x + end[0]) / 2, floor + 11], [x + 10, floor + 12], [x - 7, floor + 5]);
                else lead.push([want + 14, floor - 4]);
            }
            lead.push(pts[0]);
            const isHero = el.dataset.art === 'chair';
            add(curve(lead), isHero ? -40 : floor - vh * .72);
            const box = document.createElementNS(NS, 'g'); box.setAttribute('class', 'fills'); box.setAttribute('transform', `translate(${x} ${y}) scale(${k})`);
            box.innerHTML = art.fills + (isHero ? FACE : '') + (art.extra ? `<path class="line" style="stroke-width:${(W < 700 ? 3 : 4) / k}" d="${art.extra}"/>` : ''); svg.append(box);
            const path = add(curve(pts), isHero ? -10 : floor - vh * .42, box);
            if (isHero) { hero = { x, y, k, path, box }; pose(); }
            const right = R - end[0] < 40 ? R + 0 : R, last = el.dataset.art === 'hi', side = mode === 'left' ? L : right;
            if (last) break;
            if (mode === 'through' && el.dataset.mode === 'step' || mode === 'next' && pos < row.length - 1) { at = [...end, L]; continue; }
            const out = [[end[0], end[1]], [Math.min(end[0] + (R - end[0]) * .6, R - 6), end[1] + 4], [side, end[1] + 56]];
            add(curve(out), floor - vh * .38); at = [side, end[1] + 56, side];
        }
        const max = document.documentElement.scrollHeight - vh; pieces.forEach(p => { p.s0 = Math.min(p.s0, max - 2); p.s1 = Math.min(p.s1, max - 1); });
        aim(); if (still.matches) drawn = goal = total; else if (far > 0 || calm === 1) drawn = goal; paint();
    }
    function aim() { far = Math.max(far, scrollY); goal = 0; for (const p of pieces) if (far >= p.s0) goal = Math.max(goal, p.from + p.len * clamp((far - p.s0) / Math.max(1, p.s1 - p.s0))); if (still.matches) goal = total; }
    function paint() {
        for (const p of pieces) {
            const t = clamp((drawn - p.from) / p.len); if (t === p.t) continue; p.t = t;
            p.path.style.visibility = t > .001 ? '' : 'hidden'; p.path.style.strokeDasharray = t < 1 ? `${t} 2` : 'none'; p.box?.classList.toggle('on', t > (p.box === hero?.box ? .02 : .55));
        }
    }
    let clock = 0;
    function tick(now) { const dt = Math.min(5, (now - clock) / 16.7); clock = now; drawn += Math.max(6 * dt, (goal - drawn) * (1 - .92 ** dt)); if (drawn >= goal) drawn = goal; paint(); raf = drawn < goal ? requestAnimationFrame(tick) : 0; }
    const pull = () => { aim(); if (!raf && drawn < goal) { clock = performance.now(); raf = requestAnimationFrame(tick); } };
    addEventListener('scroll', pull, { passive: true });

    // --- Three breaths -----------------------------------------------------------
    const say = $('.breath p'), go = $('.breath button'); let run = 0;
    const wait = ms => new Promise(ok => setTimeout(ok, ms));
    const settle = (to, ms) => new Promise(ok => {
        const from = calm, t0 = performance.now(), me = run; if (still.matches) { ok(); return; }
        const step = now => { if (me !== run) return ok(); const t = clamp((now - t0) / ms); calm = from + (to - from) * (.5 - Math.cos(t * Math.PI) / 2); pose(); t < 1 ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step);
    });
    const eyes = shut => { const b = hero.box; $('.shut', b).setAttribute('opacity', shut ? 1 : 0); $('.lids', b).style.opacity = shut ? 0 : 1; };
    const swell = k => { if (!still.matches) $('#pebble', svg).style.transform = `scale(${k})`; };
    go.addEventListener('click', async () => {
        const me = ++run;
        if (go.dataset.on) { delete go.dataset.on; go.textContent = 'Take three breaths with it'; say.textContent = ''; eyes(false); swell(1); settle(1, 1400); return; }
        go.dataset.on = 1; go.textContent = 'Stop'; say.textContent = 'Oh no, it’s in knots again.'; await settle(0, 1300); await wait(500);
        for (let i = 1; i <= 3; i++) {
            if (me !== run) return; eyes(true); say.textContent = 'Breathe in'; swell(1.12); await wait(4000);
            if (me !== run) return; say.textContent = 'And out'; swell(1); await Promise.all([settle(i / 3, 4400), wait(4600)]);
        }
        if (me !== run) return; delete go.dataset.on; eyes(false); say.textContent = 'There. Much better.'; go.textContent = 'Do it again';
    });
    seen.observe(first);

    await Promise.race([document.fonts.ready, wait(1500)]);
    build();
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); // the sections added above moved the target
    pull();
    if (!still.matches) wait(scrollY > 200 ? 0 : 1500).then(() => { if (!run) settle(1, scrollY > 200 ? 1 : 3600); });
    let later; new ResizeObserver(() => { clearTimeout(later); later = setTimeout(() => { if (Math.abs(main.offsetHeight - svg.height.baseVal.value) > 1 || main.clientWidth !== svg.width.baseVal.value) build(); }, 120); }).observe(main);
    still.addEventListener('change', () => { calm = 1; build(); });
}
