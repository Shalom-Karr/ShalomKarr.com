import { $, day, esc, figures, listPage, paragraphs, plural, postURL } from './core.js';

const row = p => `<article class="row"><h3><a href="${postURL(p.slug)}" data-post>${esc(p.name)}</a></h3><p>${esc(p.blurb)}</p>
<div class="meta"><time datetime="${esc(p.created_at)}">${day(p.created_at, { month: 'long', day: 'numeric' })}</time><span>${p.minutes} min read</span>${figures(p)}</div></article>`;

listPage((posts, s) => {
    const lead = $('[data-lead]'), first = posts[0];
    lead.hidden = s.on;
    if (!s.on) {
        lead.innerHTML = `<h2><a href="${postURL(first.slug)}" data-post>${esc(first.name)}</a></h2><div class="meta"><span>${day(first.created_at)}</span><span>${plural(first.minutes, 'minute')} to read</span>${figures(first)}</div>
<div class="open">${paragraphs(first.content_md).slice(0, 2).map(t => `<p>${esc(t)}</p>`).join('')}</div><a class="btn" href="${postURL(first.slug)}">Keep reading</a>`;
        posts = posts.slice(1);
    }
    const years = s.sort === 'liked' ? [['Most liked', posts]] : Object.entries(Object.groupBy(posts, p => p.created_at.slice(0, 4))).reverse();
    $('[data-list]').innerHTML = years.map(([y, l]) => `<section class="year"><h2>${y}</h2><div>${l.map(row).join('')}</div></section>`).join('');
}).then(() => { if (document.documentElement.classList.contains('filtered')) $('[data-lead]').hidden = true; });
