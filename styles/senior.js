/** Senior style: the page as a large-type book, one thing at a time. Lists and the form stay the page's own; this file only turns the pages. */
import { magnifier, glassArt } from '/styles/magnifier.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
    back: ic('<path d="M20 12H5M11 5l-7 7 7 7"/>'), next: ic('<path d="M4 12h15M13 5l7 7-7 7"/>'), home: ic('<path d="M3 11.500 12 4l9 7.500M6 9.500V20h12V9.500M10 20v-6h4v6"/>'),
    say: ic('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), stop: ic('<rect x="6" y="6" width="12" height="12" rx="1.500"/>'), pause: ic('<path d="M8.500 5.500v13M15.500 5.500v13"/>'),
    phone: ic('<path d="M6.500 3h3l1.500 5-2.200 1.700a13 13 0 0 0 5.500 5.500L16 13l5 1.500v3c0 2-1.500 3.500-3.500 3.500C10 21 3 14 3 6.500 3 4.500 4.500 3 6.500 3z"/>'), pen: ic('<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500 17.500 10"/>'), mail: ic('<path d="M3 5.500h18v13H3zM3.500 6l8.500 7 8.500-7"/>'), words: ic('<path d="M3 19 8.500 5 14 19M5 14.500h7M15 19l3-7.500 3 7.500M16 16.700h4"/>'), out: ic('<path d="M10 5H4.500v14.500H19V14M13.500 4H20v6.500M20 4l-9 9"/>'),
};

const DISH = `<svg viewBox="0 0 700 438" role="img" aria-label="Drawing of a silver covered dish"><path fill="#f5eaf1" d="M0 0h700v438H0z"/><path fill="#dcc2d4" d="M0 330h700v108H0z"/><ellipse cx="350" cy="352" rx="248" ry="24" fill="#8a5a7c" opacity=".45"/><path d="M106 326h488c-8 20-40 28-84 28H190c-44 0-76-8-84-28z" fill="#b9bfca"/><path d="M106 326h488v7H106z" fill="#f4f6fa"/><path d="M160 322c0-104 84-182 190-182s190 78 190 182z" fill="#c9ced8"/><path d="M160 322c0-104 84-182 190-182-70 34-108 100-110 182z" fill="#eef1f6"/><path d="M470 322c0-64-20-118-58-160 74 24 128 82 128 160z" fill="#98a0b0"/><path d="M222 290c6-54 32-92 74-116" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><circle cx="350" cy="122" r="20" fill="#d9a640"/><circle cx="344" cy="116" r="7" fill="#fff0b8"/><path d="M328 144h44v-7h-44z" fill="#8f5d14"/></svg>`;
const PHONE = `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#f3c352" d="M0 0h320v200H0z"/><path d="M96 104c6-22 20-32 36-32h56c16 0 30 10 36 32l14 58c2 10-4 16-14 16H96c-10 0-16-6-14-16z" fill="#47183c"/><path d="M62 78c-4-34 40-52 98-52s102 18 98 52c-1 12-8 16-20 14l-24-4c-9-2-12-8-11-18-26-8-60-8-86 0 1 10-2 16-11 18l-24 4c-12 2-19-2-20-14z" fill="#701a5b"/><path d="M78 62c10-16 42-24 82-24" fill="none" stroke="#c98ab6" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="124" r="38" fill="#fffdfb"/>${[...Array(10)].map((_, i) => `<circle cx="${(160 + 26 * Math.cos(i * 0.58 - 2.6)).toFixed(1)}" cy="${(124 + 26 * Math.sin(i * 0.58 - 2.6)).toFixed(1)}" r="5.500" fill="#47183c"/>`).join('')}<circle cx="160" cy="124" r="11" fill="#d9a640"/></svg>`;

