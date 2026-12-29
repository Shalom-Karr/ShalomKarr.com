/**
 * A real magnifying glass for any page.
 *
 *   import { magnifier } from '/styles/magnifier.js';
 *   const remove = magnifier({ root: document.body, button });
 *
 * `button` picks the glass up and puts it back. The glass can go anywhere inside `root` (the whole page if left out).
 * It follows the mouse, a finger or the arrow keys, and shows a live, silent copy of the page, so words stay sharp.
 * The page may set --magnifier-bottom to lift the controls above a bar of its own.
 * It cannot enlarge: pages inside the page (iframes), playing video (only its cover picture), custom elements with
 * a shadow root, drawings that WebGL clears, hover effects, and the browser's own windows. Printing leaves it out.
 */
const KEY = 'magnifier_zoom', ZOOMS = [1.5, 2, 3], PRESSABLE = 'a[href],button,input,select,textarea,summary,label,[role=button],[role=option]';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));

/** The drawing of the glass. The clear part has a radius of 100 units around the middle. */
export const glassArt = (tilt = -42) => `<svg class="glass-art" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false" style="overflow:visible">
<defs>
<linearGradient id="mg-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset=".2" stop-color="#e3b650"/><stop offset=".42" stop-color="#8f5d14"/><stop offset=".6" stop-color="#f4d988"/><stop offset=".78" stop-color="#b57c24"/><stop offset="1" stop-color="#6d430c"/></linearGradient>
<linearGradient id="mg-collar"><stop offset="0" stop-color="#6d430c"/><stop offset=".28" stop-color="#fff0b8"/><stop offset=".5" stop-color="#d9a640"/><stop offset=".8" stop-color="#8f5d14"/><stop offset="1" stop-color="#5a3608"/></linearGradient>
<linearGradient id="mg-wood"><stop offset="0" stop-color="#1d070d"/><stop offset=".22" stop-color="#7a2a33"/><stop offset=".33" stop-color="#d08a7e"/><stop offset=".42" stop-color="#8a323a"/><stop offset=".75" stop-color="#421019"/><stop offset="1" stop-color="#170509"/></linearGradient>
<radialGradient id="mg-edge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset=".84" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".34"/><stop offset=".965" stop-color="#3a2030" stop-opacity=".16"/><stop offset="1" stop-color="#1d0a16" stop-opacity=".5"/></radialGradient>
</defs>
<g transform="rotate(${tilt})">
<path d="M-9 109h18l3 19h-24z" fill="url(#mg-collar)"/><path d="M-13 127h26l-1 10h-24z" fill="url(#mg-collar)"/>
<path d="M-11 137h22c2 14 8 26 8 48 0 20-6 34-7 45h-24c-1-11-7-25-7-45 0-22 6-34 8-48z" fill="url(#mg-wood)"/>
<path d="M-12.500 229h25l1 7c0 7-6 11-13.500 11s-13.500-4-13.500-11z" fill="url(#mg-collar)"/>
<path d="M-10.500 143h21M-12 222h24" stroke="#e3b650" stroke-width="1.600"/>
</g>
<circle r="100" fill="url(#mg-edge)"/>
<path d="M-83 -30A88 88 0 0 1 -42 -77" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>
<path d="M80 38A88 88 0 0 1 58 66" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3.500" stroke-linecap="round"/>
<circle r="105.500" fill="none" stroke="url(#mg-brass)" stroke-width="12"/>
<circle r="111.500" fill="none" stroke="#4d2f08" stroke-width="1.200"/><circle r="99.800" fill="none" stroke="#3d2405" stroke-width="1.600"/>
<circle r="107.500" fill="none" stroke="#fff8dc" stroke-opacity=".55" stroke-width="1.400"/>
</svg>`;

