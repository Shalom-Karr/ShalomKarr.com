export * from './cast.js';

// Pointing at a cover turns its objects: nine drawn views, loaded the first time they are needed.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), sheets = {};
const sheet = o => sheets[o] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i.src); i.onerror = () => ok(''); i.src = `/blog/g/art/${o}-t.webp`; });
const frame = (el, f) => { el.style.backgroundPositionX = f * 12.5 + '%'; el.dataset.f = f; };
async function ready(ob) {
    if (ob.dataset.t) return; ob.dataset.t = 1;
    if (ob.offsetWidth * devicePixelRatio > 620) return;
    const src = await sheet(ob.dataset.o); if (!src) return;
    const i = document.createElement('i'); i.className = 'turn'; i.style.backgroundImage = `url(${src})`; frame(i, 4); ob.append(i); ob.classList.add('turning');
}
function look(host, mx, my) {
    host.querySelectorAll('.ob').forEach((ob, i) => { ob.style.setProperty('--mx', mx); ob.style.setProperty('--my', my); ready(ob); const t = ob.querySelector('.turn'); if (t) frame(t, Math.max(0, Math.min(8, Math.round(4 + mx * 4.4)))); });
}
export function liveCovers(root = document) {
    if (calm.matches || !matchMedia('(hover:hover)').matches) return;
    let on = null, back = 0;
    root.addEventListener('pointermove', e => {
        const h = e.target.closest?.('[data-live]');
        if (on && h !== on) { rest(on); on = null; }
        if (!h) return; on = h; clearInterval(back);
        const b = h.getBoundingClientRect(); look(h, ((e.clientX - b.left) / b.width - .5) * 2, ((e.clientY - b.top) / b.height - .5) * 2);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { if (on) rest(on); on = null; });
    function rest(h) {
        h.querySelectorAll('.ob').forEach(o => { o.style.setProperty('--mx', 0); o.style.setProperty('--my', 0); });
        const go = setInterval(() => { let busy = false; h.querySelectorAll('.turn').forEach(t => { const f = +t.dataset.f; if (f !== 4) { busy = true; frame(t, f + Math.sign(4 - f)); } }); if (!busy) clearInterval(go); }, 45); back = go;
    }
}