// My projects in everyday words, in the order of the page.
const WORDS = {
    aba: 'This website helps parents of children with autism find care. The first thing it shows them is which center is near home.',
    silver: 'This is a quiet, gentle website for a therapy practice. Visitors start with who they are, or what is on their mind. Then they book a first call.',
    music: 'This plays music, and only songs that were checked and allowed. You can look for a Hebrew song by typing in English letters.',
    shul: 'This is a synagogue’s website. It shows the prayer times and counts down to the next service. People can also give a donation. It is in Hebrew and in English.',
    video: 'This is a free program for Windows computers. It takes a folder of videos and joins them into one long movie, with titles and music.',
    dinner: 'People order food from a caterer on this website. The staff see the orders, the bills and what is in stock, all in one place.',
    handy: 'This is the website of a handyman in Cleveland. As it says there: small jobs, big difference.',
    news: 'This brings news to the yeshiva community. You can read it on the website, or get it as text messages.',
    kollel: 'This is a website for a study hall. It shows the prayer times and the classes. People can also give a donation.',
    led: 'This shop sells house numbers that light up, so people can find your house in the dark.',
    games: 'Here you can play chess against the computer. There are also checkers, connect four, and a tic-tac-toe game that nobody can beat.',
    tools: 'These are small helpers for a document, a picture, music or a video. Your files never leave your own computer.',
    jtech: 'Here, thousands of people in the Jewish community talk about phones and computers. I help keep order, and I write some of the programs it runs on.',
    filter: 'This program keeps unwanted websites off a Windows computer, and it is hard to switch off. I am still testing it, so it still misses things.',
};
// The long lists in everyday words: address (or name), how the page's own text starts, and the plain version. If the page's text changes, the page's text is shown.
const LIST = [
    ['video-tool.shalomkarr.com', 'A free Windows', 'video'], ['filter.shalomkarr.com', 'A Windows content', 'filter'], ['skmusic.shalomkarr.com', 'A fast, kosher', 'music'], ['addressitled.com', 'Website for Ill', 'led'], ['tlkollel.com', 'Beis medrash', 'kollel'], ['khalyereim.com', 'Synagogue platform', 'shul'], ['sknews.shalomkarr.com/feed', 'Real-time news', 'news'], ['tools.shalomkarr.com', 'A unified', 'tools'], ['games.shalomkarr.com', 'A collection of', 'games'], ['beta.ontargetaba.com', 'ABA therapy to', 'aba'],
    ['telsheyeshiva.edu/sgo', 'A giving page', 'This page is for giving to Telshe Yeshiva. It explains the scholarship tax credits in plain words, and works out how much you can give.'],
    ['silverblueconnections.com', 'A safe place', 'Therapy for children, teenagers, adults and families, in Cleveland Heights and over the internet.'],
    ['shmuelgoldstein.com', 'Life & Relationship', 'The website of a life and relationship coach. It is about honest conversation and better relationships.'],
    ['everychildaba.com', 'Every Child ABA is', 'A website for a company that helps children with autism in their own homes.'],
    ['newbridgesaba.org', 'Building Skills', 'A website for a company that helps children with autism learn new skills, one step at a time.'],
    ['baltcrn.org', 'A website for Balt', 'Simple guides for people in Maryland who need help with food, health care and other needs.'],
    ['luach.shalomkarr.com/cmh/scroll', 'Multi-tenant', 'A screen for the synagogue wall. It shows the prayer times and the weather, and it keeps working when the internet is down.'],
    ['forums.jtechforums.org/u/shalom_karr', 'Moderator at', 'I help look after this meeting place on the internet. People there talk about filtered phones, and I wrote many of my how-to guides there.'],
    ['thehockcleveland.netlify.app', 'A community news', 'Local news, events and deals for Cleveland, by weekly email and by WhatsApp.'],
    ['sknews.shalomkarr.com', 'This is the website', 'News that comes to your phone as text messages, gathered from many websites.'],
    ['skbrutes.netlify.app', 'An educational', 'A short lesson that shows how quickly a computer can guess a four-number code, and why good passwords matter.'],
    ['convert.shalomkarr.com', 'Turns video', 'Changes a video, song, picture or document into the kind you need. Your files stay on your own computer.'],
    ['skfilter.netlify.app', 'A comprehensive', 'Helps the person in charge of a group chat keep unwanted messages out.'],
    ['pdf.shalomkarr.com', 'Merge, reorder', 'Put pages from documents and pictures together, change their order, write on them and sign them. Your files stay on your own computer.'],
    ['yshandymen.com', 'Handyman in Clev', 'A handyman in Cleveland. From a dripping faucet to the shelf that never got hung.'],
    ['github.com/shalom-karr/torah-anytime-downloader', 'Torah-Anytime', 'A program that saves Torah classes from TorahAnytime on your computer, to watch or to hear.'],
    ['github.com/shalom-karr/kiosk-exit-guard', 'A 7.9 MB', 'Locks a Windows computer, so that people in a public place can use it for one thing only.'],
    ['github.com/shalom-karr/shul-widget-published-app', 'An Android home', 'Shows a synagogue’s prayer times on the first screen of an Android phone.'],
    ['ytakollel.com', 'The ytakollel.com', 'An easy web address that took people straight to a fundraising page for Kollel Tiferes Avigdor.'],
    ['unfilter.kosherandroid.com', 'A powerful tool', 'Opens up a filtered phone again, so that it can use the whole internet.'],
    ['github.com/jtech-forums/jtechtools', 'The Discourse', 'The extra parts I wrote for JTech Forums, a meeting place on the internet for thousands of people.'],
];
const OPEN = {
    'Hack GitHub commit dates': 'A small joke with a point. It fills in a chart that shows how busy a programmer was. Mine spells “Shalom Karr dev”. Get to know people by talking to them, not by their chart.',
    'JtechTools': 'The extra parts I wrote for JTech Forums, a meeting place on the internet.', 'SK Music': 'Music with only songs that were checked and allowed. You can find Hebrew songs by typing in English letters.',
    'JTech Appstore': 'A place to find apps for filtered phones. Someone looks at each app before it goes in.', 'Otzar Hachochma Filter': 'Makes a Windows computer open one thing only: the Otzar Hachochma library.',
    'SK-Tools': 'Small helpers for documents, pictures, music and video. Your files stay on your own computer.', 'Shul Widget': 'Shows a synagogue’s prayer times on the first screen of an Android phone.',
    'Torah Anytime Downloader': 'Saves Torah classes from TorahAnytime on your computer, to watch or to hear.', 'SK Video Downloader': 'Saves videos from web pages on your computer.', 'kiosk-exit-guard': 'Locks a Windows computer, so that people in a public place can use it for one thing only.',
    'ShalomKarr Filter': 'Keeps unwanted websites off a Windows computer. I am still testing it.', 'AI Number Blocklist': 'A list of more than 44,000 phone numbers used by computer callers, so that your phone can refuse them.', 'Photo Sheet': 'Fits photos of any shape on one page to print, with little empty space.',
    'sktask': 'Shows what a Windows computer is busy with, and closes programs that are stuck.', 'Markdown viewer': 'Opens and changes a plain kind of text document on a Windows computer.', 'TV Modes': 'Lets you use a television as the screen of a Windows laptop.',
    'SK Print': 'Send a document or picture from anywhere, and print it when you get to the printer. A secret number keeps it private.', 'GroupMe AI Archive': 'Keeps all the old messages of a group chat, and answers questions about them.', 'Camp Movie Maker': 'Joins a folder of videos into one long movie, with titles and music.', 'Video Frame Grabber': 'Stops a video at any moment, and saves that moment as a clear picture.',
};
const DOES = [
    [ic('<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9.500 20v-6h5v6"/>'), 'Websites for small businesses', 'For local businesses that need calls, bookings or orders. You deal with me from the first talk to the last fix.'],
    [ic('<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z"/>'), 'Websites for therapists and clinics', 'The website answers what a parent or client asks first. Private things stay private.'],
    [ic('<path d="M12 6.500C9.500 5 6.500 4.500 3 4.500V18c3.500 0 6.500.5 9 2 2.500-1.500 5.500-2 9-2V4.500c-3.500 0-6.500.5-9 2zM12 6.500V20"/>'), 'Websites for synagogues and schools', 'Prayer times, classes, donations, and screens for the lobby.'],
    [I.phone, 'Telephones for a business', 'I set up the phones, move your number, and arrange the menus and the text messages.'],
    [ic('<path d="M6 3h8.500L19 7.500V21H6zM14 3v5h5M9 12.500h7M9 16.500h7"/>'), 'Less typing in the office', 'Forms, payroll and schedules pass their information along, so nobody has to type it twice.'],
    [ic('<path d="M4 5h16v11H9l-5 4zM8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>'), 'Computer helpers', 'I connect a computer helper, called AI, to your email and papers. It has limits, and someone watches how it does.'],
    [ic('<path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2.500"/>'), 'Safety checks', 'I look for a way into your website before a stranger does. The owner has to say yes in writing first.'],
    [ic('<path d="M5 5h14v10H5zM2.500 19h19"/>'), 'Programs for computers and phones', 'For when a website is not enough. I make them for flip phones too.'],
];
const ASK = [
    ['write-name', 'from_name', 'What is your name?', 'Please type your name.'], ['write-email', 'from_email', 'What is your email address?', 'Please type your whole email address. It looks like this: name@example.com'],
    ['write-about', 'subject', 'What is it about?', ''], ['write-message', 'message', 'What would you like to tell me?', 'Please type a few words first.'],
];
const HELP = { 'write-name': '', 'write-email': 'I need it to write back to you.', 'write-about': 'A few words are enough. You can also leave this empty.', 'write-message': 'Take all the time you need.' };

