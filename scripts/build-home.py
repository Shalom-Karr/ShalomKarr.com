"""Writes index.html: the stops, the style picker and the page text live here. Then run: node scripts/prerender.js"""
import os
import re, html
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace("\\","/")+"/"
old=open(R+"old/index.html",encoding="utf-8").read().replace("href=\"/favicons/","href=\"favicons/")
redir=re.search(r"<script>\s*/\* Canonical host.*?</script>",old,re.S)[0]
ld=re.search(r'<script type="application/ld\+json">.*?</script>',old,re.S)[0]
import json as _j
def _ld():
    g=_j.loads(re.search(r">(.*)</script>",ld,re.S)[1]); p,w=g["@graph"]
    p.update({"jobTitle":"Web Developer and AI Engineer","image":"https://shalomkarr.com/img/opt/portrait-800.webp","description":"Web developer in Cleveland, Ohio. Builds websites and apps, connects AI to everyday tools, automates office work and sets up phone systems.","knowsAbout":["Web development","Web design","AI integration","Workflow automation","Security testing","SIP and Telnyx phone systems","JavaScript","TypeScript","Python","Rust","Go","Kotlin","PostgreSQL","Supabase","Cloudflare Workers","Discourse plugins","Search engine optimization"]})
    w["name"]="Shalom Karr"
    g["@graph"].append({"@type":"ProfessionalService","@id":"https://shalomkarr.com/#business","name":"Shalom Karr, Web Developer","url":"https://shalomkarr.com/","image":"https://shalomkarr.com/img/opt/portrait-800.webp","telephone":"+1-216-451-6698","email":"shalomkarr@gmail.com","founder":{"@id":"https://shalomkarr.com/#person"},"address":{"@type":"PostalAddress","addressLocality":"Cleveland","addressRegion":"OH","addressCountry":"US"},"areaServed":[{"@type":"City","name":"Cleveland"},{"@type":"Country","name":"United States"}]})
    g["@graph"].append({"@type":"ItemList","name":"Featured projects","itemListElement":[{"@type":"ListItem","position":n,"item":{"@type":"CreativeWork","name":s[1],"url":s[3],"description":s[2],"creator":{"@id":"https://shalomkarr.com/#person"}}} for n,s in enumerate([s for s in STOPS if s[3] and s[3][0]!="#" and s[0]!="jtech"],1)]})
    return '<script type="application/ld+json">\n'+_j.dumps(g,ensure_ascii=False)+'\n</script>'
icons=re.search(r'<link rel="icon" href="favicons/favicon\.ico".*?<link rel="manifest"[^>]*>',old,re.S)[0].replace('href="favicons','href="/favicons')
E=html.escape
D="I build websites, apps and Windows tools in Cleveland, Ohio. Come in and look around. It’s all stuff I made."
STOPS=[
("home","Shalom Karr",None,None,None),
("aba","On Target ABA","For a parent looking for autism services, the first question is often “What’s near me?” So the center finder is right on the first page.","https://beta.ontargetaba.com/","Visit On Target ABA"),
("silver","Silverblue Connections","A quiet welcome to a therapy practice. Visitors start with who they are or what’s on their mind, then book a first call.","https://silverblueconnections.com/","Visit Silverblue"),
("music","SK Music","A filtered music player. The search understands Hebrew typed in English letters, and it runs entirely in your browser.","https://skmusic.shalomkarr.com","Play some music"),
("shul","Khal Yereim","A shul’s website: prayer times, a countdown to the next minyan, donations, and pages in Hebrew and English.","https://khalyereim.com","Visit Khal Yereim"),
("video","Camp Movie Maker","A free Windows program that joins a folder of videos into one long movie, with title blocks, music and transitions.","https://video-tool.shalomkarr.com/","Get the program"),
("dinner","Dinner Done","Online ordering for a caterer. Staff follow stock, invoices and orders on their own dashboard.",None,None),
("handy","Y.S. Handymen","A Cleveland handyman’s website. Small jobs, big difference.","https://YSHandymen.com","Visit Y.S. Handymen"),
("news","SK News","News for the yeshiva community, with a live feed, text alerts and group chats.","https://sknews.shalomkarr.com/feed","Read the feed"),
("kollel","Torah Life Kollel","A study hall’s website with a changing prayer schedule, class listings and donations.","https://tlkollel.com/","Visit the kollel"),
("led","AddressIt LED","A shop for house numbers that light up, so people can find you in the dark.","https://addressitled.com/","See the signs"),
("games","SK Games","Chess against the computer, checkers, connect four, and a tic-tac-toe you can’t beat.","https://games.shalomkarr.com/","Play a game"),
("tools","SK Tools","Edit PDFs and convert video, audio and images in your browser. Your files never leave your computer.","https://tools.shalomkarr.com/","Open the toolbox"),
("jtech","JTech Forums","I’m a moderator here, and I write the plugins it runs on. It’s a Jewish tech community of thousands.","https://forums.jtechforums.org/","Visit the forum"),
("filter","ShalomKarr Filter","My own internet filter for Windows. It works at several layers at once and is hard to switch off. It’s in beta, so it still misses things.","https://filter.shalomkarr.com/","See how it works"),
("lot","This lot is free","Got an idea, a question or a weird computer problem? Come say hi. I take on freelance work too.","#contact","Say hi"),
]
import os
def shot(k,t):
    return f'<figure class="shot"><img src="/img/work/{k}-700.webp" srcset="/img/work/{k}-700.webp 700w, /img/work/{k}.webp 1400w" sizes="(max-width:820px) 92vw, 60vw" width="1400" height="875" alt="{t} home page" loading="lazy" decoding="async"></figure>' if k not in("dinner","lot") else ""
