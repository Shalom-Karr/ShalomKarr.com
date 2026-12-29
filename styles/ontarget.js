// On Target style: rings that lean toward the pointer, fill as you scroll down the skills, and fill as you complete the form.
export function start({ stops }) {
    const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const COL = ['var(--coral)', 'var(--sun)', 'var(--sea)'];
    // One track and one coloured arc per radius. --f (0 to 1) on the arc says how much of it is filled.
    const rings = (radii, extra = '') => `<svg class="fill" viewBox="0 0 200 200" aria-hidden="true">${radii.map((r, i) => `<circle class="t" cx="100" cy="100" r="${r}"/><circle class="f" cx="100" cy="100" r="${r}" pathLength="1" stroke="${COL[i % 3]}"/>`).join('')}${extra}</svg>`;

    // Announcement bar: the newest blog post
    const post = $('#blog-posts a');
    if (post) {
        const bar = make('<div class="news"><span></span><a>Read it</a></div>');
        const fill = () => { const a = $('#blog-posts a'); $('span', bar).textContent = 'On the blog: ' + $('h3', a).textContent; $('a', bar).href = a.getAttribute('href'); };
        fill(); new MutationObserver(fill).observe($('#blog-posts'), { childList: true });
        $('.top').before(bar);
    }

    // First screen
    const first = stops[0], go = $('.go', first), drive = $('.btn:not(.line)', go), all = $('.btn.line', go);
    $('h1', first).textContent = 'Shalom Karr makes websites with good aim';
    all.className = 'btn';
    go.append(make(`<a class="btn ghost" href="#contact">${icon('<path d="M4 5h16v11H11l-4.500 4V16H4z"/>')}Say hi</a>`), drive);
    drive.className = 'tl';
    drive.innerHTML = icon('<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2"/>') + 'Take a 3D drive down my street';

    const GROUPS = [['Websites', ['aba', 'silver', 'shul']], ['Apps', ['music', 'tools', 'games']], ['Windows tools', ['video', 'filter']]];
    const find = make(`<div class="find"><b id="find-h">What would you like to see?</b><div class="chips" role="group" aria-labelledby="find-h">${GROUPS.map(([t], i) => `<button type="button" aria-expanded="false" aria-controls="spots-${i}">${t}${icon('<path d="m5 9 7 7 7-7"/>')}</button>`).join('')}</div></div>`);
    GROUPS.forEach(([, ids], i) => {
        const ul = make(`<ul class="spots" id="spots-${i}" hidden></ul>`);
        for (const id of ids) {
            const stop = stops.find(s => s.dataset.stop === id), link = stop && $('a.btn', stop);
            if (!link) continue;
            const li = make('<li><b></b></li>'), a = link.cloneNode(true);
            a.className = ''; $('b', li).textContent = $('h2', stop).textContent; li.append(a); ul.append(li);
        }
        find.append(ul);
    });
    const chips = $$('.chips button', find);
    const open = k => chips.forEach((b, i) => { b.setAttribute('aria-expanded', i === k); $('#spots-' + i, find).hidden = i !== k; });
    find.addEventListener('click', e => { const k = chips.indexOf(e.target.closest('.chips button')); if (k >= 0) open(chips[k].getAttribute('aria-expanded') === 'true' ? -1 : k); });
    find.addEventListener('keydown', e => { const k = chips.findIndex(b => b.getAttribute('aria-expanded') === 'true'); if (e.key === 'Escape' && k >= 0) { open(-1); chips[k].focus(); } });
    document.addEventListener('click', e => { if (!find.contains(e.target)) open(-1); });
    go.before(find);

    // The portrait moves up from About, cut out of its dark backdrop
    const art = make('<div class="art"><i class="disc"></i><i class="hole"></i><i class="eye"></i><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="r1" cx="50" cy="50" r="41.500" pathLength="1"/><circle class="r2" cx="50" cy="50" r="47" pathLength="1"/></svg><div class="bust"></div></div>');
    const face = $('.about > img');
    face.loading = 'eager'; face.width = face.height = 1000; face.src = '/img/ontarget/portrait.webp';
    $('.bust', art).append(face); first.append(art);

    let x = 0, y = 0, tx = 0, ty = 0, running = false;
    const step = () => {
        x += (tx - x) * 0.09; y += (ty - y) * 0.09;
        art.style.setProperty('--x', x.toFixed(4)); art.style.setProperty('--y', y.toFixed(4));
        running = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
        if (running) requestAnimationFrame(step);
    };
    const lean = (a, b) => { const l = Math.max(1, Math.hypot(a, b)); tx = a / l; ty = b / l; if (!running && !still) { running = true; requestAnimationFrame(step); } };
    const toward = e => { const r = art.getBoundingClientRect(); lean((e.clientX - r.left - r.width / 2) / (r.width * 0.9), (e.clientY - r.top - r.height / 2) / (r.height * 0.9)); };
    first.addEventListener('pointermove', toward); first.addEventListener('pointerdown', toward);
    first.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lean(0, 0); });

    // Dark band: the tools slide sideways while you scroll
    const logos = $$('#skills dd span:not(.nologo)').slice(0, 26);
    const strip = make('<li class="strip"><div><h2>Some of the things in my toolbox</h2><a class="tl" href="#skills">See what I work with</a></div><div class="belt" aria-hidden="true"></div></li>');
    const belt = $('.belt', strip); belt.append(...logos.map(s => s.cloneNode(true)));
    first.after(strip, make('<li class="lead"><h2>Some of what I’ve built</h2></li>'));
    $('#stop-aba p').append(' The page you’re reading borrows its looks from this one.');
    $('.end h2').textContent = 'What should we aim at next?';

    // About and skills
    const about = $('#about'); about.append(make(rings([92, 66, 40])));
    const aboutRings = $$('.fill .f', about);
    const kit = $('#skills'), groups = $$('dl > div', kit);
    const gauge = make(`<div class="gauge" aria-hidden="true">${rings(groups.map((_, i) => 96 - i * 48 / Math.max(1, groups.length - 1)))}<b></b></div>`);
    $('svg', gauge).style.strokeWidth = Math.min(8, 34 / groups.length);
    $('dl', kit).before(gauge);
    const skillRings = $$('.f', gauge), label = $('b', gauge), top = $('.top');

    const clamp = v => Math.min(1, Math.max(0, v));
    let queued = false;
    const draw = () => {
        queued = false;
        const vh = innerHeight, line = vh * 0.62;
        top.classList.toggle('off', scrollY > 60);
        const s = strip.getBoundingClientRect();
        if (!still && s.bottom > 0 && s.top < vh) belt.style.transform = `translateX(${-clamp((vh - s.top) / (vh + s.height)) * Math.max(0, belt.offsetWidth - innerWidth * 0.8)}px)`;
        const a = about.getBoundingClientRect();
        if (!still) aboutRings.forEach((c, i) => c.style.setProperty('--f', clamp((vh - a.top) / (a.height * 0.95) - 0.25 - i * 0.12)));
        let now = 0;
        const beside = innerWidth >= 900, g0 = gauge.getBoundingClientRect(); // on small screens the target is above the list, so it fills as it passes
        groups.forEach((g, i) => {
            const r = g.getBoundingClientRect(), f = clamp((line - r.top) / r.height);
            if (f > 0) now = i;
            if (!still) skillRings[i].style.setProperty('--f', beside ? f : clamp((vh * 0.95 - g0.top) / (vh * 0.55) - i * 0.04));
        });
        groups.forEach((g, i) => g.classList.toggle('now', i === now));
        const text = still || !beside ? 'My toolbox' : $('dt', groups[now]).textContent;
        if (label.textContent !== text) label.textContent = text;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); draw();

    // Every project: the first dozen, then the rest on request
    const grid = $('#projects-grid'), more = make('<button type="button" class="btn ghost more" aria-controls="projects-grid"></button>');
    const name = () => { more.textContent = grid.classList.contains('short') ? `Show all ${grid.children.length} projects` : 'Show fewer projects'; };
    grid.classList.add('short'); grid.after(more); name();
    new MutationObserver(name).observe(grid, { childList: true });
    more.addEventListener('click', () => {
        const hidden = $$('li', grid).find(li => !li.offsetParent);
        const short = grid.classList.toggle('short'); name();
        if (short) more.scrollIntoView({ block: 'center' }); else $('a', hidden)?.focus({ preventScroll: true });
    });

    // Contact: three steps, and one ring for each thing the form needs
    $('.ways').after(make('<ol class="steps"><li><b>Say hi</b><span>Write, call or text, whichever is easiest for you.</span></li><li><b>Tell me what’s up</b><span>An idea, a question and a weird computer problem all count.</span></li><li><b>We work out the next step</b><span>If it’s something I can build, we’ll plan it together.</span></li></ol>'));
    const form = $('#contact-form'), needs = $$('[required]', form);
    const aim = make(`<div class="aim">${rings([88, 64, 40], '<circle class="dot" cx="100" cy="100" r="18"/>')}<p></p></div>`);
    form.prepend(aim);
    const arcs = $$('.f', aim), dot = $('.dot', aim), says = ['Right on target. Press send when you’re ready.', 'One more ring to fill.', 'Two more rings to fill.', 'Fill the rings: your name, your email and a message.'];
    const check = () => { const ok = needs.map(n => n.value.trim() !== '' && n.validity.valid), left = ok.filter(v => !v).length; arcs.forEach((c, i) => c.classList.toggle('hit', ok[i])); dot.classList.toggle('hit', !left); $('p', aim).textContent = says[left]; };
    form.addEventListener('input', check); form.addEventListener('reset', () => setTimeout(check)); check();
}
