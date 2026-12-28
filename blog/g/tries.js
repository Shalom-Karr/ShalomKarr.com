// “Try it” pieces for posts whose subject allows one. A new post gets one from its tags.
import { $, $$, esc, clean, still } from '../shared/core.js';
import { game } from './game.js';

const make = (title, text, html, cls = '') => { const s = document.createElement('section'); s.className = 'try ' + cls; s.innerHTML = `<h2>${title}</h2><p>${text}</p>${html}`; return s; };

function webhook() {
    const s = make('Try it: a bot in three steps', 'Set a word to listen for, then send a message to the group. Nothing leaves this page.', `<div class="two"><label>When a message has<input name="when" value="hello" maxlength="40"></label><label>the bot answers<input name="then" value="Hi {name}!" maxlength="80"></label></div>
<form><label>Your message to the group<input name="msg" value="hello everyone" maxlength="160" autocomplete="off"></label><div class="rowb"><button class="btn">Send it</button></div></form>
<ol class="trip"><li><strong>GroupMe posts it to your callback URL</strong><pre data-a></pre></li><li><strong>Your code reads it</strong><pre data-b></pre></li><li aria-live="polite"><strong>The group sees</strong><div data-c><p class="bub">…</p></div></li></ol>`);
    const v = n => $(`[name=${n}]`, s).value.trim(), li = $$('.trip li', s); let t = [];
    const show = () => { $('[data-a]', s).textContent = JSON.stringify({ name: 'You', sender_type: 'user', text: v('msg') }, null, 1); $('[data-b]', s).textContent = `if (text.includes("${v('when').toLowerCase()}"))\n  reply("${v('then')}")`; };
    s.addEventListener('input', show); show();
    $('form', s).addEventListener('submit', e => {
        e.preventDefault(); t.forEach(clearTimeout); const w = v('when').toLowerCase(), hit = w && v('msg').toLowerCase().includes(w), c = $('[data-c]', s), gap = still ? 0 : 700;
        c.innerHTML = '<p class="bub">…</p>'; const on = i => li.forEach((x, k) => x.classList.toggle('on', k === i)); on(0);
        t = [setTimeout(() => on(1), gap), setTimeout(() => { on(2); c.innerHTML = hit ? `<p class="bub">${esc(v('then').replace('{name}', 'You'))}</p>` : '<p>Nothing. The word wasn’t in the message, so the bot stays quiet.</p>'; }, gap * 2)];
    });
    return s;
}

