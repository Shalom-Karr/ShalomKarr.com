import { $, day, esc, foldBelow, postPage, postURL } from './core.js';

postPage(({ related }) => {
    foldBelow(1180);
    $('[data-related]').innerHTML = related.map(p => `<article class="row"><h3><a href="${postURL(p.slug)}">${esc(p.name)}</a></h3><p>${esc(p.blurb)}</p><div class="meta"><span>${day(p.created_at)}</span><span>${p.minutes} min read</span></div></article>`).join('');
});
