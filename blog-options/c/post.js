import { $, $$, esc, foldBelow, plural, postPage, postURL, sections } from '../a/core.js';
import { run, say, xray, xrayLinks } from './parts.js';

postPage(({ post, related, body, toc }) => {
    const secs = sections(post).filter(s => !s.id || document.getElementById(s.id));
    body.id = 'opening';
    $('[data-xray]').innerHTML = xrayLinks(secs);
    $('[data-say]').innerHTML = say(secs).map(x => `<span>${x}</span>`).join('');

    // The contents list is the post to scale: each section is as tall as it is long.
    const list = $('.rail ol'), rail = $('.rail .toc');
    list.innerHTML = secs.map(s => `<li style="flex-grow:${s.size}"><a href="#${s.id || 'opening'}"><span aria-hidden="true">${run(s.blocks)}</span><span>${esc(s.name)}</span></a></li>`).join('');
    if (secs.length < 2) rail.hidden = true;
    foldBelow(1000, rail);
    const stops = $$('a', list).map((a, i) => ({ a, el: secs[i].id ? document.getElementById(secs[i].id) : body }));

    // Reading in pieces: mark which blocks belong to each view.
    const kids = [...body.children], n = { code: 0, pic: 0 }; let h2 = null, needFirst = true;
    kids.forEach(k => {
        if (k.tagName === 'H2') { h2 = k; needFirst = true; k.classList.add('v-outline'); return; }
        if (k.tagName === 'H3') k.classList.add('v-outline');
        if (needFirst && k.tagName === 'P' && !k.querySelector('img')) { k.classList.add('v-outline'); needFirst = false; }
        const code = (k.matches('.code') ? 1 : 0) + $$('.code', k).length, pic = $$('img,.gone', k).length;
        [['code', code], ['pic', pic]].forEach(([v, c]) => { if (c) { n[v] += c; k.classList.add('v-' + v); h2?.classList.add('v-' + v); } });
    });
    ['code', 'pic', 'outline'].forEach(v => body.querySelector(`:scope > .v-${v}`)?.setAttribute('data-first-' + v, ''));
    const seen = new Set(), links = $$('a[href^="http"]:not(.anchor)', body).filter(a => !seen.has(a.href) && seen.add(a.href));
    const box = $('.links');
    box.innerHTML = links.map(a => { const t = a.textContent.trim() || 'Linked picture', at = a.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); return `<a href="${esc(a.href)}" target="_blank" rel="noopener noreferrer">${esc(t.replace(/^https?:\/\/(www\.)?/, ''))}${t.includes(at) ? '' : `<small>${esc(at)}</small>`}</a>`; }).join('');

    const pick = $('.pick'), sheet = $('.sheet-of');
    const views = [['whole', 'Whole post'], toc.length > 1 && ['outline', 'Outline'], n.code && ['code', `Code (${n.code})`], n.pic && ['pic', `Pictures (${n.pic})`], links.length && ['links', `Links (${links.length})`]].filter(Boolean);
    pick.innerHTML = views.map(([v, w]) => `<button type="button" data-v="${v}">${w}</button>`).join('');
    pick.hidden = views.length < 2;
    const view = v => {
        const top = sheet.getBoundingClientRect().top;
        sheet.dataset.view = v; box.hidden = v !== 'links';
        $$('button', pick).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
        kids.forEach(k => k.classList.toggle('v-first', v !== 'whole' && k.hasAttribute('data-first-' + v)));
        if (top < 0) sheet.scrollIntoView({ behavior: 'instant' });
    };
    pick.addEventListener('click', e => { const b = e.target.closest('button'); if (b) view(b.dataset.v); });
    // A section link always lands in the whole post, whatever was hidden.
    document.addEventListener('click', e => { if (e.target.closest('.rail a, [data-xray] a')) view('whole'); }, true);
    view('whole');

    $('[data-related]').innerHTML = related.map(p => { const s = sections(p); return `<article class="row"><div><h3><a href="${postURL(p.slug)}">${esc(p.name)}</a></h3><div class="meta"><span>${p.minutes} min read</span></div></div><div>${xray(s, 100)}<div class="meta">${say(s).map(x => `<span>${x}</span>`).join('')}</div></div></article>`; }).join('');

    return { track: () => {
        const y = stops.map(s => s.el.getBoundingClientRect().top - 170), end = body.getBoundingClientRect().bottom - 170;
        const i = Math.max(0, y.findLastIndex((t, k) => t <= 0 && (k === 0 || stops[k].el.offsetParent)));
        stops.forEach((s, k) => { s.a.classList.toggle('on', k === i); s.a.classList.toggle('past', k < i); if (k === i) s.a.setAttribute('aria-current', 'true'); else s.a.removeAttribute('aria-current'); });
        const next = y[i + 1] ?? end; stops[i]?.a.style.setProperty('--in', Math.min(1, Math.max(0, -y[i] / Math.max(1, next - y[i]))).toFixed(3));
    } };
});
