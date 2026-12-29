import { $, $$, day, esc, held, postPage, postURL } from './core.js';
import { lay } from './held.js';

postPage(({ post, related }) => {
    const t = lay(post), objects = $$('[data-step]'), notes = $$('[data-note]'), toc = $('details[data-toc]'), small = matchMedia('(max-width:1000px)');
    const fold = () => { toc.open = !small.matches; }; fold(); small.addEventListener('change', fold);
    toc.addEventListener('click', e => { if (small.matches && e.target.closest('a')) toc.open = false; });
    $('[data-related]').innerHTML = related.map(p => `<li>${held(p)}<div><a href="${postURL(p.slug)}">${esc(p.name)}</a><p>${day(p.created_at, { month: 'short', day: 'numeric', year: 'numeric' })} · ${p.minutes} min</p></div></li>`).join('');
    $$('[data-like]').forEach(b => b.addEventListener('click', () => $('[data-held]').classList.toggle('loved', b.getAttribute('aria-pressed') === 'true')));
    const seen = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('live', x.isIntersecting))); objects.forEach(o => seen.observe(o));
    let step = -1;
    return { track(done) {
        const s = done >= .97 ? 4 : done >= .72 ? 3 : done >= .47 ? 2 : done >= .2 ? 1 : 0;
        if (s !== step) { step = s; objects.forEach(o => { o.dataset.step = s; }); notes.forEach(n => { n.textContent = t.notes[s]; }); }
        $('[data-dock]').classList.toggle('on', $('.sheet').getBoundingClientRect().top < 120 && done < .999);
    } };
});
