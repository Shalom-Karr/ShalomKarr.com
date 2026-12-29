// The bold style: a turning ring of site pictures that unrolls into a row as you scroll.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const WINDOWS = { 1: 'news', 4: 'handy', 6: 'music', 8: 'shul' }; // letters of "Shalom Karr" that show a site

export function words(el) {
    const text = el.textContent; el.setAttribute('aria-label', text);
    el.replaceChildren(...text.trim().split(/\s+/).flatMap((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.ariaHidden = 'true'; s.style.setProperty('--i', i); s.textContent = w; return [s, ' ']; }));
}

export function start({ stage, stops }) {
    const h1 = stage.querySelector('h1'), cards = stops.slice(1), n = cards.length, lift = [-26, 34, -8, 46, 12, -34, 28];
    const name = h1.textContent; h1.setAttribute('aria-label', name);
    let at = 0; const letter = c => { const i = at++, s = document.createElement('span'); s.ariaHidden = 'true'; s.textContent = c; s.style.setProperty('--i', i); if (WINDOWS[i]) { s.className = 'win'; s.style.backgroundImage = `url(/img/work/${WINDOWS[i]}-700.webp)`; } return s; };
    h1.replaceChildren(...name.split(' ').map(w => { const b = document.createElement('b'); b.append(...[...w].map(letter)); return b; }));
    for (const c of cards) {
        const pic = c.querySelector('.shot') || Object.assign(document.createElement('div'), { className: 'shot flat', ariaHidden: 'true', textContent: c.querySelector('h2').textContent });
        const say = document.createElement('div'); say.className = 'say'; say.append(...[...c.children].filter(x => x !== pic)); c.append(pic, say);
        c.querySelector('img')?.setAttribute('loading', 'eager');
    }
    if (!still) {
        const seen = new IntersectionObserver(e => e.forEach(x => x.target.classList.toggle('in', x.isIntersecting || x.boundingClientRect.top < 0)), { rootMargin: '0px 0px -12% 0px' });
        document.querySelectorAll('main > section:not(.street) > h2, .about h2, .hire h2').forEach(h => { words(h); h.classList.add('blur'); seen.observe(h); });
    }

    let want = 0, f = 0, W = 0, H = 0, w = 0, ring = 0.5, running = false, last = 0, turn = 0, seenStage = true;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; ring = W < 821 ? 0.62 : 0.46; w = Math.min(W * (W < 821 ? 0.78 : 0.5), H * (W < 821 ? 0.6 : 0.82), 760); stage.style.setProperty('--w', w + 'px'); draw(); };
    function draw() {
        const k = 1 - smooth((f - 0.25) / 0.7), small = 1 - smooth(f / 0.8) * 0.999, gap = w * 1.09, R = n * gap / (2 * Math.PI), at = f - 1; // k: 1 is a closed ring, 0 is a straight row
        stage.style.setProperty('--k', k.toFixed(3)); stage.classList.toggle('dark', k < 0.5);
        cards.forEach((c, i) => {
            let s = i - (k > 0.02 ? mix(at < 0 ? 0 : at, at + turn, k) : at);
            if (k > 0.12) s = ((s % n) + n * 1.5) % n - n / 2;
            const a = s * gap / R * k, x = k > 0.001 ? R / k * Math.sin(a) : s * gap, z = k > 0.001 ? R / k * (Math.cos(a) - 1) : 0, near = Math.max(0, 1 - Math.abs(s));
            const back = Math.cos(a) < 0;
            c.style.transform = `translate3d(${(x * mix(1, ring, small)).toFixed(1)}px,${((1 - k) * lift[i % 7] * (1 - near)).toFixed(1)}px,${(z * mix(1, ring, small)).toFixed(1)}px) rotateY(${a.toFixed(4)}rad) scale(${(mix(1, ring, small) - (1 - k) * (1 - near) * 0.16).toFixed(3)})`;
            c.style.setProperty('--dim', (back ? 0.5 : k > 0 ? 0 : (1 - near) * 0.35).toFixed(2));
            c.style.visibility = Math.abs(x) > W * 1.4 && k < 0.12 ? 'hidden' : 'visible';
            c.classList.toggle('talk', k < 0.12 && Math.abs(s) < 0.5);
        });
    }
    function loop(now) {
        if (!running) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now; f = mix(f, want, 1 - Math.exp(-dt * 7)); turn += dt * 0.42; draw(); requestAnimationFrame(loop);
    }
    const go = () => { const on = seenStage && !document.hidden && !still; if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) running = false; };
    new ResizeObserver(size).observe(stage); new IntersectionObserver(e => { seenStage = e[0].isIntersecting; go(); }).observe(stage); document.addEventListener('visibilitychange', go);
    size(); go();
    return { drive(v) { want = v; if (still) { f = Math.round(v); draw(); } } };
}
