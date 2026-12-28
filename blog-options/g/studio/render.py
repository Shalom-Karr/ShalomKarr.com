"""Draws every object to ../art: NAME.webp (large), NAME-s.webp (small) and NAME-t.webp (nine turned views).
Usage, with the site served on port 3060: python render.py [--new] [names] </dev/null   (--new skips objects that already have their turned views; --secs N stops after N seconds)"""
import base64, io, pathlib, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent.parent / 'art'
SECS = float(sys.argv[sys.argv.index('--secs') + 1]) if '--secs' in sys.argv else 1e9
want = [a for a in sys.argv[1:] if a[0] != '-' and not a.isdigit()]
began = time.time()
def img(p, *a):
    return Image.open(io.BytesIO(base64.b64decode(p.evaluate('a=>shoot(...a)', list(a)).split(',')[1])))
def draw(p, n):
    big = img(p, n, 1000, 0, 72)
    t = Image.new('RGBA', (9 * 360, 360))
    for i in range(9): t.paste(img(p, n, 540, (i - 4) * .1, 24).resize((360, 360), Image.LANCZOS), (i * 360, 0))
    big.resize((800, 800), Image.LANCZOS).save(OUT / f'{n}.webp', quality=82, method=6)
    big.resize((360, 360), Image.LANCZOS).save(OUT / f'{n}-s.webp', quality=78, method=6)
    t.save(OUT / f'{n}-t.webp', quality=62, method=5)
with sync_playwright() as pw:
    names, i, tries = None, 0, 0
    while (names is None or i < len(names)) and time.time() - began < SECS:
        b = pw.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        try:
            p = b.new_page(); p.goto('http://localhost:3060/blog-options/g/studio/'); p.wait_for_function('window.ready', timeout=20000)
            names = names or want or p.evaluate('names')
            if '--new' in sys.argv: names = [n for n in names if not (OUT / f'{n}-t.webp').exists()]; i = 0
            for _ in range(6):
                if i >= len(names) or time.time() - began > SECS: break
                s = time.time(); draw(p, names[i]); print(names[i], round(time.time() - s, 1), flush=True); i += 1
            tries = 0
        except Exception as e:
            tries += 1; print('retry', str(e)[:80], flush=True)
            if tries > 4: raise
        b.close()
