// The blog's looks. Runs in <head>: picks the look and the theme before anything is painted, then loads only that look's files.
//
// To change the look visitors get first, change DEFAULT.
// To add a look, add a line to LOOKS. The pages don't change:
//   id, name, icon  what the address (?look=id) and the Look menu say; icon is the inside of a 24x24 outline SVG
//   css             style files, in order; {page} stands for index, post, about or contact
//   js              folder with index.js, post.js, about.js and contact.js; leave it out to use Colorful's
//   more            other plain scripts for every page
//   template        id of a <template> in the pages that replaces the page's own markup (Professional has one)
// Search engines and visitors without JavaScript always get the page's own markup with Colorful's style.
(function () {
    var DEFAULT = 'colorful', LOOKS = [
        { id: 'colorful', name: 'Colorful', icon: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2-1 1.7-2-.5-1.7.3-3 2-3h1.8c1.9 0 3-1.2 3-3.2 0-5-3.8-8.8-8.5-8.8z"/><path d="M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01" stroke-width="2.8"/>',
            css: ['/blog/g/g.css'], js: '/blog/g/', fonts: ['/blog/g/fonts/gabarito.woff2', '/blog/g/fonts/atkinson.woff2'] },
        { id: 'professional', name: 'Professional', icon: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a1.8 1.8 0 0 1 1.8-1.8h2.4A1.8 1.8 0 0 1 15 6v1.5M3.5 12.5h17"/>',
            css: ['https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap', '/blog-output.css', '/blog/pro/{page}.css', '/blog/pro/pro.css'], js: '/blog/pro/', template: 'pro' }
    ];
    var KEY = 'blog_look', root = document.documentElement, page = document.currentScript.dataset.page;
    var find = function (id) { return LOOKS.filter(function (l) { return l.id === id; })[0]; };
    var url = new URL(location.href), asked = find(url.searchParams.get('look')), saved, theme, canSave = true;
    try { if (asked) localStorage.setItem(KEY, asked.id); saved = find(localStorage.getItem(KEY)); theme = localStorage.getItem('theme'); } catch (e) { canSave = false; }
    var look = asked || saved || find(DEFAULT);

    function paint(t) { root.dataset.theme = t; root.classList.toggle('dark', t === 'dark'); }
    paint(theme === 'dark' || theme === 'light' ? theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.look = look.id;
    if (asked && canSave) { url.searchParams.delete('look'); history.replaceState(history.state, '', url); }

    var css = function (h) { return '<link rel="stylesheet" href="' + h.replace('{page}', page) + '">'; }, js = function (h, more) { return '<script src="' + h + '"' + (more || ' type="module"') + '><\/script>'; };
    var html = (look.fonts || []).map(function (f) { return '<link rel="preload" href="' + f + '" as="font" type="font/woff2" crossorigin>'; }).join('')
        + look.css.concat('/blog/shared/look.css').map(css).join('') + (look.more || []).map(function (h) { return js(h, ' defer'); }).join('');
    if (page === 'post') html += js('https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js', ' defer integrity="sha384-948ahk4ZmxYVYOc+rxN1H2gM1EJ2Duhp7uHtZ4WSLkV4Vtx5MUqnV+l7u9B+jFv+" crossorigin="anonymous"')
        + js('https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js', ' defer integrity="sha384-JEyTNhjM6R1ElGoJns4U2Ln4ofPcqzSsynQkmEc/KGy6336qAZl70tDLufbkla+3" crossorigin="anonymous"');
    document.write(html + '<link rel="modulepreload" href="/blog/shared/core.js"><link rel="modulepreload" href="/blog/shared/page.js">' + js((look.js || '/blog/g/') + page + '.js'));

    // Without storage the choice travels in the address instead.
    var link = function (h) { var u = new URL(h, location.href); if (!canSave && look.id !== DEFAULT && u.origin === location.origin && u.pathname.indexOf('/blog/') === 0) u.searchParams.set('look', look.id); return u.href; };
    window.blogLook = {
        name: look.id, link: link,
        // Called first thing in <body>. What the parser still has to read then goes into an inert <template>, so none of it loads.
        body: function () {
            var t = look.template && document.getElementById(look.template); if (!t) return;
            document.body.className = t.dataset.class || ''; document.body.append(t.content); document.write('<template>');
        },
        // The pictures of a post's cover, asked for early and only when they will be shown.
        early: function (list, sizes) { if (!look.template) document.write(list.map(function (set) { return '<link rel="preload" as="image" type="image/webp" imagesrcset="' + set + '" imagesizes="' + sizes + '">'; }).join('')); }
    };
    function choose(id) {
        try { sessionStorage.setItem('blog_switched', '1'); } catch (x) { /* the view is then counted again */ }
        try { localStorage.setItem(KEY, id); location.reload(); } catch (x) { var u = new URL(location.href); u.searchParams.set('look', id); location.replace(u); }
    }

    // The Look menu: any <button data-look-button> in a page opens the list.
    var open = null;
    function shut(focus) { if (!open) return; open.setAttribute('aria-expanded', 'false'); open.nextElementSibling.remove(); if (focus) open.focus(); open = null; }
    addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-look-button]'), c = e.target.closest && e.target.closest('[data-look-id]'), a = e.target.closest && e.target.closest('a[href]');
        if (c) return c.dataset.lookId === look.id ? shut(true) : choose(c.dataset.lookId);
        if (b && b !== open) {
            shut(); open = b; b.setAttribute('aria-expanded', 'true');
            b.insertAdjacentHTML('afterend', '<ul class="look-list" aria-label="Choose a look">' + LOOKS.map(function (l) { return '<li><button type="button" data-look-id="' + l.id + '" aria-pressed="' + (l === look) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l.icon + '</svg><span>' + l.name + '</span></button></li>'; }).join('') + '</ul>');
            var list = b.nextElementSibling, r = list.getBoundingClientRect(); if (r.right > innerWidth - 8) list.classList.add('end');
            if (list.getBoundingClientRect().left < 8) { list.classList.remove('end'); list.style.translate = innerWidth - 8 - r.right + 'px 0'; }
            list.querySelector('[aria-pressed=true]').focus();
        } else if (open && !(e.target.closest && e.target.closest('.look-list'))) shut(b === open);
        if (a && !canSave && look.id !== DEFAULT && a.origin === location.origin) a.href = link(a.href);
    }, true);
    addEventListener('keydown', function (e) {
        if (!open) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return shut(true); }
        var step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = [].slice.call(open.nextElementSibling.querySelectorAll('button')); if (!step) return;
        e.preventDefault(); all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
    }, true);
    addEventListener('focusin', function (e) { if (open && e.target !== open && !open.nextElementSibling.contains(e.target)) shut(); });

    // Back can bring a page out of memory in the look or theme it had before the choice changed.
    addEventListener('pageshow', function (e) {
        if (!e.persisted) return;
        try { if ((find(localStorage.getItem(KEY)) || find(DEFAULT)) !== look) return location.reload(); var t = localStorage.getItem('theme'); if (t) paint(t); } catch (x) { /* nothing saved */ }
    });
})();
