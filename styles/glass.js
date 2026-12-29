// The navbar as a piece of glass: a lens slides to what you point at and rests on where you are, light follows the
// mouse along the rim, and main buttons lean a little towards it.
const SOLID = 'a[href$="#contact"]';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

function dress() {
    if (document.getElementById('glass-bend')) return;
    if (!document.querySelector('link[href="/styles/glass.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/styles/glass.css' }));
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="glass-bend" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .02" numOctaves="1" seed="7"/><feGaussianBlur stdDeviation="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
}

// top: the header, holding the name plate and the nav. Returns what undoes it.
export function glass(top) {
    dress();
    const off = new AbortController(), on = { signal: off.signal, passive: true }, nav = top.querySelector('nav'), panes = [...top.children].filter(e => e.matches('a, nav'));
    const lens = document.createElement('i'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true'); nav.prepend(lens);
    const links = [...nav.querySelectorAll('a, button')], hadCurrent = links.find(a => a.hasAttribute('aria-current'));
    const bend = !!navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium');
    panes.forEach(p => { p.classList.add('glass'); if (bend) p.classList.add('bend'); });
    nav.querySelector(SOLID)?.classList.add('solid');

    let here = hadCurrent || null;
    const rest = el => {
        const show = el && !el.classList.contains('solid') && el.offsetWidth > 0;
        lens.classList.toggle('on', !!show); if (!show) return;
        lens.style.setProperty('--x', el.offsetLeft + 'px'); lens.style.setProperty('--w', el.offsetWidth + 'px');
    };
    nav.addEventListener('pointerover', e => { const el = e.pointerType === 'mouse' && e.target.closest('a, button'); if (el) rest(el); }, on);
    nav.addEventListener('pointerleave', () => rest(here), on);
    nav.addEventListener('focusin', e => rest(e.target.closest('a, button')), on);
    nav.addEventListener('focusout', () => rest(here), on);

    // Where you are: the last linked section whose top has passed the upper part of the screen, or on other pages the link to this part of the site.
    const spots = links.filter(a => a.getAttribute('href')?.startsWith('#')).map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(s => s[1]);
    const mark = el => { if (el === here) return; here?.removeAttribute('aria-current'); here = el; here?.setAttribute('aria-current', spots.length ? 'location' : 'true'); if (!nav.matches(':hover')) rest(here); };
    if (spots.length) {
        let asked = false;
        const look = () => {
            asked = false; let now = null, best = -Infinity;
            for (const [a, s] of spots) { const y = s.getBoundingClientRect().top; if (y <= innerHeight * 0.4 && y > best) { best = y; now = a; } }
            mark(now);
        };
        addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(look); } }, on); look();
    } else mark(links.find(a => { const h = a.getAttribute('href'); return h?.length > 1 && !h.includes('#') && location.pathname.startsWith(h); }) || here);
    // The colour of the page under each pane decides if the glass is light or dark.
    const under = p => {
        const r = p.getBoundingClientRect();
        let e = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find(x => !top.contains(x) && x !== top);
        for (; e; e = e.parentElement) { const [R, G, B, A = 1] = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0]; if (A > 0.6) return R * 0.3 + G * 0.59 + B * 0.11 < 110; }
        return false;
    };
    let waiting = false;
    const tone = () => { waiting = false; panes.forEach(p => p.classList.toggle('dark', under(p))); };
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(tone); } }, on); tone();
    const size = new ResizeObserver(() => { rest(here); tone(); }); size.observe(nav); document.fonts?.ready.then(() => rest(here));

    if (mouse) {
        let x = 0, y = 0, asked = false, held = null;
        const light = () => { asked = false; for (const p of panes) { const r = p.getBoundingClientRect(), far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); p.style.setProperty('--lit', Math.max(0, 1 - far / 180).toFixed(2)); if (far < 180) { p.style.setProperty('--gx', x - r.left + 'px'); p.style.setProperty('--gy', y - r.top + 'px'); } } };
        const free = () => { if (held) held.style.translate = ''; held = null; };
        addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!asked) { asked = true; requestAnimationFrame(light); }
            if (calm) return; const b = e.target.closest?.('main .btn'); if (b !== held) free(); if (!b) return;
            held = b; b.classList.add('pull'); const r = b.getBoundingClientRect(), [dx, dy] = (b.style.translate || '0 0').split(' ').map(parseFloat);
            b.style.translate = `${((x - (r.left - dx) - r.width / 2) * 0.16).toFixed(1)}px ${((y - (r.top - (dy || 0)) - r.height / 2) * 0.26).toFixed(1)}px`;
        }, on);
        document.documentElement.addEventListener('pointerleave', () => { free(); panes.forEach(p => p.style.setProperty('--lit', 0)); }, on);
    }
    return () => {
        off.abort(); size.disconnect(); lens.remove(); if (here && here !== hadCurrent) here.removeAttribute('aria-current');
        panes.forEach(p => { p.classList.remove('glass', 'bend', 'dark'); p.removeAttribute('style'); }); document.querySelectorAll('.pull').forEach(b => { b.classList.remove('pull'); b.style.translate = ''; }); nav.querySelector('.solid')?.classList.remove('solid');
    };
}
