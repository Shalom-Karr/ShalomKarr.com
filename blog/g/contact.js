import { $, $$, esc, still, sendMessage, SENT, FAILED, PREVIEW, track } from '../shared/core.js';
import { cover, paintSet, obj } from './cover.js';
import { dressPage } from './kit.js';

$$('[data-way]').forEach((a, i) => { a.style.cssText = paintSet(a.dataset.set); a.insertAdjacentHTML('afterbegin', cover({ slug: 'way' + i * 7, title: '', tags: [], cast: [a.dataset.way], set: a.dataset.set })); });
dressPage(); track();

const form = $('#contact-form'), f = form.elements, status = $('#contact-status'), button = $('.btn', form), log = $('[data-log]'), quicks = $('[data-quicks]'), say = $('[data-say]'), box = say.elements.a;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ASK = [
    { k: 'name', q: () => 'Hey! I’m Shalom. What’s your name?', hint: 'Type your name', auto: 'name', bad: v => !v && 'I didn’t catch that. What should I call you?' },
    { k: 'email', q: () => `Nice to meet you, ${f.name.value.split(' ')[0]}. Which email should I write back to?`, hint: 'you@example.com', auto: 'email', mode: 'email', bad: v => !EMAIL.test(v) && 'That doesn’t look like a full email address. Try again?' },
    { k: 'subject', q: () => 'What’s it about?', hint: 'Pick one, or type your own', quick: ['A project', 'A question about a post', 'A job', 'Just saying hi'], skip: true, bad: () => false },
    { k: 'message', q: () => 'Go ahead, tell me everything.', hint: 'Type your message', long: true, bad: v => !v && 'Just a line or two is plenty.' },
    { k: 'done', q: () => 'Here’s what I’ve got. Should I send it?', quick: ['Send it', 'Change something'], bad: () => false },
];
let at = 0, timer;
const bubble = (t, c = '') => { const p = document.createElement('p'); p.className = 'msg ' + c; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; return p; };
function ask(i, focus = true) {
    at = i; const a = ASK[i], d = bubble('•••', 'dots'); quicks.innerHTML = ''; clearTimeout(timer);
    timer = setTimeout(() => {
        d.remove(); if (a.k === 'done') bubble(`${f.name.value}\n${f.email.value}${f.subject.value ? '\n' + f.subject.value : ''}\n\n${f.message.value}`, 'mine'); bubble(a.q());
        quicks.innerHTML = [...(a.quick || []), ...(a.skip ? ['Skip'] : [])].map(t => `<button type="button" class="pill">${esc(t)}</button>`).join('');
        log.scrollTop = log.scrollHeight;
    }, still ? 0 : 480);
    say.hidden = a.k === 'done'; box.value = f[a.k]?.value || ''; box.placeholder = a.hint || ''; box.autocomplete = a.auto || 'off'; box.classList.toggle('tall', Boolean(a.long)); box.inputMode = a.mode || 'text'; $('[data-ask-label]').textContent = a.hint || 'Your answer';
    if (focus && !say.hidden) box.focus({ preventScroll: true });
}
function answer(v) {
    const a = ASK[at]; v = v.trim(); bubble(v || 'Skip', 'mine');
    if (a.k === 'done') { if (v === 'Send it') { quicks.innerHTML = ''; send().then(how => { bubble(how ? SAY[how] : status.textContent, how && how !== 'failed' ? '' : 'err'); if (!how || how === 'failed') quicks.innerHTML = '<button type="button" class="pill">Send it</button>'; }); } else { bubble('Sure. I’ll ask again, and you can change any answer.'); ask(0); } return; }
    if (v === 'Skip') v = '';
    const bad = a.bad(v); if (bad) { bubble(bad, 'err'); box.focus(); return; }
    const el = f[a.k]; el.value = v; el.removeAttribute('aria-invalid'); el.classList.remove('fill'); void el.offsetWidth; el.classList.add('fill'); box.value = ''; ask(at + 1);
}
say.addEventListener('submit', e => { e.preventDefault(); if (!box.value.trim() && ASK[at].skip) answer('Skip'); else if (box.value.trim()) answer(box.value); else { bubble(ASK[at].bad('') || '', 'err'); box.focus(); } });
box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); say.requestSubmit(); } });
quicks.addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(b.textContent); });
const start = focus => { clearTimeout(timer); log.innerHTML = obj('robot').replace('<img', '<img class="pal"'); ask(0, focus); };
$('[data-restart]').addEventListener('click', () => { form.reset(); status.textContent = ''; $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid')); start(true); });
start(false);

// The one place that sends, used by the form and by the chat’s “Send it”. It answers how it went, or nothing if a field is missing.
const SAY = { sent: SENT, failed: FAILED, preview: PREVIEW };
async function send() {
    if (button.disabled) return;
    const v = Object.fromEntries(['name', 'email', 'subject', 'message'].map(k => [k, f[k].value.trim()])), bad = ['name', 'email', 'message'].filter(k => !v[k] || !f[k].checkValidity());
    ['name', 'email', 'message'].forEach(k => f[k].setAttribute('aria-invalid', bad.includes(k)));
    if (bad.length) { status.className = 'bad'; status.textContent = { name: 'Please add your name.', email: 'Please add a full email address, like you@example.com.', message: 'Please write a message.' }[bad[0]]; f[bad[0]].focus(); return; }
    const was = button.innerHTML; button.disabled = true; button.textContent = 'Sending…'; status.textContent = '';
    const how = await sendMessage(v); button.disabled = false; button.innerHTML = was;
    status.className = how === 'failed' ? 'bad' : ''; status.textContent = SAY[how]; if (how === 'sent') form.reset();
    return how;
}
form.addEventListener('submit', e => { e.preventDefault(); send(); });
