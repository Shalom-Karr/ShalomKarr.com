import { $, $$, esc, loadList, day, postURL, wordsIn, track } from '../shared/core.js';
import { collections, collectionOf, castOf, cover, paint, paintSet, obj } from './cover.js';
import { dressPage, card, refresh } from './kit.js';

$('[data-photo]').insertAdjacentHTML('beforeend', [['robot', 'bots', 17, 24, 34], ['keycaps', 'words', 86, 27, 30], ['shul', 'jewish', 84, 80, 36], ['shield', 'safe', 16, 78, 32]].map(([o, k, x, y, z]) => `<a href="/blog/?set=${k}#all" style="left:${x}%;top:${y}%;--z:${z}cqmin" aria-label="Posts in ${collections[k].name}">${obj(o)}</a>`).join(''));
const scene = (el, slug, cast, set) => { el.style.cssText = paintSet(set); el.innerHTML = cover({ slug, title: '', tags: [], cast, set }, { size: cast.length > 2 ? 'l' : 's' }); };
scene($('[data-yard]'), 'street', ['house', 'laptop', 'car'], 'hood');
$$('[data-kit]').forEach((el, i) => scene(el, 'kit' + i, [el.dataset.kit], ['bots', 'words', 'online', 'built'][i]));
dressPage(); track();

// Everything here is counted from the posts themselves, so it stays true.
const put = (cells) => { $('[data-nums]').innerHTML = cells.map(([n, t, o, k]) => `<div style="${paintSet(k)}"><strong>${n}</strong><span>${t}</span>${obj(o, 's', 'loading="lazy"')}</div>`).join(''); };
function numbers(all) {
    const first = new Date(all[0].created_at), now = new Date(), months = Math.max(1, (now.getUTCFullYear() - first.getUTCFullYear()) * 12 + now.getUTCMonth() - first.getUTCMonth() - (now.getUTCDate() < first.getUTCDate()));
    const years = Math.floor(months / 12), span = months < 24 ? [months, 'months'] : [years, 'years'], words = all.reduce((n, p) => n + wordsIn(p.content_md), 0);
    put([[all.length, 'posts you can read today', 'books', 'bots'], [new Set(all.flatMap(p => p.tags)).size, 'topics, from audits to zmanim', 'keycaps', 'words'],
        [span[0], `${span[1]} of writing, since ${day(all[0].created_at, { month: 'long', year: 'numeric' })}`, 'clock', 'built'], [words ? Math.round(words / 1000) + 'k' : '…', 'words, code included', 'pencil', 'ai']]);
}
function stack(all) {
    const by = {}; all.forEach(p => { (by[p.created_at.slice(0, 7)] ||= []).push(p); });
    const cols = [], last = all.at(-1).created_at.slice(0, 7), first = all[0].created_at.slice(0, 7);
    for (let d = new Date(first + '-01T00:00:00Z'); d.toISOString().slice(0, 7) <= last; d.setUTCMonth(d.getUTCMonth() + 1)) cols.push(d.toISOString().slice(0, 7));
    // Up to 24 months stand side by side; after that each column holds as many months as it takes to stay at 24.
    const size = Math.ceil(cols.length / 24), groups = []; for (let i = 0; i < cols.length; i += size) groups.push(cols.slice(i, i + size));
    let year = '';
    $('[data-stack]').innerHTML = groups.map(g => { const posts = g.flatMap(m => by[m] || []), y = g[0].slice(0, 4), fresh = y !== year; year = y; return `<div class="${posts.length ? '' : 'none'}"><small>${day(g[0] + '-01', { month: 'short' })}${fresh ? '<br>' + y : ''}</small>${posts.map(p => `<a href="${postURL(p.slug)}" data-id="${esc(p.id)}" style="${paint(p)}" aria-label="${esc(p.name)}">${obj(castOf(p)[0], 's', 'loading="lazy"')}</a>`).join('')}</div>`; }).join('');
    const now = $('[data-now]'), show = p => { if (now.dataset.id !== p.id) { now.dataset.id = p.id; now.innerHTML = card(p, 12, true).replace('w12', 'w4'); } };
    ['pointerover', 'focusin'].forEach(t => $('[data-stack]').addEventListener(t, e => { const a = e.target.closest('a'); if (a) show(all.find(p => p.id === a.dataset.id)); })); show(all.at(-1));
}
let all;
try { await loadList(l => { all = [...l].reverse(); numbers(all); stack(all); }, () => { numbers(all); refresh(all); }); }
catch (e) { console.warn(e); $('[data-nums]').remove(); $('.years').innerHTML = '<div class="note" role="alert"><h2>The numbers didn’t load</h2><p>Check your connection, then reload the page.</p></div>'; }
