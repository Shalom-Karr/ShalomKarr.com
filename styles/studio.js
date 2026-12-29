// "Studio" style: real captures of the sites stand in depth, and scrolling moves the camera past them.
import { glass } from './glass.js';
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
            const y = h * (narrow ? mix(0.8, 0.34, open) : 0.5) + LIFT[n % LIFT.length] * behind * (narrow ? 0.34 : 0.72) * h + sway * (narrow ? 5 : 9) + my * -12;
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
    // Top left: the portrait sits in a ring that fills as you move down the page.
    const badge = document.querySelector('.plate'), name = badge.textContent.trim(), root = document.documentElement;
    badge.innerHTML = '<i></i><span><b></b><small>Websites, apps and Windows tools</small></span>'; badge.querySelector('b').textContent = name;
    const ring = () => badge.style.setProperty('--p', (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
    addEventListener('scroll', ring, { ...on, passive: true }); ring();
    const invite = document.createElement('p'); invite.className = 'invite'; invite.innerHTML = 'Or <a href="?style=street">drive down my street</a>. There’s a race.'; stops[0].append(invite);

    // Further down: each section has its own small entrance. Nothing is hidden unless this script runs.
    if (!still) {
        const watch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go-in'); watch.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
        const enter = (sel, kind) => document.querySelectorAll(sel).forEach((el, i) => { el.classList.add('wait', kind); el.style.setProperty('--k', i % 3); watch.observe(el); });
        document.querySelectorAll('main > section:not(.street) > h2, .about h2, .hire h2').forEach(h => {
            const text = h.textContent; h.setAttribute('aria-label', text);
            h.replaceChildren(...text.trim().split(/\s+/).flatMap((w, i) => { const s = document.createElement('span'); s.ariaHidden = 'true'; s.textContent = w; s.style.setProperty('--i', i); return [s, ' ']; }));
            h.classList.add('wait', 'focus-in'); watch.observe(h);
        });
        // Every tool as a dot on a globe the visitor can spin.
        const kit = document.querySelector('.kit'), icons = [...new Map([...kit.querySelectorAll('dd span:not(.nologo)')].map(s => [s.textContent.trim(), s.querySelector('svg')])).entries()];
        const globe = document.createElement('div'); globe.className = 'globe'; globe.ariaHidden = 'true';
        const pins = icons.map(([label, svg], i) => { const e = document.createElement('i'); e.append(svg.cloneNode(true)); e.dataset.name = label; globe.append(e); const y = 1 - 2 * (i + 0.5) / icons.length, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [e, Math.cos(a) * r, y, Math.sin(a) * r]; });
        kit.querySelector('dl').before(globe);
        let yaw = 0, tilt = -0.35, spin = 0.22, lean = 0, held = null, turning = false, was = 0;
        const roll = now => {
            if (!turning) return; const dt = Math.min(0.05, (now - was) / 1000); was = now;
            if (!held) { spin = mix(spin, 0.22, dt * 0.9); lean = mix(lean, 0, dt * 2); } yaw += spin * dt; tilt = clamp(tilt + lean * dt, -1.1, 1.1);
            const R = globe.clientWidth / 2 - 30, cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
            for (const [e, x, y, z] of pins) { const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * ct - Z * st, D = y * st + Z * ct, k = 0.62 + (D + 1) * 0.27; e.style.transform = `translate(${(X * R).toFixed(1)}px,${(Y * R).toFixed(1)}px) scale(${k.toFixed(3)})`; e.style.opacity = (0.22 + (D + 1) * 0.39).toFixed(2); e.style.zIndex = Math.round(D * 50) + 50; }
            requestAnimationFrame(roll);
        };
        const near = new IntersectionObserver(e => { const on = e[0].isIntersecting; if (on && !turning) { turning = true; was = performance.now(); requestAnimationFrame(roll); } else if (!on) turning = false; }); near.observe(globe);
        globe.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') globe.setPointerCapture(e.pointerId); }, on);
        addEventListener('pointermove', e => { if (!held) return; spin = clamp((e.clientX - held[0]) * 0.16, -5, 5); lean = e.pointerType === 'mouse' ? clamp((held[1] - e.clientY) * 0.12, -3, 3) : 0; held = [e.clientX, e.clientY]; }, { ...on, passive: true });
        for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = null; }, on);

        document.querySelectorAll('.all li').forEach(li => li.classList.add('unmask')); enter('.kit dl > div', 'line-up'); enter('.open li', 'draw'); enter('.blog li', 'draw'); enter('.ways a', 'slide'); enter('#contact-form > *', 'slide');
        document.querySelectorAll('.kit dd span').forEach(s => s.style.setProperty('--i', [...s.parentNode.children].indexOf(s)));
        document.querySelectorAll('.graph .lit').forEach(r => r.style.setProperty('--i', r.getAttribute('x') / 10));
        const face = document.querySelector('.about > img'), about = document.querySelector('.about');
        let asked = false;
        addEventListener('scroll', () => { if (asked) return; asked = true; requestAnimationFrame(() => { asked = false; const r = about.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && innerWidth > 820) face.style.transform = `translateY(${(r.top / innerHeight * 7).toFixed(2)}%) scale(1.09)`; }); }, { ...on, passive: true });
        // Project pictures lean towards the pointer.
        document.querySelector('.all').addEventListener('pointermove', e => {
            const img = e.pointerType === 'mouse' && e.target.closest('.all li a')?.querySelector('img'); if (!img) return;
            const r = img.getBoundingClientRect(); img.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg'); img.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2) + 'deg');
        }, on);
    }
    const plain = glass(document.querySelector('.top'));
    draw(0); wake();
    return {
        drive() { if (!running) draw(0); },
        stop() { off.abort(); plain(); eye.disconnect(); running = false; stage.style.removeProperty('--open'); made.forEach(p => p.remove()); shots.forEach(s => s.removeAttribute('style')); stops.forEach(s => { const f = s.querySelector('.shot'); if (f) f.hidden = false; }); },
    };
}