const CSS = `:host{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;overflow:hidden!important;pointer-events:none!important;z-index:2147483647;font-size:20px;line-height:1.2;text-align:left}
*{box-sizing:border-box}
.lens{position:absolute;left:0;top:0;transform-origin:50% 50%}
.lens:before{content:"";position:absolute;inset:-6%;border-radius:50%;box-shadow:0 26px 44px #14060f66,0 6px 12px #14060f4d}
.see{position:absolute;inset:0;overflow:hidden;border-radius:50%;clip-path:circle(50%);-webkit-mask:radial-gradient(circle closest-side,#000 99.6%,#0000);mask:radial-gradient(circle closest-side,#000 99.6%,#0000);background:#fff}
iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;opacity:0;pointer-events:none}.ready iframe{opacity:1}
.glass-art{position:absolute;inset:0;width:100%;height:100%}
.bar{position:absolute;left:50%;bottom:var(--magnifier-bottom,12px);transform:translateX(-50%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;width:max-content;max-width:calc(100% - 12px);padding:10px;border:2px solid #f3c352;border-radius:16px;background:#2a0f25;color:#fff;pointer-events:auto;box-shadow:0 8px 28px #14060f73}
.how{margin:0;padding:0 8px;font-weight:600;max-width:17em}
button{min-width:62px;min-height:60px;margin:0;padding:0 12px;border:2px solid #fff;border-radius:10px;background:none;color:#fff;font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation}
button[aria-pressed=true]{background:#f3c352;border-color:#f3c352;color:#2a0f25}
button:focus-visible{outline:4px solid #fff;outline-offset:3px}
.status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}
@media(max-width:760px){.how{flex:1 0 100%;max-width:none;text-align:center;font-size:18px}.bar{padding:8px 6px}}
@media(max-height:460px){.how{display:none}}
@media print{:host{display:none!important}}`;

const EMPTY = /^(SCRIPT|NOSCRIPT|IFRAME|OBJECT|EMBED|TEMPLATE|AUDIO)$/i;

