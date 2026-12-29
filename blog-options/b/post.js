import { $, esc, postPage } from '../a/core.js';
import { givePictures, pic, story } from './story.js';

postPage(({ post, all, related, body, toc }) => {
    givePictures(all);
    const me = all.find(p => p.slug === post.slug), first = body.querySelector(':scope > p > img:only-child');
    if (me?.pic) {
        $('.hero').classList.add('shown');
        $('[data-hero]').innerHTML = pic(me, 1800, true);
        // A stock photo that opens the text isn't shown twice. Real pictures stay whole in the text, because the top crops them.
        if (first?.src.includes('images.unsplash.com') && first.src.split('?')[0] === me.pic.split('?')[0]) first.closest('p').remove();
    } else $('[data-hero]').remove();
    $('[data-related]').innerHTML = related.map(r => story(all.find(p => p.slug === r.slug), { blurb: true })).join('');
    if (!post.told) $('.stand').remove(); // it would only repeat the first paragraph
    const box = $('.toc'), now = $('.toc summary span');
    if (toc.length < 2) now.textContent = post.name;
    const shut = e => { if (box.open && (!box.contains(e.target) || e.target.closest('nav a'))) box.open = false; };
    document.addEventListener('click', shut);
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.open) { e.stopPropagation(); box.open = false; $('summary', box).focus(); } });
    return { track: (done, h) => { const t = h ? h.name : 'In this post'; if (toc.length > 1 && now.textContent !== t) now.textContent = t; } };
});