const BB = [[/\[b\]([\s\S]*?)\[\/b\]/gi, '<strong>$1</strong>'], [/\[i\]([\s\S]*?)\[\/i\]/gi, '<em>$1</em>'], [/\[u\]([\s\S]*?)\[\/u\]/gi, '<u>$1</u>'], [/\[s\]([\s\S]*?)\[\/s\]/gi, '<s>$1</s>'], [/\[quote\]([\s\S]*?)\[\/quote\]/gi, '<blockquote>$1</blockquote>'], [/\[code\]([\s\S]*?)\[\/code\]/gi, '<code>$1</code>'], [/\[url=(https?:\/\/[^\]\s"]+)\]([\s\S]*?)\[\/url\]/gi, '<a href="$1">$2</a>'], [/\[\*\]([^\n\[]*)/g, '<li>$1</li>'], [/\[list\]([\s\S]*?)\[\/list\]/gi, '<ul>$1</ul>'], [/\n(?!<li|<\/ul)/g, '<br>']];
const SAMPLE = { Markdown: '## Shabbos schedule\n\nMincha is at **7:15**, *not* 7:30.\n\n- Bring a friend\n- Bring `cake`\n\n> See you there', BBCode: '[b]Shabbos schedule[/b]\nMincha is at [b]7:15[/b], [i]not[/i] 7:30.\n[list][*]Bring a friend\n[*]Bring [code]cake[/code][/list]\n[quote]See you there[/quote]', HTML: '<h2>Shabbos schedule</h2>\n<p>Mincha is at <strong>7:15</strong>, <em>not</em> 7:30.</p>\n<ul>\n  <li>Bring a friend</li>\n  <li>Bring <code>cake</code></li>\n</ul>' };
function format(p) {
    let mode = p.tags.includes('html') ? 'HTML' : p.slug.startsWith('bbcode') ? 'BBCode' : 'Markdown';
    const s = make('Try it: type and watch', 'Pick a language and change the text. The preview keeps up.', `<div class="rowb">${Object.keys(SAMPLE).map(m => `<button type="button" class="pill">${m}</button>`).join('')}</div><label class="mono">What you type<textarea rows="8" spellcheck="false" maxlength="3000"></textarea></label><p>What people see</p><div class="out" data-out></div>`);
    const box = $('textarea', s), show = () => {
        const out = $('[data-out]', s); out.textContent = '';
        const src = mode === 'BBCode' ? BB.reduce((t, [a, b]) => t.replace(a, b), esc(box.value)) : box.value, got = clean(src);
        if (got) out.append(...got.childNodes); else out.textContent = box.value;
    };
    const pick = m => { mode = m; box.value = SAMPLE[m]; $$('.pill', s).forEach(b => b.setAttribute('aria-pressed', b.textContent === m)); show(); };
    $$('.pill', s).forEach(b => b.addEventListener('click', () => pick(b.textContent))); box.addEventListener('input', show); pick(mode); return s;
}

const LINES = ['Call me at 216-555-0148 tonight', 'Free gift card!!! Click http://prize.example', 'Mincha moved to 7:15', 'My email is avi@example.com', 'FREE pizza in the lobby'], RULES = { 'Phone numbers': '\\d{3}-\\d{3}-\\d{4}', Links: 'https?://\\S+', 'The word “free”': '\\bfree\\b' };
function regex() {
    const s = make('Try it: a tiny message filter', 'A pattern decides which messages get caught. Pick one, or write your own.', `<div class="rowb">${Object.keys(RULES).map(r => `<button type="button" class="pill">${r}</button>`).join('')}</div><label class="mono">Pattern<input spellcheck="false" maxlength="60" autocomplete="off"></label><div class="out" data-out></div><p data-n role="status"></p>`);
    const i = $('input', s), show = () => {
        let re; try { re = new RegExp(i.value || '$^', 'gi'); } catch { $('[data-n]', s).textContent = 'That pattern isn’t finished yet.'; return; }
        let n = 0; $('[data-out]', s).innerHTML = LINES.map(l => { let at = 0, h = '', hit = false; for (const m of l.matchAll(re)) { if (!m[0]) continue; hit = true; h += esc(l.slice(at, m.index)) + `<mark>${esc(m[0])}</mark>`; at = m.index + m[0].length; } n += hit; return `<p>${h + esc(l.slice(at))}</p>`; }).join('');
        $('[data-n]', s).textContent = n ? `${n} of ${LINES.length} messages caught.` : 'Nothing caught.'; $$('.pill', s).forEach(b => b.setAttribute('aria-pressed', RULES[b.textContent] === i.value));
    };
    $$('.pill', s).forEach(b => b.addEventListener('click', () => { i.value = RULES[b.textContent]; show(); })); i.addEventListener('input', show); i.value = RULES.Links; show(); return s;
}
function play() { const s = make('Try it: beat the search', 'This is the same minimax idea from the post. The best you can do is a tie.', '<div></div>', 'play'); game($('div', s)); return s; }

export function tryFor(p) {
    const t = p.tags, has = (...x) => x.some(k => t.includes(k));
    return has('games') ? play() : has('markdown', 'bbcode', 'html', 'formatting') ? format(p) : has('moderation', 'scraping', 'regex') ? regex() : has('groupme', 'webhooks', 'bots') ? webhook() : null;
}
