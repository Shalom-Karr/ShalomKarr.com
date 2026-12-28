import { $, $$, day, openPost, fillBody, likes, views, copy, go, postURL, still } from '../shared/core.js';
import { start, fill, swap } from './kit.js';

const box = $('#post-container'), bar = $('#progress-bar'); let older, newer;
start({ j: () => older && go(postURL(older.slug)), k: () => newer && go(postURL(newer.slug)), l: () => $('#like-btn')?.click(), t: () => top(), Escape: () => go('/blog/') });
const top = () => scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
$('#to-top').addEventListener('click', top);
addEventListener('scroll', () => { const h = document.documentElement; bar.style.width = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100 + '%'; }, { passive: true });
function codeBox(pre, name, lang) { const w = fill('pro-code', { lang: lang || 'code' }); pre.replaceWith(w); w.append(pre); return $('button', w); }

openPost({
    missing() { document.title = 'Post not found | Shalom Karr'; box.replaceChildren(fill('pro-missing', {})); },
    failed() { box.replaceChildren(fill('pro-failed', {})); },
    post(post, link) {
        if (!$('#post-data')) document.title = post.seo_title || `${post.title} · Shalom Karr`;
        const page = fill('pro-post', { title: post.name, date: day(post.created_at), minutes: `${post.minutes} min read`, tags: post.tags.length ? post.tags.map(t => { const a = fill('pro-post-tag', { name: t }); a.href = '/blog/?tag=' + encodeURIComponent(t); return a; }) : null });
        $('time', page).dateTime = post.created_at; box.replaceChildren(...page.children);
        const body = $('#prose-content'), toc = fillBody(body, post, { codeBox, anchor: 'heading-anchor' });
        if (toc.length > 1) {
            const links = toc.map(t => { const li = fill(t.level === 3 ? 'pro-toc-sub' : 'pro-toc-item', { name: t.name }); $('a', li).href = '#' + t.id; return li; });
            body.prepend(fill('pro-toc', { list: links }));
            const by = new Map(toc.map((t, i) => [t.el, $('a', links[i])])), eye = new IntersectionObserver(es => { const v = es.filter(e => e.isIntersecting).sort((a, b) => a.target.offsetTop - b.target.offsetTop)[0]; if (v) by.forEach((a, el) => a.classList.toggle('now', el === v.target)); }, { rootMargin: '-20% 0px -70% 0px' });
            by.forEach((_, el) => eye.observe(el));
        }
        const share = $('#share-btn'); share.addEventListener('click', async () => { if (await copy(link, 'Link copied')) { $('span', share).textContent = '✓ Copied!'; setTimeout(() => { $('span', share).textContent = 'Share'; }, 2000); } });
        const like = $('#like-btn'), heart = $('#like-icon'); let was = null;
        like.addEventListener('click', likes(post, (n, mine) => {
            $('#like-count').textContent = n; $('#like-label').textContent = n === 1 ? 'like' : 'likes'; swap(like, mine); like.setAttribute('aria-pressed', mine); heart.setAttribute('fill', mine ? 'currentColor' : 'none'); heart.setAttribute('stroke', mine ? 'none' : 'currentColor');
            if (was === false && mine && !still) heart.animate({ transform: ['scale(1)', 'scale(1.4)', 'scale(1)'] }, 300); was = mine;
        }));
        views(post).then(n => { $('#view-count').textContent = n.toLocaleString('en-US'); }).catch(() => {});
    },
    around(a) {
        ({ older, newer } = a); const side = (p, id) => { if (!p) return document.createElement('div'); const e = fill(id, { title: p.name }); e.href = postURL(p.slug); return e; };
        $('#post-nav').replaceChildren(side(older, 'pro-older'), side(newer, 'pro-newer'));
    }
});
