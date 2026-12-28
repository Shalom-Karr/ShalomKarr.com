import { $, $$, esc, theme, get, dress, day, postURL, topic } from './core.js';
import { collections, collectionOf, castOf, cover, paint, paintSet, obj } from './cover.js';
import { dressPage, card } from './kit.js';

theme();
$('[data-photo]').insertAdjacentHTML('beforeend', [['robot', 'bots', 17, 24, 34], ['keycaps', 'words', 86, 27, 30], ['shul', 'jewish', 84, 80, 36], ['shield', 'safe', 16, 78, 32]].map(([o, k, x, y, z]) => `<a href="index.html?set=${k}#all" style="left:${x}%;top:${y}%;--z:${z}cqmin" aria-label="Posts in ${collections[k].name}">${obj(o)}</a>`).join(''));
const scene = (el, slug, cast, set) => { el.style.cssText = paintSet(set); el.innerHTML = cover({ slug, title: '', tags: [], cast, set }, { size: cast.length > 2 ? 'l' : 's' }); };
scene($('[data-yard]'), 'street', ['house', 'laptop', 'car'], 'hood');
$$('[data-kit]').forEach((el, i) => scene(el, 'kit' + i, [el.dataset.kit], ['bots', 'words', 'online', 'built'][i]));
dressPage();

try {
    const all = (await get('posts?select=id,slug,title,excerpt,tags,created_at,content_md&is_published=eq.true&order=created_at.asc')).map(dress);
    const first = new Date(all[0].created_at), months = Math.max(1, (new Date().getFullYear() - first.getFullYear()) * 12 + new Date().getMonth() - first.getMonth());
    const span = months < 24 ? [months, 'months'] : [Number.isInteger(months / 12) ? months / 12 : Math.floor(months / 12) + (months % 12 >= 6 ? '½' : '+'), 'years'];
    const topics = new Set(all.flatMap(p => p.tags)).size, words = all.reduce((n, p) => n + p.content_md.split(/\s+/).filter(Boolean).length, 0);
    const cells = [[all.length, 'posts you can read today', 'books', 'bots'], [topics, 'topics, from audits to zmanim', 'keycaps', 'words'], [span[0], `${span[1]} of writing, since ${day(all[0].created_at, { month: 'long', year: 'numeric' })}`, 'clock', 'built'], [Math.round(words / 1000) + 'k', 'words, code included', 'pencil', 'ai']];
    $('[data-nums]').innerHTML = cells.map(([n, t, o, k]) => `<div style="${paintSet(k)}"><strong>${n}</strong><span>${t}</span>${obj(o, 's', 'loading="lazy"')}</div>`).join('');

    const by = {}; all.forEach(p => { (by[p.created_at.slice(0, 7)] ||= []).push(p); });
    const last = all.at(-1).created_at.slice(0, 7), cols = [];
    for (let d = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)); d.toISOString().slice(0, 7) <= last; d.setUTCMonth(d.getUTCMonth() + 1)) cols.push(d.toISOString().slice(0, 7));
    $('[data-stack]').innerHTML = cols.map(m => `<div class="${by[m] ? '' : 'none'}"><small>${day(m + '-01', { month: 'short' })}${m.endsWith('01') || m === cols[0] ? '<br>' + m.slice(0, 4) : ''}</small>${(by[m] || []).map(p => `<a href="${postURL(p.slug)}" style="${paint(p)}" aria-label="${esc(p.name)}">${obj(castOf(p)[0], 's', 'loading="lazy"')}</a>`).join('')}</div>`).join('');
    const now = $('[data-now]'), show = p => { if (now.dataset.id !== p.id) { now.dataset.id = p.id; now.innerHTML = card(p, 12, true).replace('w12', 'w4'); } }, tell = e => { const a = e.target.closest('a'); if (a) show(all.find(p => a.href.endsWith(postURL(p.slug)))); }; show(all.at(-1));
    ['pointerover', 'focusin'].forEach(t => $('[data-stack]').addEventListener(t, tell));
} catch (e) { console.warn(e); $('[data-nums]').remove(); $('.years').innerHTML = '<div class="note" role="alert"><h2>The numbers didn’t load</h2><p>Check your connection, then reload the page.</p></div>'; }
