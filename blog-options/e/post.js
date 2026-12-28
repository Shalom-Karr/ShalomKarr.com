import { $, $$, copy, day, dress, esc, fillBody, get, kept, listURL, load, plural, postURL, related, still, tagLink, tellSearchEngines, toast, topic } from './core.js';
import { compose, paint, picture } from './scenes.js';
import { facts, lazy, lean, long, slide, tile, watch } from './film.js';

const head = $('[data-head]'), body = $('[data-body]'), root = document.documentElement;
let slug; try { slug = location.pathname.match(/^\/blog\/post\/([^/?#]+)/)?.[1]; slug = slug ? decodeURIComponent(slug) : new URLSearchParams(location.search).get('slug'); } catch { slug = null; }
function paintHead(p) {
    head.style.cssText = root.style.cssText = paint(p.pal);
    head.innerHTML = `${picture(p)}<div class="words">${facts(p)}<h1${long(p.name)}>${esc(p.name)}</h1></div>`; watch(head);
    document.title = `${p.name} · Shalom Karr`; $('[data-back]').href = listURL('at=' + encodeURIComponent(p.slug));
}
function bad(kind, pal, title, text, button) {
    head.style.cssText = root.style.cssText = paint(pal); document.title = `${title} · Shalom Karr`;
    head.innerHTML = `<div class="pic">${compose(kind, kind === 'unplug' ? 'off' : 0, { title: 'Not on tonight' })}</div><div class="words" role="alert"><h1>${title}</h1><p class="blurb" style="display:block">${text}</p>${button}</div>`; watch(head);
    $('.sheet').hidden = $('[data-trip]').hidden = true; document.body.classList.remove('has-trip');
}
const ready = kept()?.find(p => p.slug === slug); if (ready) paintHead(ready); else head.style.cssText = paint('sky');
const home = `<a class="btn" href="${listURL('view=all')}">See all posts</a>`, lost = () => bad('drivein', 'peach', 'This post isn’t here', 'It may have been moved or taken down.', home);

// The picture stays behind the page while it scrolls away, each plane at its own speed.
let sx = 0, sy = 0, asked = 0;
const drift = () => { asked = 0; const y = scrollY; if (y < innerHeight && !still) slide($('.pic', head) || head, -sx * 18, -sy * 9 + y * .16); };
lean(head, (x, y) => { sx = x; sy = y; drift(); });

async function start() {
    if (!slug) return lost();
    let post, all;
    try { [[post], all] = await Promise.all([get('posts?select=*&is_published=eq.true&limit=1&slug=eq.' + encodeURIComponent(slug)), load()]); }
    catch (err) { console.warn(err); return bad('unplug', 'lilac', 'This post didn’t load', 'Something came unplugged. Check your connection, then try again.', '<button class="btn" type="button" onclick="location.reload()">Try again</button>'); }
    if (!post) return lost();
    if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
    const n = all.findIndex(p => p.slug === slug); dress(post); Object.assign(post, { kind: all[n].kind, v: all[n].v, pal: all[n].pal });
    if (!ready) paintHead(post);
    const link = tellSearchEngines(post, slug), toc = fillBody(body, post);
    $('[data-tags]').innerHTML = post.tags.map(tagLink).join('');

    const box = $('[data-toc]'); box.hidden = toc.length < 3;
    $('ul', box).innerHTML = toc.map(t => `<li class="l${t.level}"><a href="#${t.id}">${esc(t.name)}</a></li>`).join('');
    const small = matchMedia('(max-width:1180px)'), fold = () => { box.open = !small.matches; }; fold(); small.addEventListener('change', fold);
    box.addEventListener('click', e => { if (small.matches && e.target.closest('a')) box.open = false; });

    let likes = all[n].likes, liked = false;
    const heart = () => $$('[data-like]').forEach(b => { b.setAttribute('aria-pressed', liked); $('span', b).textContent = plural(likes + liked, 'like'); }); heart();
    $$('[data-like]').forEach(b => b.addEventListener('click', () => { liked = !liked; heart(); if (liked) toast('Liked. This is a preview, so it isn’t saved.'); }));
    $$('[data-copy]').forEach(b => b.addEventListener('click', () => copy(link, 'Link copied')));
    $$('[data-share]').forEach(b => { if (!navigator.share) b.hidden = true; b.addEventListener('click', () => navigator.share({ title: post.name, url: link }).catch(() => {})); });
    $('[data-views]').textContent = plural(all[n].views, 'view');

    const older = all[n + 1], newer = all[n - 1], on = older || newer, rel = [newer !== on && newer, ...related(post, all, [older, newer].filter(Boolean))].filter(Boolean).slice(0, 4);
    if (on) { $('[data-next]').innerHTML = `<a class="next" href="${postURL(on.slug)}" data-post style="${paint(on.pal)}">${picture(on)}<div class="words"><p class="say">${older ? 'Next scene, an older post' : 'Next scene, a newer post'}</p><h2${long(on.name)}>${esc(on.name)}</h2><p class="blurb">${esc(on.blurb)}</p></div></a>`; watch($('[data-next]')); }
    const more = $('[data-more]'); more.hidden = !rel.length; $('[data-related]').innerHTML = rel.map(tile).join(''); lazy(more, all);
    if (newer && newer !== on) $('.tile p', more).textContent = `The post after this one, ${day(newer.created_at, { month: 'short', day: 'numeric' })}`;

    const road = $('.trip .road'), car = $('svg', road), left = $('[data-left]'), links = $$('a', box);
    const track = () => {
        const r = body.getBoundingClientRect(), done = Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / Math.max(1, r.height)));
        car.style.transform = `translate3d(${34 + done * (road.clientWidth - 68)}px,0,0)`;
        const s = done >= .99 ? 'Finished' : `${Math.max(1, Math.ceil(post.minutes * (1 - done)))} min left`; if (left.textContent !== s) left.textContent = s;
        const now = toc.filter(t => t.el.getBoundingClientRect().top < 160).at(-1);
        links.forEach(a => { if (now && a.hash === '#' + now.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); drift();
    };
    const soon = () => { asked ||= requestAnimationFrame(track); };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); new ResizeObserver(soon).observe(body); track();
    const to = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (to) to.scrollIntoView();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#menu').matches(':popover-open')) location.href = $('[data-back]').href; });
start();
