import { day, esc, figures, postURL } from '../a/core.js';

// Real screens of the projects, for posts whose own picture is missing or a stock photo.
const SHOTS = {
    'building-sk-music-hebrew-search-static-workers': 'music', 'luach-shul-display-board': 'luach', 'discourse-mod-categories-plugin': 'jtech',
    'baltimore-community-resource-network': 'baltcrn', 'building-every-child-aba-website': 'everychild', 'new-bridges-aba': 'newbridges',
    'building-classic-games-vanilla-js': 'games', 'building-client-side-pdf-editor': 'tools', 'building-khal-yereim-digital-home': 'shul', 'launching-sknews-live-feed': 'news',
};
// Several posts share one stock photo; only the newest of them shows it.
export function givePictures(all) {
    const used = new Set();
    all.forEach(p => {
        p.shot = SHOTS[p.slug]; const own = p.image_url || (p.shot ? `/img/work/${p.shot}.webp` : p.picture), key = own.split('?')[0];
        p.pic = own && !used.has(key) ? own : ''; used.add(key);
        p.real = Boolean(p.shot || p.image_url);
    });
    return all;
}
const src = (u, w) => u.includes('images.unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u;
export const pic = (p, w = 900, eager = false) => p.pic ? `<span class="pic"><img src="${esc(src(p.pic, w))}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>` : '';
export function story(p, { tag = 'h3', cls = '', blurb = true, w = 900, bare = false, eager = false, date = { month: 'long', day: 'numeric', year: 'numeric' }, body } = {}) {
    const img = bare ? '' : pic(p, w, eager), text = `<${tag} class="h"><a href="${postURL(p.slug)}" data-post>${esc(p.name)}</a></${tag}>${blurb ? `<p>${esc(p.blurb)}</p>` : ''}<div class="meta"><span>${day(p.created_at, date)}</span><span>${p.minutes} min read</span>${'views' in p ? figures(p) : ''}</div>`;
    return `<article class="story ${cls}${img ? '' : ' bare'}">${body ? `<div>${text}</div>${img}` : img + text}</article>`;
}
// A picture that fails to load leaves a clean headline behind.
document.addEventListener('error', e => { const s = e.target.closest?.('.pic'); if (s) { s.closest('.story')?.classList.add('bare'); s.remove(); } }, true);
