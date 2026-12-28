import { $, $$, esc, plural, openPost, fillBody, onRead, likes, views, copy, go, postURL, root } from '../shared/core.js';
import { postHTML, MISSING } from './cover.js';
import { dressPage, card, oops, nap } from './kit.js';
import { tryFor } from './tries.js';

const main = $('main'); let older, newer;
dressPage([['j', 'Older post'], ['k', 'Newer post'], ['l', 'Like this post'], ['t', 'Back to the top'], ['Esc', 'Back to all posts']], {
    j: () => older && go(postURL(older.slug)), k: () => newer && go(postURL(newer.slug)), l: () => $('[data-like]')?.click(), t: () => scrollTo({ top: 0 }), Escape: () => go('/blog/')
});
const COPY = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/></svg><span>Copy</span>';
function codeBox(pre, name) {
    const w = document.createElement('figure'), b = document.createElement('button'); w.className = 'code'; w.innerHTML = '<figcaption><span></span></figcaption>'; $('span', w).textContent = name;
    b.type = 'button'; b.innerHTML = COPY; $('figcaption', w).append(b); pre.replaceWith(w); w.append(pre); return b;
}

openPost({
    missing() { document.title = 'Post not found | Shalom Karr'; main.innerHTML = MISSING; },
    failed() { main.innerHTML = oops('This post didn’t load', '<a class="btn line" href="/blog/">See all posts</a>'); },
    post(post, link) {
        // The server has already drawn the page, except in the local preview.
        if (!$('article', main)) { main.innerHTML = postHTML(post, ''); document.title = post.seo_title || `${post.title} · Shalom Karr`; }
        const body = $('[data-body]'), toc = fillBody(body, post, { codeBox, callouts: true }), fold = $('[data-toc]');
        if (toc.length > 1) {
            const wide = matchMedia('(min-width:1001px)'), set = () => { fold.open = wide.matches; }; set(); wide.addEventListener('change', set); fold.hidden = false;
            $('ul', fold).innerHTML = toc.map(t => `<li class="l${t.level}"><a href="#${t.id}">${esc(t.name)}</a></li>`).join('');
            fold.addEventListener('click', e => { if (!wide.matches && e.target.closest('a')) fold.open = false; });
        }
        const piece = tryFor(post); if (piece) { const h = $$(':scope > h2', body); h[2] ? h[2].before(piece) : body.append(piece); }
        const links = $$('a', fold), left = $('[data-left]');
        onRead(body, toc, (done, now) => {
            root.style.setProperty('--read-done', done.toFixed(4)); const s = done >= .99 ? 'Finished' : `${Math.ceil(post.minutes * (1 - done))} min left`; if (left.textContent !== s) left.textContent = s;
            links.forEach(a => { if (now && a.hash === '#' + now.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        });
        const like = likes(post, (n, mine) => $$('[data-like]').forEach(b => { b.setAttribute('aria-pressed', mine); $('span', b).textContent = plural(n, 'like'); }));
        $$('[data-like]').forEach(b => b.addEventListener('click', like)); $$('[data-share]').forEach(b => b.addEventListener('click', () => copy(link, 'Link copied')));
        views(post).then(n => { $('[data-views]').textContent = plural(n, 'view'); }).catch(() => {});
        nap($$('.big'));
    },
    around(a) {
        ({ older, newer } = a);
        const side = (p, w) => p ? card(p, 6).replace('<strong>', `<small>${w} post</small><strong>`).replace(/<p class="(x|meta)">.*?<\/p>/g, '') : '';
        $('[data-near]').innerHTML = side(older, 'Older') + side(newer, 'Newer');
        $('[data-related]').innerHTML = a.related.slice(0, 3).map(p => card(p, 4)).join(''); $('[data-next]').hidden = false;
    }
});