/** Keeps a silent copy of this page inside `frame`, in step with every change. `skip` is the glass itself. */
function mirror(frame, skip, changed) {
    const doc = frame.contentDocument, twins = new WeakMap(), sees = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && sharpen(e.target)));
    twins.set(document.documentElement, doc.documentElement);

    function sharpen(img) { // fetch the largest version once a picture is on screen, and swap it in when it is ready
        sees.unobserve(img);
        const big = new Image();
        big.onload = () => { const c = twins.get(img); if (c) c.src = big.currentSrc || big.src; };
        big.sizes = '3000px'; big.srcset = img.srcset;
    }
    function tidy(n, c) {
        for (const { name } of [...c.attributes]) if (/^(on|autofocus$|autoplay$|nonce$)/i.test(name)) c.removeAttribute(name);
        const tag = n.nodeName.toUpperCase();
        if (EMPTY.test(tag)) ['src', 'srcdoc', 'data', 'type'].forEach(a => c.removeAttribute(a));
        else if (tag === 'LINK') { if (!/\bstylesheet\b/i.test(n.rel)) c.removeAttribute('href'); }
        else if (tag === 'META') c.removeAttribute('http-equiv');
        else if (tag === 'VIDEO') c.removeAttribute('src');
        else if (tag === 'SOURCE') { c.removeAttribute('srcset'); c.removeAttribute('src'); }
        else if (tag === 'IMG') {
            ['srcset', 'sizes', 'loading'].forEach(a => c.removeAttribute(a));
            if (n.currentSrc) c.src = n.currentSrc; else c.removeAttribute('src');
            if (n.srcset) sees.observe(n);
        }
        else if (tag === 'CANVAS') { try { c.getContext('2d').drawImage(n, 0, 0); } catch { /* an empty or protected drawing */ } }
        else if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && n.type !== 'file') { c.value = n.value; if ('checked' in n) c.checked = n.checked; }
    }
    function copy(n) {
        if (n === skip || n.nodeType === 8) return null;
        const c = doc.importNode(n, false);
        twins.set(n, c);
        if (n.nodeType === 1) { if (!EMPTY.test(n.nodeName)) children(n); tidy(n, c); }
        return c;
    }
    function children(n) {
        const c = twins.get(n);
        let at = c.firstChild;
        for (const k of n.childNodes) {
            const t = twins.get(k) || copy(k);
            if (!t) continue;
            if (t === at) at = at.nextSibling; else c.insertBefore(t, at);
        }
        while (at) { const next = at.nextSibling; at.remove(); at = next; }
    }
    function forget(n) { twins.delete(n); n.childNodes.forEach(forget); }
    function dialogs(n) { // a dialog over the page must be over the copy too, and under the glass
        const c = twins.get(n); if (!c) return;
        if (n.open && n.matches(':modal')) { const was = document.activeElement; c.close(); c.showModal(); if (document.activeElement !== was) was.focus({ preventScroll: true }); try { skip.hidePopover(); skip.showPopover(); } catch { /* no popovers here */ } }
        else if (!n.open && c.matches(':modal')) c.close();
    }
    const attributes = (n, c) => {
        if (EMPTY.test(n.nodeName)) return; // a script in the copy must never get its address back
        for (const { name } of [...c.attributes]) if (!n.hasAttribute(name)) c.removeAttribute(name);
        for (const a of n.attributes) if (c.getAttribute(a.name) !== a.value && !(n.nodeName === 'DIALOG' && a.name === 'open' && n.matches(':modal'))) c.setAttributeNS(a.namespaceURI, a.name, a.value);
        tidy(n, c);
    };
    const watch = new MutationObserver(list => {
        for (const r of list) r.removedNodes.forEach(forget);
        for (const r of list) {
            const n = r.target, c = twins.get(n);
            if (!c) continue;
            if (r.type === 'characterData') c.data = n.data;
            else if (r.type === 'childList') { if (!EMPTY.test(n.nodeName)) children(n); }
            else { attributes(n, c); if (n.nodeName === 'DIALOG') dialogs(n); }
        }
        focusRing(); changed();
    });
    let ring;
    function focusRing() { // the browser draws its focus ring only on the real page
        const n = document.activeElement, show = n && n !== document.body && n.matches(':focus-visible');
        if (ring && (ring !== n || !show)) { const c = twins.get(ring); if (c) attributes(ring, c); ring = null; }
        const c = show && twins.get(n);
        if (c) { const s = getComputedStyle(n); ring = n; c.style.outline = `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`; c.style.outlineOffset = s.outlineOffset; }
    }
    const typed = e => { const c = twins.get(e.target); if (c && e.target.nodeType === 1) { tidy(e.target, c); if (e.target.type === 'radio') document.getElementsByName(e.target.name).forEach(r => twins.get(r) && tidy(r, twins.get(r))); changed(); } };
    const loaded = e => { const c = twins.get(e.target); if (c && e.target.nodeName === 'IMG') { tidy(e.target, c); changed(); } };
    const scrolled = e => { const n = e.target, c = n !== document && twins.get(n); if (c) c.scrollTo({ left: n.scrollLeft, top: n.scrollTop, behavior: 'instant' }); changed(); };
    const heard = [['input', typed], ['change', typed], ['load', loaded], ['scroll', scrolled], ['focusin', () => { focusRing(); changed(); }], ['focusout', () => setTimeout(focusRing)]];

    attributes(document.documentElement, doc.documentElement);
    children(document.documentElement);
    watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    heard.forEach(([t, f]) => document.addEventListener(t, f, true));
    doc.addEventListener('load', changed, true);
    const ready = Promise.race([Promise.all([...doc.querySelectorAll('link[rel~=stylesheet][href]')].map(l => l.sheet || new Promise(ok => { l.addEventListener('load', ok); l.addEventListener('error', ok); }))), new Promise(ok => setTimeout(ok, 4000))]).then(() => {
        document.querySelectorAll('body *').forEach(n => { if (n.scrollTop || n.scrollLeft) scrolled({ target: n }); });
        document.querySelectorAll('dialog[open]').forEach(dialogs); focusRing();
        doc.fonts?.ready.then(changed);
    });
    return {
        ready, twins,
        sync() { frame.contentWindow.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' }); },
        stop() { watch.disconnect(); sees.disconnect(); heard.forEach(([t, f]) => document.removeEventListener(t, f, true)); },
    };
}