def ic(d): return f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'
IC=dict(
mail=ic('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
phone=ic('<path d="M5 4h4l2 5-2.6 1.6a12 12 0 0 0 5 5L15 13l5 2v4a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.600A1.500 1.500 0 0 1 5 4z"/>'),
text=ic('<path d="M4 5h16v11H11l-4.500 4V16H4z"/><path d="M8 9h8M8 12.300h5"/>'),
group=ic('<circle cx="9" cy="9" r="3.200"/><path d="M3 19c.3-3.300 2.800-5 6-5s5.700 1.700 6 5"/><path d="M15.500 6.200a3 3 0 0 1 0 5.600M17.500 14.500c2 .6 3.300 2.100 3.500 4.500"/>'),
code=ic('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>'),
forum=ic('<path d="M12 3 5 5.600v5.900c0 4.400 2.900 7.700 7 9.500 4.100-1.800 7-5.100 7-9.500V5.600z"/><path d="m9 12 2.200 2.200L15.200 10"/>'),
brush=ic('<path d="M12 3a9 9 0 1 0 0 18c1.600 0 2-1 1.600-2.100-.5-1.400.3-2.400 1.700-2.400H18a3 3 0 0 0 3-3.200C20.700 7.100 16.800 3 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.500" r="1"/><circle cx="16" cy="10" r="1"/>'),
street=ic('<path d="M3 16v-3.500l2-1 2-4h8l3 4 3 1V16"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/><path d="M9.500 16.500h5"/>'),
studio=ic('<rect x="3" y="5" width="13" height="9" rx="1.500"/><path d="M8 18h11.500a1.500 1.500 0 0 0 1.500-1.500V9"/>'),
bold=ic('<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>'),
kids=ic('<path d="M12 3c4 0 6.500 3 6.500 6.500S16 16 12 16s-6.500-3-6.500-6.500S8 3 12 3zM12 16l-1.500 2h3zM12 18c0 1.500 2 1.500 2 3"/>'),
senior=ic('<circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6M10 7.500v5M7.500 10h5"/>'),
lakefront=ic('<path d="M18 13.500A7.500 7.500 0 1 1 10.500 4a6 6 0 0 0 7.500 9.500zM3 21c1.500-1.300 3-1.300 4.500 0s3 1.300 4.500 0 3-1.300 4.500 0 3 1.300 4.500 0"/>'),
silverblue=ic('<rect x="4" y="3" width="16" height="18" rx="1.500"/><path d="M12 3v18M4 12h16"/>'),
ontarget=ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.300"/>'),
old=ic('<path d="M4 12a8 8 0 1 0 2.700-6M4 4v4.500h4.500M12 8v4.500l3 2"/>'),
therapy=ic('<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>'),
wix=ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.500h18M15 8.500V20M6 12h6M6 15h6"/>'),
desktop=ic('<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M9 20h6M12 16v4"/>'),
arcade=ic('<rect x="2.500" y="8" width="19" height="10" rx="5"/><path d="M8 11v4M6 13h4"/><circle cx="16" cy="13" r="1.300"/>'),
restaurant=ic('<path d="M7 3v7a2.500 2.500 0 0 1-5 0M4.500 3v18M7 3H2.500M17 3c-2.500 1-3.500 4-3.500 7.500H17zM17 3v18"/>'),
shop=ic('<path d="M3 5h2.500l2 10.500h10L20 8H6.200"/><circle cx="9" cy="19" r="1.500"/><circle cx="16.500" cy="19" r="1.500"/>'),
phone2=ic('<rect x="6.500" y="2.500" width="11" height="8.500" rx="1.500"/><rect x="6.500" y="12.500" width="11" height="9" rx="1.500"/><path d="M9.500 16h.1M12 16h.1M14.500 16h.1M9.500 18.700h.1M12 18.700h.1M14.500 18.700h.1"/>'),
terminal=ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12.500 15H17"/>'),
shul=ic('<path d="M6 21v-9a6 6 0 0 1 12 0v9zM12 6v15M6 13h12M4 21h16"/>'),
paper=ic('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 8.500h7M7 12h3M7 15h3M12.500 12H14M12.500 15H14"/>'),
flag=ic('<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>'),
stamp=ic('<rect x="4" y="3.500" width="16" height="17" rx="2.500"/><circle cx="12" cy="10.500" r="3.500"/><path d="M8.500 17h7"/>'),
)
STYLES=[("studio","Studio","Clean and polished, with big pictures of the work. This is the main one.","Professional"),("kids","Kids","Big buttons, few words, and lots of things to tap.","Easy to use"),("senior","Senior","Large words, one thing at a time, and a magnifying glass.","Easy to use"),("lakefront","Lakefront","One night on the lake with Cleveland across the water, from dusk to first light.","Fun"),("street","Street","Drive past everything I’ve built, find the donuts, run the race.","Fun"),("desktop","Computers","Pick a Windows, Omarchy, Linux or Mac computer and click around.","Fun"),("arcade","Arcade","Pick a project, press start.","Fun"),("restaurant","Restaurant","My projects, served hot.","Fun"),
("bold","Bold","Huge letters and a spinning ring of my sites.","Professional"),("silverblue","Airy","Soft blues, moving pictures and lots of room to breathe.","Professional"),("ontarget","Playful","Bright colors, big rings and a friendly welcome.","Professional"),("therapy","Therapy","Warm and calm, for a practice people trust.","Professional"),("shop","Shop","Browse the shelves and fill a cart.","Professional"),("wix","Wix","Drag things around. Go on, you know you want to.","Professional"),
("old","Old design","My site as it was until now, word for word.","Community"),("shul","Shul","The notice board in the lobby.","Community"),("phone","Kosher phone","The whole site on a flip phone.","Community"),("paper","Newspaper","All the projects fit to print.","Community"),("terminal","Terminal","For people who like a blinking cursor.","Community")]
STYLES=[x for x in STYLES if x[0]=="old" or os.path.exists(R+"styles/"+x[0]+".css")] # a style is offered once its files exist
def stop(i,s):
    k,t,p,u,b=s
    if i==0: return f'''<li class="stop first on" data-stop="home"><h1>Shalom Karr</h1><p>{D}</p><div class="go"><a class="btn" href="#stop-aba" data-go="1">See the work</a><a class="btn line" href="#projects">See everything I’ve built</a></div></li>'''
    if not u: return f'<li class="stop" id="stop-{k}" data-stop="{k}"><h2>{t}</h2><p>{p}</p></li>'
    ext='' if u[0]=="#" else ' target="_blank" rel="noopener"'
    return f'<li class="stop{" end" if k=="lot" else ""}" id="stop-{k}" data-stop="{k}">{shot(k,t)}<h2>{t}</h2><p>{p}</p><a class="btn" href="{u}"{ext}>{b}</a></li>'
stops="\n".join(stop(i,s) for i,s in enumerate(STOPS))
mapp="".join(f'<li><a href="#stop-{s[0]}" data-go="{i}" aria-label="{E("Start" if i==0 else s[1])}"><span aria-hidden="true">{"Start" if i==0 else s[1]}</span></a></li>' for i,s in enumerate(STOPS))
T="Shalom Karr | Web Developer in Cleveland, Ohio"
M="Web developer in Cleveland, Ohio. I build websites and apps, connect AI to the tools you use, and automate office work. See my projects or say hi."
LOOKS="".join(f"<h3>{g}</h3>"+"".join(f'<a href="?style={k}" data-style-pick="{k}"><img src="/img/looks/{k}.webp" width="640" height="400" alt="" loading="lazy" decoding="async">{IC["phone2" if k=="phone" else k]}<b>{n}</b><span>{d}</span></a>' for k,n,d,h in STYLES if h==g) for g in("Professional","Easy to use","Fun","Community") if any(x[3]==g for x in STYLES))
STAMPS="".join(f'<li data-stamp="{s[0]}">{"Home" if i==0 else s[1]}</li>' for i,s in enumerate(STOPS))
FP=R+"styles/footer.html"
FOOT=open(FP,encoding="utf-8").read().strip() if os.path.exists(FP) else '<footer><div class="end-road"></div><p>© <span id="year">2026</span> Shalom Karr</p></footer>'
page=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
{redir}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#00664f">
<!-- Reading the source? The street is world.js. Try window.hire() in the console. -->
<title>{T}</title>
<meta name="description" content="{M}">
<meta name="author" content="Shalom Karr">
{icons}
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="https://shalomkarr.com/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://shalomkarr.com/">
<meta property="og:title" content="{T}">
<meta property="og:description" content="{M}">
<meta property="og:image" content="https://shalomkarr.com/img/share/home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Shalom Karr: I build websites, apps and Windows tools in Cleveland, Ohio. Beside it, two websites he built">
<meta property="og:site_name" content="Shalom Karr">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{T}">
<meta name="twitter:description" content="{M}">
<meta name="twitter:image" content="https://shalomkarr.com/img/share/home.jpg">
<meta name="twitter:image:alt" content="Shalom Karr: I build websites, apps and Windows tools in Cleveland, Ohio. Beside it, two websites he built">
{_ld()}
<script>
if (location.hostname === 'shalomkarr.netlify.app') location.replace(location.href.replace('shalomkarr.netlify.app', 'shalomkarr.com'));
document.documentElement.classList.add('js');
</script>
<script>
(function () {{
  var all = {[s[0] for s in STYLES]}, want = new URLSearchParams(location.search).get('style'), s;
  try {{ if (all.includes(want)) localStorage.setItem('sk_style', want); s = localStorage.getItem('sk_style'); }} catch (e) {{ s = want; }}
  if (!all.includes(s)) s = 'studio';
  if (s === 'old') {{ location.replace('/old/'); return; }}
  var d = document.documentElement, m = new Date().getMonth(); d.dataset.style = s; if (m === 11 || m < 2) d.classList.add('winter');
  ['base', s, 'footer'].concat(s === 'studio' ? 'glass' : []).forEach(function (n) {{ document.write('<link rel="stylesheet" href="/styles/' + n + '.css">'); }});
  // The main style asks early for what its first screen needs, so nothing jumps while it loads.
  if (s === 'studio') document.write('<link rel="modulepreload" href="/styles/studio.js"><link rel="modulepreload" href="/styles/glass.js"><link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>' + ['aba', 'silver'].map(function (n) {{ return '<link rel="preload" as="image" imagesrcset="/img/work/' + n + '-700.webp 700w, /img/work/' + n + '.webp 1400w" imagesizes="(max-width:820px) 92vw, 60vw">'; }}).join(''));
}})();
</script>
<noscript><link rel="stylesheet" href="/styles/base.css"><link rel="stylesheet" href="/styles/footer.css"></noscript>
<script type="module" src="/home.js"></script>
</head>
<body>
<!--ICONS:START-->
<!--ICONS:END-->
<a class="skip" href="#projects">Skip to all projects</a>
<header class="top">
<a class="plate" href="#top" data-go="0">Shalom Karr</a>
<nav aria-label="Main"><a href="#about">About</a><a href="#projects">Projects</a><a href="#opensource">Open source</a><a href="/blog/">Blog</a><a class="keep" href="#contact">Contact</a><button type="button" class="keep" data-open-styles>{IC["brush"]}Style</button></nav>
</header>
<main>
<section class="street" id="top" aria-label="Karr Street" style="--n:{len(STOPS)-1}">
<div class="stage at-0">
<canvas aria-hidden="true"></canvas>
<ol>
{stops}
</ol>
<p class="hint" aria-hidden="true">Scroll to drive</p>
<div class="game" hidden><button type="button" id="open-pass">{IC["stamp"]}<span id="pass-count">Street pass</span></button><button type="button" id="race">{IC["flag"]}Race</button><button type="button" id="light">Night</button></div>
<nav class="map" aria-label="Stops on Karr Street"><ol>{mapp}</ol></nav>
</div>
</section>

<section class="about" id="about">
<div><h2>Some of my work has a street address. Some of it lives deep inside Windows.</h2>
<p>I build both sides of a website. A family uses one side to find a therapist, and the office opens the other every morning. I also build for shuls and local businesses. There are browser apps that need no server, too, and drivers that lock a computer down.</p>
<p>These days I also put AI to work: connecting it to the tools people already use, automating the boring parts, and keeping it running. And I test security, the kind of hacking where you’re invited in. Here’s <a href="/services/">what I can build for you</a>.</p>
<p>I moderate <a href="https://forums.jtechforums.org/u/Shalom_Karr" target="_blank" rel="noopener">JTech Forums</a>, a Jewish tech community about filtered phones and kosher device tools. Most of my GroupMe and Google Apps Script tutorials started there as posts.</p></div>
<img src="/img/opt/portrait-800.webp" width="800" height="800" alt="Shalom Karr in a dark suit and tie" loading="lazy">
</section>

<section class="panel all" id="projects">
<h2>Every project</h2>
<p>Websites, apps and tools, all in one place. I also wrote about <a href="/work/">how some of them were made</a>, and you can <a href="/device/">borrow my phone</a> to try the apps right here.</p>
<ul id="projects-grid">
<!--PROJECTS:START-->
<!--PROJECTS:END-->
</ul>
</section>

<section class="kit" id="skills">
<h2>What I work with</h2>
<p>Everything here is something I’ve really built with or set up, from websites to phone systems.</p>
<dl>
<!--SKILLS:START-->
<!--SKILLS:END-->
</dl>
</section>

<section class="panel open" id="opensource">
<h2>Open source</h2>
<p>You can read, use and change the code of these. Several run every day in the communities they were made for.</p>
<ul>
<!--OPENSOURCE:START-->
<!--OPENSOURCE:END-->
</ul>
<a class="btn" href="https://github.com/Shalom-Karr" target="_blank" rel="noopener">See all my code on GitHub</a>
</section>

<section class="panel blog" id="blog">
<h2>From the blog</h2>
<ul id="blog-posts">
<!--POSTS:START-->
<!--POSTS:END-->
</ul>
<a class="btn" href="/blog/">Read the blog</a>
</section>

<section class="panel hire" id="contact">
<div><h2>Come say hi</h2>
<p>Write, call or text. Friends, questions and new projects are all welcome.</p>
<div class="ways"><a href="mailto:shalomkarr@gmail.com">{IC["mail"]}shalomkarr@gmail.com</a><a href="tel:+12164516698">{IC["phone"]}Call 216-451-6698</a><a href="sms:+12164516698">{IC["text"]}Send a text</a><a href="https://groupme.com/join_group/104645931/ycyf6NC1" target="_blank" rel="noopener">{IC["group"]}Message me on GroupMe</a><a href="https://github.com/Shalom-Karr" target="_blank" rel="noopener">{IC["code"]}GitHub</a><a href="https://forums.jtechforums.org/u/Shalom_Karr" target="_blank" rel="noopener">{IC["forum"]}JTech Forums</a></div></div>
<form id="contact-form">
<label>Your name<input type="text" name="from_name" required autocomplete="name"></label>
<label>Your email<input type="email" name="from_email" required autocomplete="email"></label>
<label>Subject<input type="text" name="subject"></label>
<label>What do you need?<textarea name="message" rows="5" required></textarea></label>
<button class="btn" id="contact-submit">Send message</button>
<p id="contact-status" role="status" aria-live="polite"></p>
</form>
</section>
</main>

<!--FOOTER:START-->
{FOOT}
<!--FOOTER:END-->

<dialog id="menu" aria-label="Quick menu"><input type="text" placeholder="Where to?" aria-label="Search the menu" role="combobox" aria-expanded="true" aria-controls="menu-list" autocomplete="off"><ul id="menu-list" role="listbox"></ul></dialog>
<dialog id="styles" aria-labelledby="styles-h"><h2 id="styles-h">Pick a style</h2><p>Same website, different outfit. I’ll remember your choice.</p><div class="looks">{LOOKS}</div><button type="button" class="btn" data-close>Close</button></dialog>
<dialog id="pass" aria-labelledby="pass-h"><h2 id="pass-h">Your street pass</h2><p id="pass-text"></p><ul class="stamps">{STAMPS}</ul><h3>Paint the car</h3><div class="paints" id="paints"></div><button type="button" class="btn" data-close>Back to the street</button></dialog>
</body>
</html>
'''
open(R+"index.html","w",encoding="utf-8",newline="\n").write(page)
