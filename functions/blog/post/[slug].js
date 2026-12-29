// Cloudflare Pages Function: serves /blog/post/<slug>.
//
// The page itself is blog/post.html. Here the post's own title, description, share tags and structured data go into
// its <head>, and its text into the page, so search engines, link previews and readers without JavaScript get the
// whole post. The browser then takes the same post from #post-data instead of asking the database again.
//
// Everything from the database is escaped by blog/shared/page.js; safeText() only ever writes its own tags.
// We ask ASSETS for /blog/post, not /blog/post.html: the .html form answers with a redirect.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../_lib/supabase-config.js';
import { CARDS } from '../../_lib/share-cards.js';
import { dress, esc, json, safeText, seoOf, seoHTML, canonical, SITE } from '../../../blog/shared/page.js';
import { postHTML, castOf, artSet, shareOf, MISSING, BIG } from '../../../blog/g/cast.js';

const FIELDS = 'id,slug,title,excerpt,tags,created_at,updated_at,image_url,seo_title,seo_description,content_md';
const put = (html, name, text) => {
  const a = html.indexOf(`<!--post:${name}-->`), end = `<!--/post:${name}-->`, z = html.indexOf(end);
  return a < 0 ? html : html.slice(0, a) + text + html.slice(z < 0 ? a + `<!--post:${name}-->`.length : z + end.length);
};

async function find(slug, env) {
  const url = SUPABASE_URL || env.SUPABASE_URL, key = SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY;
  const r = await fetch(`${url}/rest/v1/posts?select=${FIELDS}&is_published=eq.true&limit=1&slug=eq.${encodeURIComponent(slug)}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error('Supabase answered ' + r.status);
  return (await r.json())[0] || null;
}

export async function onRequest(context) {
  const { request, params, env } = context;
  let slug = params.slug;
  try { slug = decodeURIComponent(slug); } catch { /* a stray % is simply an unknown post */ }

  // A plain GET without the visitor's headers: an If-None-Match would answer 304 with no page to fill in.
  const [page, post] = await Promise.all([
    env.ASSETS.fetch(new Request(new URL('/blog/post', request.url))),
    find(slug, env).catch(e => { console.error('Blog post lookup failed:', e); return undefined; }),
  ]);
  if (!page.ok) return new Response('Not found', { status: 404 });

  let html = await page.text(), status = 200;
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' };

  if (post) {
    dress(post);
    const early = json(castOf(post).map(artSet));
    html = put(html, 'head', seoHTML(seoOf(post, CARDS.has(post.slug) ? `/img/share/blog/${post.slug}.jpg` : shareOf(post))));
    html = put(html, 'data', `<script>blogLook.early(${early}, ${json(BIG)})</script>\n<script type="application/json" id="post-data">${json(Object.fromEntries(FIELDS.split(',').map(k => [k, post[k] ?? null])))}</script>`);
    html = put(html, 'main', postHTML(post, safeText(post.content_md, post.title)));
  } else if (post === null) {
    status = 404;
    html = put(html, 'head', '<title>Post not found | Shalom Karr</title>\n<meta name="robots" content="noindex">');
    html = put(html, 'main', MISSING);
  } else {
    // The database didn't answer. The page still opens and the browser asks again; 503 tells search engines to come back.
    status = 503; headers['Retry-After'] = '120'; headers['Cache-Control'] = 'no-store';
    const link = esc(canonical(slug));
    html = html.replace('<!--/post:head-->', () => `<link rel="canonical" href="${link}">\n<meta property="og:url" content="${link}">\n<!--/post:head-->`);
    html = put(html, 'main', `<div class="note wide"><h1>One moment</h1><p>This post is taking longer than usual to load. If nothing happens, reload the page in a minute.</p><p><a class="btn" href="${SITE}/blog/">See all posts</a></p></div>`);
  }
  return new Response(html, { status, headers });
}
