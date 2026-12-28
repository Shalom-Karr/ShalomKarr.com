// "Studio" style: real captures of the sites stand in depth, and scrolling moves the camera past them.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
// Height of each capture while it waits behind the front one: above, below, above...
const LIFT = [-0.2, 0.2, -0.09, 0.27, -0.27, 0.1];

export function start({ stage, stops, place, goTo }) {
    const off = new AbortController(), on = { signal: off.signal }, made = [], last = stops.length - 1;
    const plate = stop => {
        const p = document.createElement('div');
        p.className = 'shot plate-shot'; p.setAttribute('aria-hidden', 'true');
        p.textContent = stop.classList.contains('end') ? 'Your project' : stop.querySelector('h2').textContent;
        stop.append(p); made.push(p);
        return p;
    };
    const shots = stops.slice(1).map((stop, n) => {
        const shot = stop.querySelector('.shot'), img = shot?.querySelector('img');
        if (!img) return plate(stop);
        img.loading = n < 3 ? 'eager' : 'lazy';
        img.addEventListener('error', () => { shot.hidden = true; shots[n] = plate(stop); draw(0); }, on);
        if (img.complete && !img.naturalWidth && img.currentSrc) queueMicrotask(() => { if (shots[n] === shot) { shot.hidden = true; shots[n] = plate(stop); } });
        return shot;
    });

    let cam = place(), px = 0, py = 0, mx = 0, my = 0, running = false, seen = true, before = 0, clock = 0;
    function draw(dt) {
        const raw = place(), i = Math.min(Math.floor(raw), last - 1), goal = still ? Math.round(raw) : i + ease((raw - i - 0.18) / 0.64);
        clock += dt;
        cam = still || !dt ? goal : mix(cam, goal, 1 - Math.exp(-dt * 5));
        mx = mix(mx, px, 0.05); my = mix(my, py, 0.05);
        const w = stage.clientWidth, h = stage.clientHeight, narrow = w <= 820, open = clamp(cam);
        stage.style.setProperty('--open', open.toFixed(3));
        shots.forEach((shot, n) => {
            const d = n + 1 - cam, hide = d < -0.6 || d > 4.6;
            shot.style.visibility = hide ? 'hidden' : 'visible';
            if (hide) return;
            const behind = clamp(d), size = 1 / (1 + Math.max(d, 0) * 0.5) * (d < 0 ? 1 - d * 0.7 : 1), sway = still ? 0 : Math.sin(clock * 0.42 + n * 1.9);
            const wide = Math.min(w * 0.58, h * 1.28), room = (narrow ? w * 0.88 : wide) * size / 2;
            // The left edge never crosses into the text column; what waits behind steps right, up and down.
            const x = narrow ? w * 0.5 + Math.max(0, d) * w * 0.05 * (n % 2 ? 1 : -1)
                : Math.max(w * mix(0.55, 0.405, open) + room, w * (0.705 + 0.045 * behind)) - Math.min(d, 0) * w * 0.12 + mx * -18 * (1 + behind);
            const y = h * (narrow ? mix(0.76, 0.34, open) : 0.5) + LIFT[n % LIFT.length] * behind * (narrow ? 0.34 : 0.72) * h + sway * (narrow ? 5 : 9) + my * -12;
            shot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) perspective(1600px) rotateY(${((narrow ? -2 : -7) + mx * 2).toFixed(2)}deg) rotateX(${(my * -1.4).toFixed(2)}deg) scale(${size.toFixed(4)})`;
            shot.style.zIndex = 40 - Math.round(d * 4);
            shot.style.opacity = d < 0 ? clamp(1 + d * 2.6) : 1;
            shot.style.setProperty('--haze', clamp((d - 0.15) * 0.2, 0, 0.8).toFixed(3));
        });
    }
    const loop = now => { if (!running) return; draw(Math.min(0.05, (now - before) / 1000)); before = now; requestAnimationFrame(loop); };
    function wake() {
        const go = seen && !document.hidden && !still && !off.signal.aborted;
        if (go && !running) { running = true; before = performance.now(); requestAnimationFrame(loop); } else if (!go) running = false;
    }
    const eye = new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); });
    eye.observe(stage);
    document.addEventListener('visibilitychange', wake, on);
    addEventListener('resize', () => draw(0), on);
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { ...on, passive: true });
    stage.addEventListener('click', e => {
        const n = shots.indexOf(e.target.closest('.shot')) + 1;
        if (!n) return;
        if (n === Math.round(place())) stops[n].querySelector('a.btn')?.click(); else goTo(n);
    }, on);
    draw(0); wake();
    return {
        drive() { if (!running) draw(0); },
        stop() { off.abort(); eye.disconnect(); running = false; stage.style.removeProperty('--open'); made.forEach(p => p.remove()); shots.forEach(s => s.removeAttribute('style')); stops.forEach(s => { const f = s.querySelector('.shot'); if (f) f.hidden = false; }); },
    };
}