/** Takes the glass out. Returns a function that puts it back. */
function takeOut(root, button, event, done) {
    const host = document.createElement('div'), sh = host.attachShadow({ mode: 'open' });
    host.className = 'magnifier'; host.popover = 'manual';
    let zoom = 2; try { zoom = ZOOMS.find(z => z === Number(localStorage.getItem(KEY))) || 2; } catch { /* storage blocked */ }
    const finger = event.pointerType ? event.pointerType !== 'mouse' : matchMedia('(hover: none)').matches;
    const keys = event.detail === 0;
    sh.innerHTML = `<style>${CSS}</style><div class="lens"><div class="see"><iframe inert aria-hidden="true" tabindex="-1" title="Enlarged copy of this page" srcdoc="<!DOCTYPE html>"></iframe></div>${glassArt(finger ? 0 : -42)}</div>
<div class="bar" role="group" aria-label="Magnifying glass"><p class="how">${finger ? 'Slide the glass by its handle.' : 'Move the mouse, or press the arrow keys.'}</p>${ZOOMS.map(z => `<button type="button" data-z="${z}" aria-label="${z} times bigger">${z}×</button>`).join('')}<button type="button" class="back">Put it back</button></div><p class="status" role="status"></p>`;
    document.body.append(host);
    try { host.showPopover(); } catch { host.removeAttribute('popover'); }
    const $ = s => sh.querySelector(s), lens = $('.lens'), see = $('.see'), frame = $('iframe'), bar = $('.bar');
    host.style.fontFamily = getComputedStyle(document.body).fontFamily;

    let R, cx, cy, small = 1, copy, queued = 0, grab = null, tab = false, byFinger = finger, dead = false;
    const HANDLE = 0.95; // how far below the glass a finger holds it, as a share of its radius
    const size = () => {
        R = Math.round(clamp(Math.min(innerWidth * 0.3, innerHeight * 0.27), 84, 190));
        lens.style.width = lens.style.height = R * 2 + 'px';
        frame.style.width = innerWidth + 'px'; frame.style.height = innerHeight + 'px';
    };
    function paint() {
        queued = 0; if (dead) return;
        let ex = 0, ey = 0;
        if (copy) {
            copy.sync();
            const n = document.elementsFromPoint(clamp(cx, 0, innerWidth - 1), clamp(cy, 0, innerHeight - 1)).find(n => copy.twins.has(n));
            if (n) { const a = n.getBoundingClientRect(), b = copy.twins.get(n).getBoundingClientRect(); if (b.width) { ex = b.left - a.left; ey = b.top - a.top; } } // cancels any difference between page and copy
        }
        lens.style.transform = `translate(${cx - R}px,${cy - R}px) scale(${small})`;
        frame.style.transform = `translate(${R - (cx + ex) * zoom}px,${R - (cy + ey) * zoom}px) scale(${zoom})`;
    }
    const later = () => { queued ||= requestAnimationFrame(paint); };
    let easing;
    function move(x, y, ease) {
        const r = root.getBoundingClientRect();
        cx = clamp(x, Math.max(0, r.left), Math.min(innerWidth, r.right)); cy = clamp(y, Math.max(0, r.top), Math.min(innerHeight, r.bottom));
        clearTimeout(easing);
        sh.querySelectorAll('.lens,iframe').forEach(n => { n.style.transition = ease && !still() ? 'transform .16s linear,opacity .2s' : ''; });
        if (ease) easing = setTimeout(() => sh.querySelectorAll('.lens,iframe').forEach(n => { n.style.transition = ''; }), 200);
        later();
    }
    function setZoom(z) {
        zoom = z; try { localStorage.setItem(KEY, z); } catch { /* storage blocked */ }
        sh.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.z) === z));
        later();
    }
    const over = (x, y) => Math.hypot(x - cx, y - cy) < R * 1.12 || (Math.abs(x - cx) < 44 && y > cy && y < cy + R * 2.6);
    const press = (x, y) => { // a tap on the glass presses what is seen there, a tap on the handle what is under it
        const z = Math.hypot(x - cx, y - cy) < R ? zoom : 1, n = document.elementFromPoint(cx + (x - cx) / z, cy + (y - cy) / z)?.closest(PRESSABLE);
        if (n) { n.focus({ preventScroll: true }); n.click(); }
    };
    const on = {
        pointermove(e) { byFinger = e.pointerType !== 'mouse'; tab = false; if (!byFinger) move(e.clientX, e.clientY); },
        pointerdown(e) { byFinger = e.pointerType !== 'mouse'; tab = false; },
        touchstart(e) {
            const t = e.touches[0];
            if (e.touches.length > 1) { grab = null; return; }
            if (e.target === host || !over(t.clientX, t.clientY)) return;
            const held = t.clientY - cy > R; // by the handle: keep the grip. On the glass: lift it clear of the hand once it moves
            grab = { x: t.clientX, y: t.clientY, dx: held ? t.clientX - cx : 0, dy: held ? t.clientY - cy : R * (1 + HANDLE), moved: false };
            e.preventDefault(); e.stopPropagation();
        },
        touchmove(e) {
            if (!grab) return;
            const t = e.touches[0]; e.preventDefault();
            if (!grab.moved && Math.hypot(t.clientX - grab.x, t.clientY - grab.y) < 14) return;
            const first = !grab.moved; grab.moved = true;
            const lift = grab.dy * Math.min(1, (innerHeight - t.clientY) / grab.dy); // near the bottom edge the glass comes down to meet the finger
            move(t.clientX - grab.dx, t.clientY - lift, first);
        },
        touchend(e) { if (grab && !grab.moved) { e.preventDefault(); press(grab.x, grab.y); } grab = null; },
        touchcancel() { grab = null; },
        click(e) { if (byFinger && e.detail && e.target !== host && !e.target.closest(PRESSABLE)) move(e.clientX, e.clientY, true); },
        keydown(e) {
            tab = e.key === 'Tab';
            if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { e.preventDefault(); back(); return; }
            if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable],[role=listbox],[role=slider]')) return;
            const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (d) {
                e.preventDefault();
                const step = R * 0.3, y = cy + d[1] * step, before = scrollY;
                if (d[1] && (y < R * 0.6 || y > innerHeight - R * 0.6)) scrollBy({ top: d[1] * step, behavior: 'instant' });
                move(cx + d[0] * step, scrollY === before ? y : cy, true);
            }
            const i = ZOOMS.indexOf(zoom) + ({ '+': 1, '=': 1, '-': -1 }[e.key] || 0);
            if (ZOOMS[i] && ZOOMS[i] !== zoom) setZoom(ZOOMS[i]);
        },
        focusin(e) { // with the Tab key the glass goes where the keyboard is
            if (!tab || e.target === host) return;
            requestAnimationFrame(() => { const r = e.target.getBoundingClientRect(); move(r.width * zoom < R * 1.7 ? r.left + r.width / 2 : r.left + R * 0.85 / zoom, r.top + Math.min(r.height / 2, R / zoom), true); });
        },
    };
    const listen = way => { for (const [t, f] of Object.entries(on)) document[way](t, f, { capture: true, passive: false }); window[way]('resize', resized); window[way]('scroll', later, { passive: true }); };
    function resized() { size(); move(cx, cy); }
    const grown = new ResizeObserver(later);

    function back(quick) {
        if (dead) return; dead = true;
        const inside = sh.activeElement;
        listen('removeEventListener'); grown.disconnect(); copy?.stop(); cancelAnimationFrame(queued);
        document.body.style.paddingBottom = pad;
        done();
        if (inside && !quick) button.focus({ preventScroll: true });
        bar.remove();
        const b = button.getBoundingClientRect();
        if (quick || still() || !b.width) return host.remove();
        lens.style.transition = 'transform .24s ease-in,opacity .24s ease-in';
        lens.style.transform = `translate(${b.left + b.width / 2 - R}px,${b.top + b.height / 2 - R}px) scale(.3)`; lens.style.opacity = 0;
        setTimeout(() => host.remove(), 260);
    }

    size();
    const b = button.getBoundingClientRect(), pad = document.body.style.paddingBottom;
    cx = b.left + b.width / 2; cy = b.top + b.height / 2; small = still() ? 1 : 0.3; paint();
    requestAnimationFrame(() => { small = 1; if (keys || finger) move(innerWidth / 2, innerHeight * 0.4, true); else move(event.clientX, event.clientY, true); });
    document.body.style.paddingBottom = `calc(${getComputedStyle(document.body).paddingBottom} + ${bar.offsetHeight + 16}px)`; // so the controls never hide the end of the page
    setZoom(zoom); listen('addEventListener'); grown.observe(document.documentElement);
    bar.addEventListener('click', e => { const t = e.target.closest('button'); if (t?.dataset.z) setZoom(Number(t.dataset.z)); else if (t) back(); });
    if (keys) sh.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    setTimeout(() => { $('.status').textContent = 'The magnifying glass is out. Press Escape to put it back.'; }, 100);

    const begin = () => {
        if (dead || copy || !frame.contentDocument?.doctype) return;
        copy = mirror(frame, host, later);
        copy.ready.then(() => { if (!dead) { see.style.background = getComputedStyle(document.body).backgroundColor; lens.classList.add('ready'); later(); } });
    };
    frame.addEventListener('load', begin); if (frame.contentDocument?.URL === 'about:srcdoc') begin();
    return back;
}

export function magnifier({ root = document.body, button }) {
    let back = null;
    const press = e => {
        if (back) return back();
        button.setAttribute('aria-pressed', 'true');
        back = takeOut(root, button, e, () => { back = null; button.setAttribute('aria-pressed', 'false'); });
    };
    button.addEventListener('click', press); button.setAttribute('aria-pressed', 'false');
    return () => { back?.(true); button.removeEventListener('click', press); button.removeAttribute('aria-pressed'); };
}
