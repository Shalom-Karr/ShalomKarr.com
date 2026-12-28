import { $, esc, still } from './core.js';
import { outside, paint, skyline } from './scenes.js';
import { watch } from './film.js';
import { C, G, L, R, T, car, cloud } from './props.js';

const desk = $('[data-desk]'), card = $('[data-card]'), form = $('[data-form]'), front = $('[data-front]'), done = $('[data-done]'), turn = $('[data-turn]');
desk.style.cssText = paint('aqua');
desk.insertAdjacentHTML('afterbegin', `<div class="pic" aria-hidden="true">${outside()}</div>`);

// The picture side: big letters over the lake, with his own work showing through the first and last.
const big = (t, x, y, s, f, r) => T(t, x + 9, y + 9, s, '#0c2b57', { 'font-weight': 900, transform: `rotate(${r} ${x} ${y})` }) + T(t, x, y, s, f, { 'font-weight': 900, stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke', 'stroke-linejoin': 'round', transform: `rotate(${r} ${x} ${y})` });
front.insertAdjacentHTML('afterbegin', `<div class="pic" role="img" aria-label="A postcard of Cleveland: the skyline over Lake Erie, a yellow car, and the words Greetings from Cleveland" style="${paint('sun')}"><svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">
${R(-400, -400, 1700, 1400, 0, 'w') + Array.from({ length: 14 }, (_, i) => `<path d="M450 330L${450 + Math.cos(i * .4488) * 1300} ${330 + Math.sin(i * .4488) * 1300}L${450 + Math.cos(i * .4488 + .2) * 1300} ${330 + Math.sin(i * .4488 + .2) * 1300}Z" fill="#fff" opacity=".35"/>`).join('') + C(450, 330, 150, '#fff6c8') + cloud(150, 90, .7, '#fff', '') + cloud(760, 110, .8, '#fff', '')
    + skyline(450, 372, .62, '#ff8a5c') + skyline(1050, 372, .5, '#ffab7d') + skyline(-130, 372, .5, '#ffab7d') + R(-400, 370, 1700, 900, 0, '#3f9fe0') + [390, 420, 455].map((y, i) => L(`M-400 ${y}` + 'q25 -12 50 0t50 0'.repeat(17), '#8fd0fb', 5, { opacity: .8 - i * .15 })).join('') + R(-400, 478, 1700, 900, 0, '#3d4669') + Array.from({ length: 20 }, (_, i) => R(-400 + i * 90, 522, 46, 6, 3, '#ffe9a8')).join('')
    + T('Greetings from', 450, 110, 58, '#0c2b57', { 'font-style': 'italic' }) + [...'CLEVELAND'].map((t, i) => big(t, 82 + i * 92, 262 - Math.sin(i / 8 * Math.PI) * 38, 142, ['#e8443a', '#1f5fd0', '#157a54', '#8a3fd0', '#ff7a1a', '#e2356a', '#1f5fd0', '#157a54', '#e8443a'][i], (i - 4) * 2.500)).join('') + car(230, 520, .82)}</svg></div>`);
watch(desk);

let over = false;
function side(picture, focus) {
    over = picture; card.classList.toggle('over', over); form.inert = over; front.inert = !over; $('span', turn).textContent = over ? 'Turn it over to write' : 'See the picture side';
    if (focus) setTimeout(() => (over ? done.hidden ? turn : done : $('#message')).focus({ preventScroll: true }), still ? 0 : 600);
}
turn.addEventListener('click', () => { done.hidden = true; side(!over); });
$('[data-again]').addEventListener('click', () => { done.hidden = true; side(false, true); });
// Nothing leaves this page: the preview only turns the card over and says so.
form.addEventListener('submit', e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(form));
    $('[data-mail]').href = `mailto:shalomkarr@gmail.com?subject=${encodeURIComponent(v.subject || 'Hello from ' + v.name)}&body=${encodeURIComponent(v.message + '\n\n' + v.name + '\n' + v.email)}`;
    done.hidden = false; side(true, true);
});
// The card arrives picture side up and turns over by itself, unless motion is off.
if (!still) { card.style.transition = 'none'; side(true); card.offsetWidth; card.style.transition = ''; const t = setTimeout(() => side(false), 1300); turn.addEventListener('click', () => clearTimeout(t), { once: true }); addEventListener('keydown', () => { clearTimeout(t); if (over && done.hidden) side(false); }, { once: true }); }
