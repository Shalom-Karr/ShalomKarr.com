import { $, $$, esc, postPage } from './core.js';
import { collections, collectionOf, cover, paint } from './cover.js';
import { dressPage, card } from './kit.js';
import { tryFor } from './tries.js';

const wide = matchMedia('(min-width:1001px)'), toc = $('details.toc'), fold = () => { toc.open = wide.matches; };
fold(); wide.addEventListener('change', fold);
toc.addEventListener('click', e => { if (!wide.matches && e.target.closest('a')) toc.open = false; });

postPage(({ post, all, related, body }) => {
    const k = collectionOf(post), at = all.findIndex(p => p.slug === post.slug);
    $('article').style.cssText = paint(post);
    $('[data-cover]').innerHTML = cover(post, { size: 'l', eager: true });
    $('[data-subject]').innerHTML = `<a href="index.html?set=${k}#all">${collections[k].name}</a>`;
    const near = $('[data-near]'), side = (p, w) => p ? card(p, 6).replace('<strong>', `<small>${w} post</small><strong>`).replace(/<p class="(x|meta)">.*?<\/p>/g, '') : '';
    near.innerHTML = side(all[at + 1], 'Older') + side(all[at - 1], 'Newer');
    const more = [...related, ...all.filter(p => collectionOf(p) === k)].filter((p, i, l) => l.indexOf(p) === i && p.slug !== post.slug && p !== all[at + 1] && p !== all[at - 1]).slice(0, 3);
    $('[data-related]').innerHTML = more.map(p => card(p, 4)).join('');
    const piece = tryFor(post);
    if (piece) { const h = $$(':scope > h2', body); h[2] ? h[2].before(piece) : body.append(piece); }
});
dressPage(false);