export function start({ stops }) {
    const sites = stops.filter(s => WORDS[s.dataset.stop]), form = $('#contact-form'), field = n => form.elements[n];
    const book = ['top', ...sites.map(s => s.id), 'services', 'about', 'blog', 'contact', 'everything', 'projects', 'skills', 'opensource'];
    const letter = [...ASK.map(a => a[0]), 'write-check'];
    let view = '', leaving = null, sent = false, saved = {};
    try { saved = JSON.parse(localStorage.getItem('sk_senior')) || {}; } catch { /* storage blocked */ }
    const keep = () => { try { localStorage.setItem('sk_senior', JSON.stringify(saved)); } catch { /* storage blocked */ } };

    // --- The pages -------------------------------------------------------------------
    const head = (where, title) => `<p class="where">${where}</p><h2 tabindex="-1">${title}</h2>`;
    const note = 'It opens my blog on this same page. To come back here, press the Back arrow at the top of your browser.';
    const pages = {
        top: () => `<div class="hello"><div><p class="where">You are on the first page.</p><div class="oval"><img src="/img/opt/portrait-800.webp" width="800" height="800" alt="Shalom Karr in a dark suit and tie"></div><h1 tabindex="-1">Hello, I’m Shalom Karr.</h1><p>I make websites and computer programs in Cleveland, Ohio. What would you like to do?</p></div>
<div><nav class="choices" aria-label="What would you like to do?">${[[sites[0].id, '<img src="/img/work/aba-700.webp" width="700" height="438" alt="">', 'See websites I made'], ['services', '<img src="/img/work/handy-700.webp" width="700" height="438" alt="">', 'How I can help you'], ['blog', '<img src="/img/lakefront/still.webp" width="836" height="470" alt="" style="object-position:80% 60%">', 'Read a story from my blog'], ['contact', PHONE, 'Call me, or write to me']].map(([id, pic, say]) => `<a class="choice" href="#${id}">${pic}<span class="say">${say}</span>${I.next}</a>`).join('')}</nav><p class="also"><a href="#everything">See everything else on this website</a></p></div></div>`,
        services: () => `${head('You are reading how I can help you.', 'How I can help you')}<p>I am one person in Cleveland, Ohio. I also work with people in other places, over the internet.</p><ul class="sr-list does">${DOES.map(([i, h, p]) => `<li>${i}<h3>${h}</h3><p>${p}</p></li>`).join('')}</ul><p>The price depends on the work, so please ask me.</p><div class="sr-go"><a class="btn" href="#contact">Tell me what you need</a><a class="btn line" href="/services/">Read more about my services</a></div>`,
        about: () => `<div class="sr-two"><div class="sr-words">${head('You are reading about me.', 'About me')}<p>I make websites, and I also make the part behind them that visitors never see. A family uses one side to find a therapist. The office opens the other side every morning.</p><p>I make websites for synagogues and local businesses too. I set up computer helpers, and I check that websites are safe.</p><p>On <a href="https://forums.jtechforums.org/u/Shalom_Karr" target="_blank" rel="noopener">JTech Forums</a>, I help keep order and write guides for other people.</p></div><div class="plate-pic"><img src="/img/opt/portrait-800.webp" width="800" height="800" alt="Shalom Karr in a dark suit and tie"></div></div>`,
        blog: () => `${head('You are looking at stories from my blog.', 'Read a story')}<p>Press the name of a story to read it. ${note}</p><div class="sr-go"><a class="btn line" href="/blog/">See all my stories</a></div>`,
        contact: () => `${head('You are on the page for calling or writing.', 'Call me, or write to me')}<a class="number" href="tel:+12164516698">216-451-6698</a><div class="sr-go"><a class="btn" href="tel:+12164516698">${I.phone}Call this number</a><a class="btn line" href="sms:+12164516698">Send a text message</a></div><p class="note">If this computer cannot make calls, dial the number on your own telephone.</p><ul class="sr-list"><li><h3>Write to me here</h3><p>I ask four short questions, one at a time. You can look it over before you send it.</p><p><a class="btn line" href="#write-name">${I.pen}Start writing</a></p></li><li><h3>Or write your own email</h3><p>Send it to this address:</p><p><a href="mailto:shalomkarr@gmail.com">shalomkarr@gmail.com</a></p></li></ul>`,
        everything: () => `${head('You are looking at the list of everything here.', 'Everything on this website')}<ul class="sr-list">${[['#projects', 'All my projects', 'Every website and program, in one list.'], ['#services', 'How I can help you', 'What I can make or set up for you.'], ['#about', 'About me', 'Who I am and what I do.'], ['#blog', 'Stories from my blog', 'The newest stories.'], ['#contact', 'Call me, or write to me', 'My telephone number and my email address.'], ['#skills', 'What I work with', 'A long list of names, for people who know computers.'], ['#opensource', 'Programs I share', 'Anyone may use these, and see how I made them.'], ['/work/', 'How some websites were made', 'The story behind some of my projects.'], ['/device/', 'Borrow my phone', 'Try my phone apps here, on the screen.'], ['https://github.com/Shalom-Karr', 'GitHub', 'The place where I keep my programs.'], ['https://forums.jtechforums.org/u/Shalom_Karr', 'JTech Forums', 'The place where I talk with others about phones and computers.'], ['https://groupme.com/join_group/104645931/ycyf6NC1', 'GroupMe', 'Send me a message in a group chat.']].map(([u, h, p]) => `<li><a href="${u}"${u[0] === 'h' ? ' target="_blank" rel="noopener"' : ''}>${h}</a><p>${p}</p></li>`).join('')}<li><button type="button" data-open-styles>Change the style of this website</button><p>The same website in other clothes. You can always come back to this one, called Senior.</p></li></ul>`,
        projects: () => `${head('You are looking at the list of all my projects.', 'All my projects')}<p>Press the name of a project to open it. I will tell you first when it is another website.</p>`,
        skills: () => `${head('You are looking at the list of what I work with.', 'What I work with')}<p>These are names for people who know computers. I have really used every one of them.</p>`,
        opensource: () => `${head('You are on the last page.', 'Programs I share')}<p>Anyone may use these, see how I made them, and change them.</p>`,
        leave: () => `${head('You are still on my website.', 'This opens another website')}<p>It is called <strong>${esc(leaving.name)}</strong>. Its address is ${esc(leaving.host)}.</p><p>It opens next to this page, in a new tab. To come back here, close that tab. This page will still be here.</p><div class="sr-go"><a class="btn" data-sure href="${esc(leaving.url)}" target="_blank" rel="noopener">${I.out}Open the other website</a><button type="button" data-stay>Stay here</button></div>`,
        'write-check': () => sent ? `${head('Your letter is finished.', 'Thank you')}<p>I will write back to your email address.</p>` : `${head('Writing to me: the last step.', 'Is everything right?')}<p>Nothing is sent until you press “Send message”.</p><dl class="check">${ASK.map(([id, n, q]) => `<div><dt>${q}</dt><dd>${esc(field(n).value.trim() || 'You left this empty.')}</dd><button type="button" data-to="${id}">Change this</button></div>`).join('')}</dl>`,
    };
    sites.forEach((s, i) => {
        const key = s.dataset.stop, img = $('img', s), a = $('a.btn', s), name = $('h2', s).textContent;
        pages[s.id] = () => `<div class="sr-two"><div class="plate-pic">${img ? `<img src="${img.getAttribute('src').replace('-700', '')}" width="1400" height="875" alt="${esc(img.alt)}">` : DISH}</div><div class="sr-words">${head(`You are looking at my work: ${i + 1}&nbsp;of&nbsp;${sites.length}.`, esc(name))}<p>${WORDS[key]}</p>${a ? `<div class="sr-go"><a class="btn" href="${esc(a.href)}" target="_blank" rel="noopener" data-name="${esc(name)}">Open this website</a></div>` : '<p class="note">This one has no page to open here.</p>'}</div></div>`;
    });
    ASK.forEach(([id, , q], i) => { pages[id] = () => `${head(`Writing to me: question ${i + 1}&nbsp;of&nbsp;${ASK.length}.`, q)}${HELP[id] ? `<p>${HELP[id]}</p>` : ''}<p class="err" role="alert"></p>`; });

    // --- What stays in place: the top, the bottom and the page between them -------------
    const page = document.createElement('div'); page.className = 'sr-page'; $('main').prepend(page);
    const words = ['Big', 'Bigger', 'Biggest'], canRead = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    $('.top .plate').insertAdjacentHTML('afterend', `<button type="button" class="sr-help" aria-expanded="false">${I.words}Reading help</button>`);
    $('.top').insertAdjacentHTML('beforeend', `<div class="sr-tools"><div class="sr-set" role="group" aria-label="Word size">${words.map((w, i) => `<button type="button" data-size="${i}">${w}</button>`).join('')}</div><div class="sr-set" role="group" aria-label="Colors"><button type="button" data-dark="">Light</button><button type="button" data-dark="1">Dark</button></div>${canRead ? `<button type="button" class="sr-say">${I.say}Read it to me</button>` : ''}</div>`);
    $('.top').append($('.top nav')); $('.top nav [data-open-styles]').lastChild.data = 'Change the style';
    document.body.insertAdjacentHTML('beforeend', `<nav class="sr-bar" aria-label="Turn the pages"><button type="button" class="prev">${I.back}Back</button><button type="button" class="home">${I.home}Home</button><button type="button" class="next">Next${I.next}</button><p class="tip">Small print? Pick up the magnifying glass.</p><button type="button" class="glass" aria-label="Magnifying glass"><span class="art">${glassArt(-86)}</span><span class="long">Magnifying glass</span><span class="short">Glass</span></button></nav>`);
    const bar = $('.sr-bar'), prev = $('.prev', bar), next = $('.next', bar);
    root.classList.add('sr');
    magnifier({ root: document.body, button: $('.glass', bar) });

    // --- Turning pages ------------------------------------------------------------------
    const known = id => Object.hasOwn(pages, id) && (id !== 'leave' || leaving);
    const open = id => { if (location.hash === '#' + id) show(id, true); else location.hash = id; };
    const run = () => letter.includes(view) ? ['contact', ...letter] : view === 'leave' ? [leaving.from, 'leave'] : book;
    const turn = step => { const r = run(), id = r[r.indexOf(view) + step]; if (id) open(id); };
    function show(id, moved) {
        if (!known(id)) id = 'top';
        if (id === 'write-check' && !sent) { const bad = ASK.find(([, n]) => !field(n).checkValidity()); if (bad) return open(bad[0]); }
        if (id !== 'write-check') sent = false;
        hush(); view = id; root.dataset.view = id;
        page.innerHTML = pages[id]();
        const section = letter.includes(id) ? 'contact' : ['projects', 'skills', 'opensource', 'blog'].includes(id) ? id : '';
        for (const s of $$('main>section')) s.toggleAttribute('data-on', s.id === section);
        const ask = ASK.find(a => a[0] === id);
        for (const l of $$('label', form)) l.toggleAttribute('data-now', !!ask && l.contains(field(ask[1])));
        form.toggleAttribute('data-check', id === 'write-check' && !sent);
        if (id !== 'write-check') $('#contact-status').textContent = '';
        const r = run(), i = r.indexOf(id);
        prev.style.visibility = i > 0 ? '' : 'hidden'; next.style.visibility = i < r.length - 1 ? '' : 'hidden';
        if (!moved) return;
        $('h1,h2', page).focus({ preventScroll: true });
        scrollTo({ top: innerHeight < 620 ? $('main').offsetTop : 0, behavior: 'instant' });
    }
    function answer() { // checks one question, then goes on
        const ask = ASK.find(a => a[0] === view), f = field(ask[1]);
        if (f.required && !f.value.trim() || !f.checkValidity()) { $('.err', page).textContent = ask[3]; f.setAttribute('aria-invalid', 'true'); f.focus(); return; }
        f.removeAttribute('aria-invalid'); turn(1);
    }
    addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)) || 'top'; if (known(id)) show(id, true); });
    prev.onclick = () => turn(-1); $('.home', bar).onclick = () => open('top'); next.onclick = () => ASK.some(a => a[0] === view) ? answer() : turn(1);
    stops.forEach((s, i) => { s.scrollIntoView = () => open(i ? sites.includes(s) ? s.id : 'contact' : 'top'); }); // the quick menu asks each stop to show itself
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); answer(); } });
    document.addEventListener('submit', e => { if (e.target === form && view !== 'write-check') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    form.addEventListener('reset', () => { sent = true; const said = $('#contact-status').textContent; show('write-check', true); $('#contact-status').textContent = said; });

    document.addEventListener('click', e => {
        const t = e.target.closest('a,button'); if (!t) return;
        if (t.dataset.go) { e.preventDefault(); e.stopPropagation(); stops[Number(t.dataset.go)].scrollIntoView(); return; }
        if (t.dataset.to) return open(t.dataset.to);
        if ('stay' in t.dataset) return open(leaving.from);
        if (t.matches('a[target=_blank]:not([data-sure])') && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            const u = new URL(t.href), title = t.dataset.name || $('h3', t)?.textContent || $('h3', t.closest('li') || t)?.textContent || t.textContent;
            leaving = { url: t.href, host: u.host.replace(/^www\./, ''), name: title.trim(), from: view }; open('leave');
        }
    }, true);

    // --- Everyday words in the long lists, again after the page refreshes them -------------
    const bare = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '').toLowerCase();
    function simplify() {
        for (const a of $$('#projects-grid a')) { const p = $('p', a), row = LIST.find(r => r[0] === bare(a.getAttribute('href'))); if (row && p.textContent.trim().startsWith(row[1])) p.textContent = WORDS[row[2]] || row[2]; }
    }
    for (const li of $$('#opensource li')) { const w = OPEN[$('h3', li).textContent]; if (w) $('p', li).textContent = w; for (const a of $$('.repo a', li)) a.textContent = a.textContent === 'Source code' ? 'See how it is made' : 'Open it'; $('.repo', li).querySelectorAll('span').forEach(s => s.remove()); }
    simplify(); new MutationObserver(simplify).observe($('#projects-grid'), { childList: true });

    // --- Word size, colors -------------------------------------------------------------------
    function dress() {
        root.dataset.seniorSize = saved.size || 0; root.toggleAttribute('data-senior-dark', !!(saved.dark ?? matchMedia('(prefers-color-scheme: dark)').matches));
        for (const b of $$('.sr-set button')) b.setAttribute('aria-pressed', 'size' in b.dataset ? Number(b.dataset.size) === (saved.size || 0) : !!b.dataset.dark === root.hasAttribute('data-senior-dark'));
    }
    $('.sr-tools').addEventListener('click', e => {
        const b = e.target.closest('.sr-set button'); if (!b) return;
        if ('size' in b.dataset) saved.size = Number(b.dataset.size); else saved.dark = !!b.dataset.dark;
        keep(); dress();
    });
    $('.sr-help').onclick = e => e.currentTarget.setAttribute('aria-expanded', e.currentTarget.getAttribute('aria-expanded') !== 'true');

    // --- Reading aloud: one short piece at a time, so Pause also works on phones --------------
    let queue = [], line = 0, talking = null, strip = null;
    function hush() { talking = null; if (!strip) return; speechSynthesis.cancel(); strip.remove(); strip = null; root.classList.remove('reading'); $$('[data-said]').forEach(n => n.removeAttribute('data-said')); }
    function speak() {
        $$('[data-said]').forEach(n => n.removeAttribute('data-said'));
        const n = queue[line]; if (!n) return hush();
        const text = (n.matches('dd') ? [...n.children].map(c => c.textContent).join(', ') || n.textContent : n.textContent).replace(/\b(\d)(\d)(\d)-(\d)(\d)(\d)-(\d)(\d)(\d)(\d)\b/g, '$1 $2 $3, $4 $5 $6, $7 $8 $9 $10').trim();
        const u = talking = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
        u.onend = () => { if (talking === u) { line++; speak(); } };
        u.onerror = () => { if (talking === u) { hush(); strip = null; } };
        n.setAttribute('data-said', ''); speechSynthesis.speak(u);
    }
    if (canRead) $('.sr-say').onclick = () => {
        hush();
        const want = 'h1,h2,h3,p,dt,dd,time,.choice,.btn,.number';
        queue = $$(want, $('main')).filter(n => n.offsetParent && n.textContent.trim() && !n.parentElement.closest(want)); line = 0;
        strip = document.createElement('div'); strip.className = 'sr-read'; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Reading aloud');
        strip.innerHTML = `<span>Reading aloud</span><button type="button" class="hold">${I.pause}Pause</button><button type="button" class="hush">${I.stop}Stop</button>`;
        document.body.append(strip); root.classList.add('reading');
        const hold = $('.hold', strip);
        hold.onclick = () => { if (talking) { talking = null; speechSynthesis.cancel(); hold.innerHTML = I.say + 'Go on'; } else { hold.innerHTML = I.pause + 'Pause'; speak(); } };
        $('.hush', strip).onclick = () => { hush(); $('.sr-say').focus({ preventScroll: true }); };
        speak();
    };
    addEventListener('pagehide', hush);

    dress(); show(decodeURIComponent(location.hash.slice(1)) || 'top', false);
    const first = decodeURIComponent(location.hash.slice(1)); if (first && known(first)) scrollTo({ top: 0, behavior: 'instant' });
}
