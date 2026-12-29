import { $, listPage, listURL } from '../a/core.js';
import { givePictures, story } from './story.js';

let built = false;
function front(all) {
    const used = new Set(), take = (test, n) => all.filter(p => !used.has(p) && test(p)).slice(0, n).map(p => (used.add(p), p));
    const has = (...t) => p => t.some(x => p.tags.includes(x));
    const [cover] = take(p => p.pic, 1), [first] = take(() => true, 1), rest = take(() => true, 3);
    const c = $('[data-cover]');
    if (cover) { c.outerHTML = story(cover, { tag: 'h2', cls: 'cover', w: 1400, eager: true, body: true }).replace('<div>', '<h1>Shalom Karr’s blog</h1><div>'); } else c.remove();
    const wall = take(p => p.real && p.pic, 7), lock = take(has('security', 'phishing', 'reverse-engineering'), 4).sort((a, b) => Boolean(b.pic) - Boolean(a.pic)), bots = take(has('groupme', 'bot', 'bots'), 8);
    const guides = take(has('beginner', 'tutorial'), 6);
    const sec = (cls, title, inner, tag, more) => inner ? `<section class="sec pick ${cls}"><h2>${title}</h2>${inner}${more ? `<a class="more" href="${listURL('tag=' + tag)}" data-tag="${tag}">${more}</a>` : ''}</section>` : '';
    $('[data-front]').innerHTML =
        sec('', 'Just in', first && `<div class="new">${story(first, { cls: 'big' })}<div class="side">${rest.map(p => story(p, { bare: true })).join('')}</div></div>`)
        + sec('', 'Sites and apps I built', wall.length > 2 && `<div class="wall">${wall.map(p => story(p, { blurb: false })).join('')}</div>`, 'portfolio', 'All project write-ups')
        + sec('bots', 'Bots that text you back', bots.length > 1 && `<div class="two">${bots.map(p => story(p, { blurb: false, bare: true })).join('')}</div>`, 'groupme', 'All GroupMe posts')
        + sec('', 'Breaking in, and keeping people out', lock.length > 1 && `<div class="lock">${story(lock[0], { cls: 'big', w: 1200 })}<div class="side">${lock.slice(1).map(p => story(p, { bare: true, blurb: false })).join('')}</div></div>`, 'security', 'All security posts')
        + sec('', 'Do it yourself', guides.length > 2 && `<div class="how">${guides.map(p => story(p, { bare: true })).join('')}</div>`, 'tutorial', 'All step-by-step guides');
}
listPage((posts, s, all) => {
    if (!built) { built = true; givePictures(all); front(all); }
    $('[data-heading]').textContent = s.on ? 'What I found' : 'Every post';
    $('[data-list]').innerHTML = posts.map(p => story(p, { w: 300, bare: !s.on, date: { month: 'short', day: 'numeric', year: 'numeric' } })).join('');
});
