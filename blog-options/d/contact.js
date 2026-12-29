import { $, chrome, shortcuts, still } from './core.js';
import { INKS } from './covers.js';
import { N, backdrop, lampSVG, postboxSVG, weather } from './street.js';
import { bubble, car, dots, envelope, flip, l, laptop, man, o, p, r, robot, word, woman, at, town } from './kit.js';
chrome(); shortcuts([['g h', 'Go to the home page'], ['g a', 'Go to About'], ['?', 'Show this list']], {});
$('[data-back]').outerHTML = backdrop(); weather($('.fx'));
$('.box').innerHTML = lampSVG() + postboxSVG() + `<svg class="who" viewBox="0 0 80 150" aria-hidden="true">${man(44, 146, 1.300, '#a92430', { ...N, k: '#0f1738' }, { flip: -1, arm: 'M10-70q14 2 22-8' })}</svg>`;
const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
$('.stamp').innerHTML = `<svg viewBox="0 0 112 128" aria-hidden="true">${r(4, 4, 104, 120, '#fff', 0, 'stroke="#c9ccd8" stroke-width="6" stroke-dasharray="0 9" stroke-linecap="round"')}<svg x="13" y="13" style="overflow:hidden" width="86" height="102" viewBox="0 0 86 102">${r(0, 0, 86, 102, '#2d3f86')}${o(62, 24, 12, '#ffc93c')}${at(-20, 74, .42, town(0, '#101c46', '#ffcf6b'))}${r(0, 73, 86, 30, '#101c46')}${car(42, 90, .52, N)}</svg>${word(26, 32, '1', 17, '#fff', 'font-weight="800"')}<g fill="none" stroke="#17203f" stroke-width="2" opacity=".8" transform="rotate(-14 20 96)"><circle cx="10" cy="96" r="30"/><circle cx="10" cy="96" r="21"/></g><g transform="rotate(-14 20 96)">${word(10, 94, now.split(',')[0], 10.500, '#17203f', 'font-weight="800"')}${word(10, 106, now.split(', ')[1], 10.500, '#17203f', 'font-weight="800"')}</g></svg>`;

const k = { ...INKS.slate, k: '#1b1c22' }, pic = b => `<svg viewBox="0 0 104 104" aria-hidden="true">${b}</svg>`;
const ADS = { email: envelope(52, 54, 88, '#d8383c', k, -6, '#fff'), call: at(52, 50, .5, flip(0, 0, 1, '#2c5aa8', k, '#ffe7ad')), text: bubble(6, 10, 74, 48, '#ffc93c', 1, dots(37, 24, '#1b1c22', 5, 17)) + bubble(38, 50, 60, 38, '#1b1c22', -1), github: laptop(52, 86, .66, '#1b1c22', k, '#2f8a57', word(0, -30, '&lt;/&gt;', 40, '#fff', 'font-weight="800"')), forum: robot(30, 98, .62, '#2c5aa8', k) + bubble(46, 8, 54, 38, '#d8383c', -1, dots(27, 19, '#fff', 4, 12)), group: man(24, 100, .74, '#2f8a57', k) + woman(54, 100, .74, '#d8383c', k) + man(84, 100, .74, '#2c5aa8', k, { flip: -1 }) };
document.querySelectorAll('[data-ad]').forEach(e => { e.outerHTML = pic(ADS[e.dataset.ad]); });

// The letter goes into the postbox and comes back, because this preview never sends anything.
const f = $('#contact-form'), status = $('#contact-status'), b = $('button', f);
f.addEventListener('submit', async e => {
    e.preventDefault();
    const v = n => f.elements[n].value.trim();
    for (const n of ['from_name', 'from_email', 'message']) if (!v(n)) { status.textContent = `Please fill in ${{ from_name: 'your name', from_email: 'your email', message: 'your message' }[n]}.`; f.elements[n].focus(); return; }
    b.disabled = true; status.textContent = '';
    if (!still) {
        const a = f.getBoundingClientRect(), t = $('.postbox').getBoundingClientRect(), dx = t.left + t.width / 2 - a.left - a.width / 2, dy = t.top + t.height * .33 - a.top - a.height / 2;
        await f.animate([{ transform: 'none' }, { transform: 'rotateX(50deg) scale(.5,.34)', offset: .4 }, { transform: `translate(${dx}px,${dy - 60}px) scale(.13,.07) rotate(5deg)`, opacity: 1, offset: .85 }, { transform: `translate(${dx}px,${dy}px) scale(.11,.01)`, opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.5,0,.3,1)' }).finished;
        f.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' });
    }
    const mail = `mailto:shalomkarr@gmail.com?subject=${encodeURIComponent(v('subject') || 'Hello from ' + v('from_name'))}&body=${encodeURIComponent(v('message') + '\n\n' + v('from_name') + '\n' + v('from_email'))}`;
    status.innerHTML = 'This is a preview, so your letter wasn’t sent. Your words are still here. <a>Open it in your email app</a> to send it for real.'; $('a', status).href = mail;
    b.disabled = false; status.scrollIntoView({ block: 'nearest' });
});
