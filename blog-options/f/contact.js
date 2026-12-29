import { $, cut, GO, shortcuts, toast } from './core.js';
const h1 = $('[data-cut]'); h1.setAttribute('aria-label', h1.textContent); h1.innerHTML = `<span aria-hidden="true">${cut(h1.textContent)}</span>`;
shortcuts([...GO, ['?', 'Show this list']], {});

const form = $('#contact-form'), parcel = $('[data-parcel]'), next = $('[data-next]'), status = $('#contact-status'), f = n => form.elements['contact-' + n];
const good = n => Boolean(f(n).value.trim()) && f(n).validity.valid;
function tie() {
    const n = good('name'), e = good('email'), m = good('message');
    parcel.classList.toggle('named', n); parcel.classList.toggle('posted', e); parcel.classList.toggle('bowed', n && e && m); parcel.classList.toggle('stamped', Boolean(f('subject').value.trim()));
    next.textContent = !n ? 'Your name puts the first string on.' : !e ? 'Your email puts the second string on.' : !m ? 'Now put something inside.' : 'Tied. It’s ready to go.';
}
form.addEventListener('input', e => { tie(); parcel.classList.remove('marked'); status.textContent = ''; if (e.target.hasAttribute('aria-invalid') && good(e.target.name.slice(8))) e.target.removeAttribute('aria-invalid'); });
form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = ['name', 'email', 'message'].filter(n => { const ok = good(n); if (ok) f(n).removeAttribute('aria-invalid'); else f(n).setAttribute('aria-invalid', 'true'); return !ok; });
    if (bad.length) { status.textContent = bad[0] === 'email' && f('email').value ? 'That email address doesn’t look right. Please check it.' : `The parcel still needs your ${bad.join(' and your ').replace(/your (.*) and your (.*) and your/, 'your $1, your $2 and your')}.`; f(bad[0]).focus(); return; }
    // This preview never sends. The same words can go by email instead.
    parcel.classList.add('marked'); toast('Tied up, but not sent. This is a preview.');
    const a = document.createElement('a'); a.textContent = 'Send it from your own email instead';
    a.href = `mailto:shalomkarr@gmail.com?subject=${encodeURIComponent(f('subject').value || 'Hello from ' + f('name').value)}&body=${encodeURIComponent(f('message').value + '\n\n' + f('name').value)}`;
    status.replaceChildren('This is a preview of the page, so your message was not sent. ', a);
});
tie();
