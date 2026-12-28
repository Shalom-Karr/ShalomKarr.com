// What the pages share: pictures that fit, move only while seen, and grow into the page they open.
import { $, $$, day, esc, postURL, still } from './core.js';
import { CAR, fit, footer, paint, picture } from './scenes.js';

export const long = t => t.length > 68 ? ' class="long most"' : t.length > 40 ? ' class="long"' : '';
export const facts = p => `<p class="when"><time datetime="${esc(p.created_at)}">${day(p.created_at)}</time><span>${p.minutes} min read</span></p>`;
const size = new ResizeObserver(l => l.forEach(e => fit(e.target, e.target.closest('.win'))));
const seen = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('live', e.isIntersecting && !still)));
// Any .pic added to the page is fitted to its box; those with `alive` also move while they are on screen.
export const watch = (el, alive = true) => $$('.pic', el).forEach(p => { fit(p, p.closest('.win')); size.observe(p); if (alive) seen.observe(p); });

export const tile = p => `<article class="tile" style="${paint(p.pal)}"><div class="win" data-slug="${esc(p.slug)}"></div><h3><a href="${postURL(p.slug)}" data-post>${esc(p.name)}</a></h3><p>${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}, ${p.minutes} min</p></article>`;
// Small pictures are drawn as they come near, and stand still.
export function lazy(root, posts, scroller = null) {
    const by = Object.fromEntries(posts.map(p => [p.slug, p]));
    lazy.o?.disconnect();
    const o = lazy.o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); show(e.target); } }), { root: scroller, rootMargin: '500px' });
    const show = w => { if (!w.firstChild) { w.innerHTML = picture(by[w.dataset.slug]); watch(w, false); } };
    $$('.win', root).forEach((w, i) => i < 6 ? show(w) : o.observe(w));
    return show;
}

// Opening a post. Browsers that carry an element from page to page do the growing; for the others a copy grows first.
const carries = 'onpagereveal' in window && window.CSS?.supports('view-transition-name', 'a');
document.addEventListener('click', e => {
    const a = e.target.closest('[data-post]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || still) return;
    const pic = $('.pic', a.closest('.tile,.scene,.next')); if (!pic) return;
    if (carries) { $$('.pic').forEach(p => { p.style.viewTransitionName = p === pic ? 'scene' : 'none'; }); return; }
    if (a.closest('.scene')) return;
    e.preventDefault();
    const r = pic.getBoundingClientRect(), c = pic.cloneNode(true);
    Object.assign(c.style, { position: 'fixed', inset: 'auto', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 80, transformOrigin: '0 0' });
    document.body.append(c);
    c.animate({ transform: ['none', `translate(${-r.left}px,${-r.top}px) scale(${innerWidth / r.width},${innerHeight * .8 / r.height})`] }, { duration: 420, easing: 'cubic-bezier(.3,.1,.1,1)', fill: 'forwards' }).finished.then(() => { location.href = a.href; });
    addEventListener('pageshow', () => c.remove(), { once: true });
});

// Things in a big picture lean a little toward the pointer.
export function lean(el, set) {
    if (still || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, id = 0;
    const go = () => { x += (tx - x) * .08; y += (ty - y) * .08; set(x, y); id = Math.abs(tx - x) + Math.abs(ty - y) > .004 ? requestAnimationFrame(go) : 0; };
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; id ||= requestAnimationFrame(go); });
    el.addEventListener('pointerleave', () => { tx = ty = 0; id ||= requestAnimationFrame(go); });
}
export const slide = (pic, x, y) => { const [b, f] = $$('.plane', pic); if (f) { b.style.transform = `translate3d(${x * .35}px,${y * .35}px,0)`; f.style.transform = `translate3d(${x}px,${y}px,0)`; } };

$$('.road').forEach(r => r.insertAdjacentHTML('beforeend', CAR));
const end = $('[data-foot]'); if (end) { end.innerHTML = footer(); watch(end); }
$('#menu')?.addEventListener('click', e => { if (e.target.closest('a')) $('#menu').hidePopover?.(); });
