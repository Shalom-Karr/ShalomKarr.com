"""Draws the 1200x630 picture shown when a page or post is shared, and points each page's tags at it.

Run after adding a service, a work page or a blog post:  python scripts/build-share.py [only-new]
Needs: pip install playwright pillow. Posts come from the public blog database.
A post without a card still works: it uses its collection's picture from blog/g/share/.
"""
import functools, html, http.server, io, json, pathlib, re, sys, threading, urllib.request
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE, OUT = "https://shalomkarr.com", ROOT / "img" / "share"
W, O = "/img/work/", "/img/og/"
# page file: (picture address or up to three objects from blog/g/art, line under the headline or None for the page's own)
PAGES = {
    "services/index.html": (("browser", "phone", "chip"), "Websites, AI, phones and apps"),
    "services/ai-integration.html": (("chip", "sparkle", "robot"), "Inside the tools you already use"),
    "services/business-phone-systems.html": (("phone", "chat", "plug"), "Lines, menus, texting and voice agents"),
    "services/website-security-testing.html": (("lock", "shield", "magnifier"), "Only with the owner’s written permission"),
    "services/workflow-automation.html": (("gear", "plug", "bolt"), "Less copying between systems"),
    "services/custom-apps.html": (W + "video.webp", "Made for the job you have"),
    "services/web-design-cleveland.html": (W + "handy.webp", "For small businesses in Cleveland"),
    "services/shul-website-design.html": (W + "shul.webp", "Zmanim, minyanim and shul boards"),
    "services/aba-therapy-website-design.html": (W + "silver.webp", "Calm, clear sites for clinics"),
    "work/index.html": (W + "aba.webp", "Websites and apps I built"),
    "work/addressit-led.html": (W + "led.webp", None),
    "work/baltimore-community-resource-network.html": (W + "baltcrn.webp", None),
    "work/camp-movie-maker.html": (W + "video.webp", None),
    "work/every-child-aba.html": (W + "everychild.webp", None),
    "work/khal-yereim.html": (W + "shul.webp", None),
    "work/luach-shul-display.html": (W + "luach.webp", None),
    "work/new-bridges-aba.html": (W + "newbridges.webp", None),
    "work/on-target-aba.html": (W + "aba.webp", None),
    "work/shalomkarr-filter.html": (W + "filter.webp", None),
    "work/silverblue-connections.html": (W + "silver.webp", None),
    "work/sk-music.html": (W + "music.webp", None),
    "work/torah-life-kollel.html": (W + "kollel.webp", None),
    "work/ys-handymen.html": (W + "handy.webp", None),
    "blog/about/index.html": (("robot", "browser", "bulb"), "Who writes this blog"),
    "blog/contact/index.html": (("mail", "phone", "chat"), "Email, call or text"),
}
CSS = """
@font-face{font-family:Sans;src:url(/fonts/instrument-sans.woff2);font-weight:400 700}
@font-face{font-family:Gabarito;src:url(/blog/g/fonts/gabarito.woff2);font-weight:500 800}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative}
.words{position:absolute;z-index:3;left:64px;top:56px;bottom:52px;width:var(--w);display:flex;flex-direction:column;justify-content:center}
h1{text-wrap:balance;overflow-wrap:break-word}.by{position:absolute;bottom:0;display:flex;align-items:center;gap:16px}.by img{width:60px;height:60px;border-radius:50%}
.site{--w:530px;background:radial-gradient(55% 70% at 76% 36%,#fff,#fff0),radial-gradient(45% 60% at 10% 100%,#bfe0f4,#bfe0f400),linear-gradient(160deg,#f7fafc,#dfe9f1);color:#0e1a2b;font-family:Sans}
.site .words{padding-bottom:88px}.site h1{font-weight:600;letter-spacing:-.04em;line-height:1.02}.site p{margin-top:20px;font-size:31px;line-height:1.3;color:#42526a}.site .by{font-weight:600;font-size:28px}
.shot{position:absolute;overflow:hidden;border-radius:18px;box-shadow:0 0 0 1px #0e1a2b14,0 40px 70px -20px #0e1a2b66}.shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
.one{left:636px;top:100px;width:680px;height:425px;rotate:-3deg}.back{left:760px;top:300px;width:520px;height:325px;rotate:4deg}.front{left:640px;top:66px;width:600px;height:375px;rotate:-3deg}
.art img{position:absolute;filter:drop-shadow(0 26px 26px #0e1a2b38)}.art img:nth-child(1){width:430px;left:700px;top:100px}.art img:nth-child(2){width:215px;left:960px;top:360px;rotate:8deg}.art img:nth-child(3){width:180px;left:610px;top:40px;rotate:-9deg}
.post{--w:590px;background:var(--hue);color:var(--on);font-family:Gabarito}.post .words{padding-bottom:92px}.post h1{font-weight:800;letter-spacing:-.02em;line-height:1}.post .by{font-weight:600;font-size:30px}
.post .cover{position:absolute;left:640px;top:0;width:560px;height:630px;container-type:size}
.shape{position:absolute;--d:92cqw;left:50%;top:50%;width:var(--d);height:var(--d);translate:-50% -50%;background:var(--deep)}
.disc .shape,.arch .shape,.band .shape,.quarter .shape{border-radius:50%}.rings .shape{--d:116cqw;border-radius:50%;background:radial-gradient(closest-side,var(--deep) 42%,transparent 42.4% 58%,var(--deep) 58.4% 76%,transparent 76.4% 90%,var(--deep) 90.4% 99.5%,transparent)}
.ob{--u:74cqw;position:absolute;left:50%;top:50%;width:calc(var(--u)*var(--s));aspect-ratio:1;transform:translate(-50%,-50%) translate(calc(var(--u)*var(--x)),calc(var(--u)*var(--y))) rotate(var(--r))}.ob img{width:100%;height:100%}
"""
# Largest headline size that keeps the words in their column and clear of the line below.
FIT = """async ([max, room]) => { await document.fonts.ready; await Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode(); }));
 const h = document.querySelector('h1'), box = document.querySelector('.words'), p = box.querySelector('p'); let s = max;
 for (; s > 34; s -= 2) { h.style.fontSize = s + 'px'; if (h.scrollWidth <= box.clientWidth && h.offsetHeight + (p ? p.offsetHeight + 20 : 0) <= room) break; } return s; }"""
