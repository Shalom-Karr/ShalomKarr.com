import { $, $$, day, loadList, pick, tally, postURL, go, still } from '../shared/core.js';
import { start, fill, track } from './kit.js';

const box = $('#posts-container'), searches = $$('#search-input,#mobile-search'), sorts = $$('#sort-filter,#mobile-sort-filter'), dates = $$('#date-filter,#mobile-date-filter'), head = $('#blog-header');
let all, at = -1;
const param = k => new URLSearchParams(location.search).get(k) || '';
const setParam = (k, v) => { const u = new URL(location.href); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); history.replaceState(null, '', u); };
const tagLink = (t, id, n) => { const a = fill(id, { name: t, count: n }); a.href = '/blog/?tag=' + encodeURIComponent(t); return a; };

function draw() {
    const tag = param('tag'), list = pick(all, { q: searches.map(s => s.value.trim()).find(Boolean) || '', tag, date: param('date'), sort: param('sort') });
    head.replaceChildren(...(tag ? fill('pro-tagged', { tag: '#' + tag, name: tag }) : fill('pro-writing', {})).children);
    at = -1;
    if (!list.length) return box.replaceChildren(fill('pro-empty', {}));
    box.replaceChildren(...list.map(p => {
        const c = fill('pro-card', { date: day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' }), minutes: p.minutes ? `${p.minutes} min read` : '', views: p.views, likes: p.likes, title: p.name, excerpt: p.excerpt || 'Click to read the full article...', tags: p.tags.length ? p.tags.map(t => tagLink(t, 'pro-card-tag')) : null });
        const a = $('a[data-open]', c); a.href = postURL(p.slug); a.setAttribute('aria-label', p.name); $('time', c).dateTime = p.created_at; c.dataset.id = p.id; return c;
    }));
}
const refresh = () => { const by = Object.fromEntries(all.map(p => [p.id, p])); $$('.post-card', box).forEach(c => { const p = by[c.dataset.id]; $('[data-s=minutes]', c).textContent = p.minutes ? `${p.minutes} min read` : ''; $('[data-s=views]', c).textContent = p.views; $('[data-s=likes]', c).textContent = p.likes; }); };

const focus = i => { const l = $$('.post-card', box); if (!l.length) return; at = Math.max(0, Math.min(l.length - 1, i)); l.forEach((c, k) => c.classList.toggle('kb-focus', k === at)); l[at].scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); };
const help = $('#blog-help'); help.addEventListener('click', () => help.close());
start({
    '/': () => (searches.find(s => s.offsetParent) || searches[0]).focus(), j: () => focus(at + 1), k: () => focus(at - 1), '?': () => help.showModal(),
    Enter: () => { const l = $$('.post-card', box); const a = document.activeElement; if (a?.matches('a,button') && a.checkVisibility()) a.click(); else if (l[at]) go($('a[data-open]', l[at]).href); }
});
const panel = $('#mobile-filters-panel'), opener = $('#mobile-filter-toggle');
opener.addEventListener('click', () => opener.setAttribute('aria-expanded', !panel.classList.toggle('hidden')));
searches.forEach(s => s.addEventListener('input', () => { searches.forEach(o => { if (o !== s) o.value = s.value; }); if (all) draw(); }));
sorts.forEach(s => { s.value = param('sort') === 'liked' ? 'liked' : 'recent'; s.addEventListener('change', () => { sorts.forEach(o => { o.value = s.value; }); setParam('sort', s.value === 'recent' ? '' : s.value); if (all) draw(); }); });
dates.forEach(s => s.addEventListener('change', () => { dates.forEach(o => { o.value = s.value; }); setParam('date', s.value); draw(); }));
if (param('q')) searches.forEach(s => { s.value = param('q'); });
track();
try {
    await loadList(posts => {
        all = posts; const t = tally(all);
        dates.forEach(s => { t.months.forEach(([m]) => s.add(new Option(day(m + '-01', { month: 'long', year: 'numeric' }), m))); s.value = param('date'); if (s.selectedIndex < 0) s.selectedIndex = 0; });
        $$('#tag-cloud,#mobile-tag-cloud').forEach(c => c.replaceChildren(...t.tags.map(([name, n]) => tagLink(name, 'pro-tag', n)))); draw();
    }, () => { if (searches[0].value || param('sort') === 'liked') draw(); else refresh(); });
} catch (e) { console.warn(e); box.replaceChildren(fill('pro-failed', {})); }