BY = '<div class="by"><img src="/img/opt/avatar-160.jpg" alt="">%s</div>'
esc = html.escape


def site_card(title, line, pic):
    if isinstance(pic, tuple):
        art = '<div class="art">' + "".join(f'<img src="/blog/g/art/{a}.webp" alt="">' for a in pic) + "</div>"
    elif isinstance(pic, list):
        art = f'<div class="shot back"><img src="{pic[1]}" alt=""></div><div class="shot front"><img src="{pic[0]}" alt=""></div>'
    else:
        art = f'<div class="shot one"><img src="{pic}" alt=""></div>'
    who = "shalomkarr.com" if title == "Shalom Karr" else "Shalom Karr"
    return f'<body class="site">{art}<div class="words"><h1>{esc(title)}</h1><p>{esc(line)}</p>{BY % who}</div>'


def tag(s, key, value):
    """Sets one meta tag's content; the tag must already be there."""
    s, n = re.subn(r'(<meta (?:property|name)="%s" content=")[^"]*' % re.escape(key), lambda m: m[1] + esc(value), s, count=1)
    assert n, key
    return s


def point(path, name, alt):
    """Points a page's share tags and structured data at its card."""
    f = ROOT / path
    raw = f.read_bytes().decode("utf-8")
    old, new = re.search(r'property="og:image" content="([^"]*)', raw)[1], f"{SITE}/img/share/{name}.jpg"
    s = raw.replace(old, new) if old != new else raw
    s = tag(tag(tag(s, "og:image", new), "twitter:image", new), "og:image:alt", alt)
    nl = "\r\n" if "\r\n" in s else "\n"
    if 'name="twitter:image:alt"' not in s:
        s = re.sub(r'(<meta name="twitter:image" content="[^"]*">)', lambda m: m[1] + f'{nl}<meta name="twitter:image:alt" content="">', s, count=1)
    s = tag(s, "twitter:image:alt", alt)
    if 'name="robots"' not in s:
        s = re.sub(r'(<link rel="canonical")', lambda m: f'<meta name="robots" content="max-image-preview:large">{nl}{m[1]}', s, count=1)
    if s != raw:
        f.write_bytes(s.encode("utf-8"))


def posts():
    conf = (ROOT / "functions/_lib/supabase-config.js").read_text(encoding="utf-8")
    url, key = re.findall(r'SUPABASE_\w+\s*=\s*"([^"]+)"', conf)
    q = urllib.request.Request(url + "/rest/v1/posts?select=slug,title,excerpt,tags,image_url&is_published=eq.true&order=slug", headers={"apikey": key, "Authorization": "Bearer " + key})
    with urllib.request.urlopen(q, timeout=15) as r:
        return [p for p in json.load(r) if re.fullmatch(r"[a-z0-9][a-z0-9-]*", p["slug"])]


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2"}

    def log_message(self, *a): pass


def main():
    only_new = "only-new" in sys.argv
    (OUT / "blog").mkdir(parents=True, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base, made, listed = f"http://127.0.0.1:{srv.server_port}", 0, []
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 1200, "height": 630})
        g.goto(base + "/robots.txt")

        def draw(body, file, biggest, room):
            nonlocal made
            g.set_content(f'<!doctype html><base href="{base}/"><style>{CSS}</style>{body}')
            size = g.evaluate(FIT, [biggest, room])
            assert size > 34, f"headline does not fit: {file}"
            Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(OUT / file, quality=86, optimize=True, progressive=True)
            made += 1

        home = [W + "aba.webp", W + "silver.webp"]
        if not (only_new and (OUT / "home.jpg").exists()):
            draw(site_card("Shalom Karr", "I build websites, apps and Windows tools in Cleveland, Ohio.", home), "home.jpg", 112, 400)
        for path, (pic, line) in PAGES.items():
            name = path.removesuffix(".html").removesuffix("/index").replace("/", "-")
            full = html.unescape(re.search(r'property="og:title" content="([^"]*)', (ROOT / path).read_text(encoding="utf-8"))[1]).split(" | ")[0]
            title, _, rest = full.partition(": ")
            line = line or rest or "How I built it"
            line = line[0].upper() + line[1:]
            if not (only_new and (OUT / f"{name}.jpg").exists()):
                draw(site_card(title, line, pic), f"{name}.jpg", 84, 400)
            point(path, name, f"{title}: {line}. Shalom Karr")
        for x in posts():
            listed.append(x["slug"])
            if only_new and (OUT / "blog" / f"{x['slug']}.jpg").exists():
                continue
            # The blog's own code picks the colours and the objects, so a card matches its post.
            art = g.evaluate("""async ([base, p]) => { const [c, d] = await Promise.all([import(base + '/blog/g/cast.js'), import(base + '/blog/shared/page.js')]);
                d.dress(p); return [c.paint(p), c.cover(p, { size: 'l', eager: true }), p.name]; }""", [base, x])
            draw(f'<body class="post" style="{art[0]}">{art[1]}<div class="words"><h1>{esc(art[2])}</h1>{BY % "Shalom Karr’s blog"}</div>', f"blog/{x['slug']}.jpg", 82, 420)
        b.close()
    (ROOT / "functions/_lib/share-cards.js").write_text(
        "// Generated by scripts/build-share.py: posts that have their own share picture in img/share/blog/.\n"
        f"export const CARDS = new Set({json.dumps(listed, indent=2)});\n", encoding="utf-8", newline="\n")
    print(f"{made} cards drawn, {len(PAGES) + 1} pages, {len(listed)} posts")


if __name__ == "__main__":
    main()
