/** A phone you can use on a web page. mount(element, { height }) puts it in a section; openPhone() shows it over the whole page. */
const SMALL = matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)');
const CALM = matchMedia('(prefers-reduced-motion: reduce)');
const PHONE = '216-451-6698', TEL = '+12164516698', MAIL = 'shalomkarr@gmail.com';
const BW = 386, BH = 806, SW = 360, SH = 780; // the phone's body and its screen, before scaling

// --- The apps. `sb` is the smallest sandbox each site works in; camera, microphone and location are never allowed. ---
const JS = 'allow-scripts', SAME = JS + ' allow-same-origin', POP = ' allow-popups allow-popups-to-escape-sandbox', FORM = ' allow-forms', SAVE = ' allow-downloads', ASK = ' allow-modals';
const DENY = ['camera', 'microphone', 'geolocation', 'autoplay', 'payment', 'usb', 'display-capture', 'fullscreen'].map(n => `${n} 'none'`).join('; ');
const SITES = [
    { id: 'music', name: 'SK Music', url: 'https://skmusic.shalomkarr.com', bar: '#17090d', card: 'music', about: 'A kosher music player with Hebrew and English search. It asks browsers to run it only in its own tab, so that is where it opens.' },
    { id: 'tools', name: 'SK Tools', url: 'https://tools.shalomkarr.com', bar: '#ffffff', sb: SAME + POP + FORM + SAVE + ASK },
    { id: 'games', name: 'SK Games', url: 'https://games.shalomkarr.com', bar: '#ffffff', sb: SAME + POP + ASK },
    { id: 'siddur', name: 'Siddur', url: 'https://siddur.shalomkarr.com', bar: '#f6f2e8', sb: SAME },
    { id: 'luach', name: 'Luach', url: 'https://luach.shalomkarr.com', bar: '#1d1006', sb: SAME + POP },
    { id: 'news', name: 'SK News', url: 'https://sknews.shalomkarr.com', bar: '#07090f', sb: SAME + POP + FORM },
    { id: 'calc', name: 'Calculator', url: 'https://calculator.shalomkarr.com', bar: '#eff1f5', sb: JS },
    { id: 'frames', name: 'Frame Grabber', url: 'https://frames.shalomkarr.com', bar: '#0d1220', sb: SAME + POP + SAVE, wide: true },
    { id: 'split', name: 'Contact splitter', url: 'https://contacts.shalomkarr.com', bar: '#f8fafc', sb: JS + SAVE },
    { id: 'print', name: 'SK Print', url: 'https://print.shalomkarr.com', bar: '#f8fafc', sb: SAME + POP + FORM + SAVE + ASK },
    { id: 'khal', name: 'Khal Yereim', url: 'https://khalyereim.com', bar: '#2d4356', sb: SAME + POP + FORM },
    { id: 'kollel', name: 'Torah Life Kollel', url: 'https://tlkollel.com', bar: '#f7efdf', sb: SAME + POP + FORM },
    { id: 'led', name: 'AddressIt LED', url: 'https://addressitled.com', bar: '#ffffff', sb: SAME + POP + FORM },
    { id: 'silver', name: 'Silverblue Connections', url: 'https://silverblueconnections.com', bar: '#f4f8fd', sb: SAME + POP + FORM },
    { id: 'handy', name: 'Y.S. Handymen', url: 'https://yshandymen.com', bar: '#0b1a2e', sb: SAME + POP + FORM },
];
const OWN = [{ id: 'clock', name: 'Clock' }, { id: 'phone', name: 'Phone' }, { id: 'chat', name: 'Messages' }, { id: 'photos', name: 'Photos' }, { id: 'settings', name: 'Settings' }];
const APPS = Object.fromEntries([...SITES, ...OWN].map(a => [a.id, a]));
const PAGES = [['music', 'tools', 'games', 'siddur', 'luach', 'news', 'calc', 'frames'], ['split', 'print', 'khal', 'kollel', 'led', 'silver', 'handy', 'clock']];
const DOCK = ['phone', 'chat', 'photos', 'settings'];
const NOTES = [
    ['tools', 'Edit a PDF or convert a video right here. Your files are not uploaded.'],
    ['games', 'Six classic games with nothing to install. The chess bot is ready when you are.'],
    ['frames', 'Step through a video one frame at a time and save sharp stills.'],
    ['handy', 'The website I made for a handyman in Cleveland. Small jobs, big difference.'],
];
const PHOTOS = [['aba', 'On Target ABA'], ['silver', 'Silverblue Connections'], ['handy', 'Y.S. Handymen'], ['music', 'SK Music'], ['luach', 'Luach'], ['newbridges', 'New Bridges ABA'], ['games', 'SK Games'], ['tools', 'SK Tools'], ['news', 'SK News'], ['shul', 'Khal Yereim'], ['kollel', 'Torah Life Kollel'], ['led', 'AddressIt LED'], ['goldstein', 'Shmuel Goldstein Coaching'], ['everychild', 'Every Child ABA'], ['baltcrn', 'Baltimore Community Resource Network'], ['hock', 'The Hock Cleveland'], ['video', 'Camp Movie Maker'], ['filter', 'ShalomKarr Filter'], ['jtech', 'JTech Forums']];

// --- Icons, drawn on a 64 by 64 tile: [tile colour, drawing] ---
const DOTS = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ART = {
    music: ['#2a0f16', '<circle cx="29" cy="35" r="19" fill="#12060a"/><g fill="none" stroke="#5a2a35" stroke-width="1.5"><circle cx="29" cy="35" r="15"/><circle cx="29" cy="35" r="11.5"/></g><circle cx="29" cy="35" r="7" fill="#f0525f"/><circle cx="29" cy="35" r="1.8" fill="#12060a"/><path d="M43 37V13l10-3v7l-6.500 2v18.500a5 4.300 0 1 1-3.500-.5z" fill="#ffc9a3"/>'],
    tools: ['#2563eb', '<path d="M20 51 41 30" stroke="#fff" stroke-width="8.500" stroke-linecap="round"/><path d="M37 13.500a13 13 0 0 1 9.500.2L40 20.500l3.500 3.500 6.800-6.500A13 13 0 1 1 37 13.500z" fill="#fff"/><circle cx="20" cy="51" r="2" fill="#2563eb"/><path d="M14 14l5-1 8 9-4 4-8.500-7z" fill="#ffd257"/><path d="M27 25l5 5" stroke="#ffd257" stroke-width="4"/><path d="M42 41l8 8" stroke="#ffd257" stroke-width="8" stroke-linecap="round"/>'],
    games: ['#7c3aed', '<path d="M18 53h28v-5l-4-3H22l-4 3z" fill="#e4d5ff"/><path d="M24 45c5-7 5.500-11 5.500-15h5c0 4 .5 8 5.500 15z" fill="#fff"/><rect x="24" y="26.500" width="16" height="4.500" rx="2.200" fill="#e4d5ff"/><circle cx="32" cy="18.500" r="8.500" fill="#fff"/>'],
    siddur: ['#efe5cd', '<path d="M14 15a4 4 0 0 1 4-4h30v38H18a4 4 0 0 0-4 4z" fill="#4b2417"/><path d="M14 52a4 4 0 0 1 4-4h30v6H18a4 4 0 0 1-4-2z" fill="#fff8e6"/><path d="M20 16.500h22v26H20z" fill="none" stroke="#d9a441" stroke-width="1.600"/><path d="M25 24h9.500c3.500 0 3.500 3 3.500 6 0 4.500-2.500 7-6.500 7S25 34.500 26 24" fill="none" stroke="#f1c566" stroke-width="2.800" stroke-linejoin="round"/><path d="M38 48v11l3-2.500 3 2.500V48z" fill="#b3262e"/>'],
    luach: ['#4a2710', '<rect x="12" y="14" width="40" height="38" rx="5" fill="#2a1406"/><path d="M12 19a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v5H12z" fill="#e6a92b"/><path d="M21 10v8M43 10v8" stroke="#fff0c4" stroke-width="3.500" stroke-linecap="round"/><path d="M36.500 29.500a9.500 9.500 0 1 0 5 13.500 8 8 0 0 1-5-13.500z" fill="#ffd76a"/>'],
    news: ['#0c3b3a', '<path d="M12 18a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H31L20 54V44h-2a6 6 0 0 1-6-6z" fill="#2ed8c3"/><path d="M20 21h24M20 28h24M20 35h13" stroke="#08302f" stroke-width="3.600" stroke-linecap="round"/>'],
    calc: ['#2f3a48', '<rect x="12" y="11" width="40" height="13" rx="3.500" fill="#dfe5ea"/>' + [['#ee4b2b', 12, 28], ['#7d8b9b', 26, 28], ['#ffc534', 40, 28], ['#55626f', 12, 41], ['#55626f', 26, 41], ['#4cd137', 40, 41]].map(([c, x, y]) => `<rect x="${x}" y="${y}" width="12" height="11" rx="3" fill="${c}"/>`).join('')],
    frames: ['#161d30', '<rect x="9" y="15" width="46" height="34" rx="5" fill="#ffa62b"/>' + DOTS(5, i => `<path d="M${13 + i * 8.6} 18.500h4v3.500h-4zM${13 + i * 8.6} 42h4v3.500h-4z" fill="#161d30"/>`) + '<rect x="15" y="25" width="34" height="14" rx="2" fill="#161d30"/><path d="M29 27.500v9l7.500-4.500z" fill="#fff"/>'],
    split: ['#e8edff', '<path d="M12 18a4 4 0 0 1 4-4h13v36H16a4 4 0 0 1-4-4z" fill="#4657e8"/><path d="M35 14h13a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H35z" fill="#8b97ff"/><circle cx="20.500" cy="27" r="4.500" fill="#fff"/><path d="M13 41c1-10 14-10 15 0z" fill="#fff"/><path d="M40 24h7M40 31h7M40 38h5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M32 10v44" stroke="#1d2a8f" stroke-width="2" stroke-dasharray="4 4"/>'],
    print: ['#cfc4ff', '<path d="M20 12h24v14H20z" fill="#fff"/><path d="M10 27a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v16a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#5a47b8"/><path d="M18 36h28v18H18z" fill="#fff"/><path d="M23 42h18M23 48h11" stroke="#5a47b8" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="29" r="2.300" fill="#7dffb0"/>'],
    khal: ['#33536e', '<path d="M15 53V31a17 17 0 0 1 34 0v22z" fill="#e4b93f"/><path d="M19 49V31a13 13 0 0 1 26 0v18z" fill="#12293c"/><path d="M19 49V31a13 13 0 0 1 11.500-12.900V49z" fill="#6fb3dc"/><path d="M33.500 18.100A13 13 0 0 1 45 31v18H33.500z" fill="#b8dcf1"/><path d="M19 33h26" stroke="#e4b93f" stroke-width="3"/>'],
    kollel: ['#f3e3c6', '<path d="M32 24c-7-6-14-7-21-6v29c7-1 14 0 21 6 7-6 14-7 21-6V18c-7-1-14 0-21 6z" fill="#8d1b22"/><path d="M32 28c-5-4-10.500-5-16-4.800v18.500c6-.2 11 1 16 4.800 5-3.800 10-5 16-4.800V23.200C42.500 23 37 24 32 28z" fill="#fff7e4"/><path d="M32 28v18.500" stroke="#8d1b22" stroke-width="2"/><path d="M32 21c-5-4-3-8 0-12 3 4 5 8 0 12z" fill="#e0912f"/>'],
    led: ['#142a5e', '<path d="M32 9 8 28h7v27h34V28h7z" fill="#27448c"/><rect x="17" y="29" width="30" height="19" rx="4" fill="#fffbe0"/><path d="M23.500 33.500l3-1.500v13M40 32l-6 9.500h8.500M39.500 37v8" fill="none" stroke="#d6242f" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>'],
    silver: ['#dbe7f5', '<circle cx="24.500" cy="32" r="14" fill="none" stroke="#17305f" stroke-width="6"/><circle cx="39.500" cy="32" r="14" fill="none" stroke="#7fa6d6" stroke-width="6"/><path d="M27 18.300a14 14 0 0 1 11 9.700" fill="none" stroke="#17305f" stroke-width="6"/>'],
    handy: ['#0d2340', '<path d="M27 26 15 50a4.500 4.500 0 0 0 8 4l12-24z" fill="#e9c08d"/><path d="M20 13c9-4 18-1 24 4l8 4-4.500 9-8-4-3 5.500-12-6 3-5.500c-2-3-4.500-5-7.500-7z" fill="#f77f1e"/>'],
    clock: ['#fff', '<circle cx="32" cy="32" r="24" fill="#1c2333"/><g stroke="#8791a8" stroke-width="2.500" stroke-linecap="round"><path d="M32 12v3M32 49v3M12 32h3M49 32h3"/></g><path data-hand="h" d="M32 33V21" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path data-hand="m" d="M32 33V15.500" stroke="#ffb02e" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#fff"/>'],
    phone: ['#17a35b', '<path d="M22.500 12.500c2-1 4 0 5 2l3 7c.7 1.700.2 3.200-1 4.500L26 29.500c2 4 4.500 6.500 8.500 8.500l3.500-3.500c1.300-1.200 2.800-1.700 4.500-1l7 3c2 1 3 3 2 5-2.500 6.500-7.500 9.500-14 7.500C25 45.500 18.500 39 15 26.500c-2-6.500 1-11.500 7.500-14z" fill="#fff"/>'],
    chat: ['#ff6b4a', '<path d="M11 28c0-9 9-16 21-16s21 7 21 16-9 16-21 16c-2 0-4-.2-6-.6L15 51l1.500-11.500C13 36.500 11 32.500 11 28z" fill="#fff"/><g fill="#ff6b4a"><circle cx="22.500" cy="28" r="3.300"/><circle cx="32" cy="28" r="3.300"/><circle cx="41.500" cy="28" r="3.300"/></g>'],
    photos: ['#fff', '<rect x="10" y="13" width="44" height="38" rx="6" fill="#58b7e8"/><circle cx="42" cy="24" r="5.500" fill="#ffd84d"/><path d="M10 45l13-16 11 12 6-6 14 12v-1a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill="#177a5b"/><path d="M10 45l13-16 11 12-8 10H15a5 5 0 0 1-5-5z" fill="#2aa878"/>'],
    settings: ['#56627a', '<path d="M12 20h40M12 32h40M12 44h40" stroke="#aeb9ce" stroke-width="4" stroke-linecap="round"/><g fill="#fff"><circle cx="40" cy="20" r="6.500"/><circle cx="22" cy="32" r="6.500"/><circle cx="36" cy="44" r="6.500"/></g>'],
};
const icon = id => `<i class="tile" style="background:${ART[id][0]}"><svg viewBox="0 0 64 64" aria-hidden="true">${ART[id][1]}</svg></i>`;
const line = d => `<svg class="line" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const L = {
    out: line('M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9'), dark: line('M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z'), wall: line('M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15.500 9h.01'),
    turn: line('M8 3h6a2 2 0 0 1 2 2v5M4 9v10a2 2 0 0 0 2 2h4M20 21v-4a3 3 0 0 0-3-3h-4l2.500-2.500M13 14l2.500 2.500'), sleep: line('M12 3v8M7 6a8 8 0 1 0 10 0'), shut: line('M6 6l12 12M18 6 6 18'),
    call: line('M6.500 3.500 9 8 7 10c1.500 3.500 3.500 5.500 7 7l2-2 4.500 2.500c0 2-1.500 3.500-3.500 3.500C10 20.500 3.500 14 3 7c0-2 1.500-3.500 3.500-3.500z'), chat: line('M4 5h16v11h-9l-5 4v-4H4z'), mail: line('M3 6h18v12H3zM3 7l9 7 9-7'), copy: line('M8 8h12v12H8zM4 16V4h12'), down: line('M6 9l6 6 6-6'),
};

// --- Wallpapers. `room` and `ink` tell the page around the phone which colours match. ---
const wave = (y, c, o = 1) => `<path opacity="${o}" fill="${c}" d="M-80 ${y}${' q20 -9 40 0 t40 0'.repeat(7)}V800H-80z"/>`;
const shop = (x, w, h, c, a) => `<path fill="${c}" d="M${x} ${640 - h}h${w}V640h-${w}z"/><path fill="${a}" d="M${x - 3} ${640 - h - 7}h${w + 6}v9h-${w + 6}zM${x + 4} 585h${w - 8}l5 13h-${w + 2}z"/><path fill="#ffe9a6" d="M${x + 8} 602h${w - 32}v26H${x + 8}zM${x + 10} ${650 - h}h11v15h-11zM${x + w - 21} ${650 - h}h11v15h-11z"/><path fill="#2a1f3d" d="M${x + w - 19} 602h12v38h-12z"/>`;
const tower = (x, y, w, c, lit = '') => `<path fill="${c}" d="M${x} ${y}h${w}v${800 - y}H${x}z"/><path stroke="#ffd98a" stroke-width="3" stroke-dasharray="3 7" opacity=".75" d="${lit}"/>`;
const WALLS = {
    lake: { name: 'Lake Erie', room: '#8ccff0', ink: '#0d2a48', sky: 'linear-gradient(#0f2442 0,#254a73 26%,#75527a 43%,#c45f50 53%,#14354e 53.500%)', svg: `<circle class="near" cx="282" cy="418" r="38" fill="#ffd08a"/><path d="M40 300c40-12 70 4 110-4M230 330c50-10 80 6 130-4M20 350c30-8 50 2 80-2" stroke="#e58d78" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>${wave(432, '#1d4c68')}<path class="near" d="M252 440h60M262 454h42M270 470h26" stroke="#ffb072" stroke-width="4" stroke-linecap="round" opacity=".7"/><g class="near"><path d="M-10 446c40-14 90-14 146 0l6 14H-10z" fill="#0b2033"/><path d="M71 440l5-74h22l5 74z" fill="#f5efe6"/><path d="M74 412l1.500-22h23l1.500 22z" fill="#c23b35"/><path d="M71 366h32v-5H71zM77 361v-15h20v15z" fill="#0b2033"/><path d="M80 359v-11h14v11z" fill="#fff0ad"/><path d="M74 346l13-13 13 13z" fill="#c23b35"/><path d="M97 350 400 296v52L97 357z" fill="#fff0ad" opacity=".16"/></g>${wave(482, '#174059')}`, front: wave(548, '#123449') + wave(628, '#0d283a') },
    street: { name: 'Karr Street', room: '#ffd45e', ink: '#252052', sky: 'linear-gradient(#1c1f52,#4a3f86 55%,#8a5490 80%)', svg: `<circle cx="310" cy="150" r="30" fill="#fff3c9"/><circle cx="322" cy="142" r="27" fill="#24265c"/>${DOTS(16, i => `<circle cx="${(i * 97) % 400}" cy="${30 + (i * 61) % 330}" r="${1 + i % 3 * .6}" fill="#fff" opacity=".7"/>`)}${shop(6, 70, 150, '#e2614f', '#fff1dc')}${shop(82, 84, 112, '#2f9d8f', '#ffd45e')}${shop(174, 62, 172, '#f0a63a', '#7a2f4d')}${shop(244, 80, 124, '#5a74d8', '#ffc2b0')}${shop(332, 72, 158, '#c9548a', '#ffe08a')}<path d="M0 640h400v160H0z" fill="#191a3d"/><path d="M0 640h400v10H0z" fill="#6d6a9c"/><path d="M0 700h400" stroke="#ffd45e" stroke-width="4" stroke-dasharray="26 22"/><path d="M118 672c2-11 8-12 14-12h28c8 0 13 8 17 12 12 1 15 4 15 14h-86c0-10 3-13 12-14z" fill="#ffcf33"/><path d="M130 671l4-7h12v7zM150 671v-7h10l8 7z" fill="#22305c"/><circle cx="126" cy="687" r="7.500" fill="#0d0e24"/><circle cx="174" cy="687" r="7.500" fill="#0d0e24"/>` },
    valley: { name: 'Cuyahoga Valley', room: '#a4deb0', ink: '#0f3a30', sky: 'linear-gradient(#12455a,#2f7d83 45%,#7fb79a 60%)', svg: `<path d="M0 420c60-60 120-60 190-10s140 20 210-30v420H0z" fill="#2c7560"/><path d="M0 480c90-60 150-10 220 0s120-20 180-50v370H0z" fill="#1f5c4b"/><path d="M190 800c-30-90 70-110 60-170s-70-60-50-120h30c-10 50 80 60 90 130s-40 90-20 160z" fill="#5fb6c4"/><path d="M130 566h190v52h-24c0-26-24-32-71-32s-71 6-71 32h-24z" fill="#b23a2f"/><path d="M118 568l22-30h170l22 30z" fill="#40231f"/><path d="M150 572v14M175 572v10M200 572v9M250 572v9M275 572v10M300 572v14" stroke="#5e1b17" stroke-width="5"/><path d="M0 610c50-20 100 0 140 60s30 100 40 130H0zM400 590c-50 0-90 50-80 110s0 80 0 100h80z" fill="#14473a"/><path d="M40 650l22-70 22 70zM352 640l20-66 20 66zM10 700l24-80 24 80z" fill="#0d3329"/>` },
    downtown: { name: 'Downtown at night', room: '#b7c3ff', ink: '#151a4a', sky: 'linear-gradient(#080d26,#17235a 45%,#3a3f8c 62%)', svg: `${DOTS(26, i => `<circle cx="${(i * 71) % 400}" cy="${20 + (i * 47) % 340}" r="${.9 + i % 3 * .5}" fill="#fff" opacity=".75"/>`)}${tower(0, 520, 62, '#141b46', 'M12 540v240M30 540v240M46 540v240')}${tower(66, 460, 58, '#1b2456', 'M80 480v300M96 480v300M110 480v300')}<path d="M168 560V450h8v-34h8v-26h7v-22l8-14 3-40 3 40 8 14v22h7v26h8v34h8v350h-68z" fill="#2a3575"/><path d="M182 460v340M194 430v370M210 430v370M222 460v340" stroke="#ffd98a" stroke-width="3" stroke-dasharray="4 7" opacity=".85"/><circle cx="202" cy="386" r="4" fill="#ff7a5c"/>${tower(250, 430, 56, '#1b2456', 'M264 446v340M278 446v340M292 446v340')}<path d="M250 430l28-26 28 26z" fill="#1b2456"/>${tower(312, 500, 90, '#141b46', 'M326 520v260M346 520v260M366 520v260M386 520v260')}`, front: wave(690, '#0a1030') },
    blocks: { name: 'Building blocks', room: '#ffb9d6', ink: '#3b1145', sky: '#30195c', svg: DOTS(32, i => { const x = i % 4 * 100, y = (i >> 2) * 100, c = ['#4b2a8a', '#7a2a72', '#23407f', '#a13a5e'][(i * 7 + (i >> 2)) % 4], q = (i * 5 + (i >> 2) * 3) % 4; return q === 3 ? `<circle cx="${x + 50}" cy="${y + 50}" r="34" fill="${c}"/>` : `<path fill="${c}" transform="rotate(${q * 90} ${x + 50} ${y + 50})" d="M${x} ${y}h100a100 100 0 0 1-100 100z"/>`; }) },
};
const wall = id => `<div class="paint" style="background:${WALLS[id].sky}"><svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${WALLS[id].svg}</svg>${WALLS[id].front ? `<svg class="drift" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${WALLS[id].front}</svg>` : ''}</div>`;

// --- Motion ---
const SPRING = CSS.supports('transition-timing-function', 'linear(0,1)') ? `linear(${Array.from({ length: 41 }, (_, i) => (1 - Math.exp(-i / 40 * 7) * (Math.cos(i / 40 * 9) + .7 * Math.sin(i / 40 * 9))).toFixed(4)).join()})` : 'cubic-bezier(.2,1.1,.3,1)';
/** Springs an element from wherever it is right now, so any movement can be interrupted. Resolves false if it was. */
function spring(el, to, ms = 560) {
    const now = getComputedStyle(el), from = {};
    for (const k in to) from[k] = now[k];
    el.moving?.cancel();
    Object.assign(el.style, to);
    if (CALM.matches) return Promise.resolve(true);
    el.moving = el.animate([from, to], { duration: ms, easing: SPRING });
    return el.moving.finished.then(() => true, () => false);
}
const pose = (el, to) => { el.moving?.cancel(); Object.assign(el.style, to); };
const inset = (y, x, r) => `inset(${y}px ${x}px ${y}px ${x}px round ${r}px)`;
const bright = c => parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5), 16) * .11 > 140;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

function time(zone = 'America/New_York') {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', second: '2-digit', weekday: 'long', month: 'long', day: 'numeric', hour12: true }).formatToParts(new Date()).map(x => [x.type, x.value]));
    p.h24 = p.hour % 12 + (p.dayPeriod === 'PM' ? 12 : 0);
    return p;
}
const saved = (() => { try { return JSON.parse(localStorage.getItem('karr-phone')) || {}; } catch { return {}; } })();
const prefs = { wall: WALLS[saved.wall] ? saved.wall : 'lake', dark: saved.dark ?? matchMedia('(prefers-color-scheme: dark)').matches, light: clamp(Number(saved.light) || 100, 20, 100) };
const keep = () => { try { localStorage.setItem('karr-phone', JSON.stringify(prefs)); } catch { /* storage is blocked */ } };

// --- The phone itself ---
/** Builds one running phone inside `root`. With `leave` it fills the screen as a launcher and has no drawn body. */
function build(root, { leave, height }) {
    const full = !!leave, focused = () => root.getRootNode().activeElement;
    const os = document.createElement('div');
    os.className = 'os'; os.tabIndex = -1;
    os.innerHTML = `<div class="wall"></div>
<div class="home"><div class="pages"><div class="track">${PAGES.map((p, i) => `<section class="page" aria-label="Page ${i + 1} of ${PAGES.length}">${i ? '<div class="hello"><p>Need a website?</p><div class="two"><button class="chip" data-app="chat">Text me</button><button class="chip" data-app="phone">Call me</button></div></div>' : '<div class="hello"><p data-hello></p><span>These are real websites I made. Go ahead, open one.</span></div>'}<div class="grid">${p.map(button).join('')}</div></section>`).join('')}</div></div>
<div class="dots">${PAGES.map((_, i) => `<button data-page="${i}" aria-label="Go to page ${i + 1}"></button>`).join('')}</div><div class="dock">${DOCK.map(button).join('')}</div></div>
<div class="nav"><button data-do="recents">Recent apps</button><button class="pill" data-do="home"><i></i>Home</button><span class="right"></span></div>
<div class="wins"></div><div class="recents"><ul></ul><p class="none">No apps are open. Anything you open waits here.</p></div>
<div class="lock"><div class="lockwall"></div><div class="face"><p class="big" data-clock></p><p data-date></p></div><ul class="notes"></ul><button class="unlock" data-do="unlock"><i></i>Swipe up or press here to unlock</button></div>
<div class="status">${full ? `<button data-do="leave">${L.shut}Leave the phone</button>` : '<b data-time></b>'}<button class="pull" data-do="panel" aria-label="Open quick settings">${full ? `<b data-time></b>${L.down}` : `<svg viewBox="0 0 64 16" aria-hidden="true"><path d="M1 14h3v-4H1zm5 0h3V7.500H6zm5 0h3V4.500h-3zm5 0h3V2h-3z"/><path d="M25 6.500a11 11 0 0 1 15 0l-2 2a8 8 0 0 0-11 0zM29 10.500a5 5 0 0 1 7 0L32.500 14z"/><rect x="45.700" y="3.700" width="14.600" height="9" rx="2.700" fill="none" stroke="currentColor" stroke-width="1.400"/><path d="M47.500 5.500h9v5.400h-9zM61.500 6.500h1.500v3.400h-1.500z"/></svg>`}</button></div>
<div class="scrim" data-do="shut-panel"></div>
<div class="panel" role="region" aria-label="Quick settings"><div class="tiles"><button data-do="dark">${L.dark}<span>Dark mode</span></button><button data-do="wall">${L.wall}<span>Change wallpaper</span></button>${full ? '' : `<button data-do="turn">${L.turn}<span>Turn sideways</span></button><button data-do="power">${L.sleep}<span>Go to sleep</span></button>`}</div>
<label class="slide">Brightness<input type="range" min="20" max="100" data-light></label><h2>Notifications</h2><ul class="notes"></ul><p class="quiet">Nothing new.</p><div class="ends"><button class="chip" data-do="clear">Clear all</button><button class="chip" data-do="shut-panel">Close</button></div><i class="grab"></i></div>
<div class="banner"></div><div class="say" role="status"></div>
<div class="hud" aria-hidden="true"><i></i></div><div class="dim"></div><button class="asleep" data-do="power"><b data-clock></b>Press to wake</button>`;
    function button(id) { return `<button class="ico" data-app="${id}">${icon(id)}<span>${APPS[id].name}</span></button>`; }

    root.innerHTML = full ? '<div class="stage full"></div>' : `<div class="stage"><div class="fit"><div class="tilt"><div class="spin"><div class="body">${'<i class="slab"></i>'.repeat(6)}
<button class="hw up" data-do="louder" aria-label="Volume up"><i></i><span>Volume up</span></button><button class="hw low" data-do="softer" aria-label="Volume down"><i></i><span>Volume down</span></button><button class="hw power" data-do="power" aria-label="Power"><i></i><span>Power</span></button>
<i class="frame"></i><div class="screen"><i class="hole"></i><i class="glass"></i></div></div></div></div></div>
<div class="strip"><button data-do="turn">${L.turn}<span>Turn the phone sideways</span></button></div></div>`;
    const stage = root.querySelector('.stage'), $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    (full ? stage : $('.screen')).prepend(os);

    const end = new AbortController(), on = (t, e, f, o) => t.addEventListener(e, f, { signal: end.signal, ...o });
    const [home, track, winsEl, recents, nav, lock, panel, banner] = ['.home', '.track', '.wins', '.recents', '.nav', '.lock', '.panel', '.banner'].map(s => $(s));
    let W = SW, H = SH, scale = 1, land = false, view = 'lock', asleep = false, panelOpen = false, page = 0, spot = 0, volume = 5, greeted = false, awake = true;
    let wins = [], active = null, notes = NOTES.map(([id, text]) => ({ id, text })), sound;
    const timers = {}, later = (k, f, ms) => { clearTimeout(timers[k]); timers[k] = setTimeout(f, ms); };
    const say = (html, ms = 4200) => { $('.say').innerHTML = html; $('.say').classList.add('on'); later('say', () => $('.say').classList.remove('on'), ms); };

    // Size: the drawn phone is scaled to its space, the launcher uses the real screen.
    function fit() {
        if (full) { W = stage.clientWidth; H = stage.clientHeight; land = W > H; }
        else {
            const tall = height || clamp(innerHeight * .9, 420, 880), room = tall - 74;
            stage.style.height = tall + 'px';
            [W, H] = land ? [SH, SW] : [SW, SH];
            scale = Math.min((stage.clientWidth - 36) / (land ? BH : BW), room / (land ? BW : BH), 1.15);
            $('.fit').style.transform = `translate(-50%,-50%) scale(${scale})`;
        }
        os.style.width = W + 'px'; os.style.height = H + 'px'; os.style.setProperty('--w', W + 'px');
        stage.classList.toggle('land', land); os.classList.toggle('short', H < 620 && !land);
        track.style.transform = `translateX(${-page * W}px)`;
        if (view === 'recents') cards(false);
    }

    // What is on screen, and what the keyboard may reach.
    function show(next) {
        view = next; os.dataset.view = asleep ? 'asleep' : view;
        const block = (el, no) => { el.inert = no; };
        block(home, asleep || view !== 'home' || panelOpen); block(recents, asleep || view !== 'recents' || panelOpen); block(lock, asleep || view !== 'lock' || panelOpen);
        block(nav, asleep || view === 'lock' || panelOpen); block(panel, !panelOpen); block($('.status'), asleep); block(banner, asleep || panelOpen); $('.asleep').inert = !asleep;
        $$('.page').forEach((p, i) => { p.inert = i !== page; });
        for (const w of wins) { w.el.inert = asleep || w !== active || view !== 'app' || panelOpen; w.el.classList.toggle('front', w === active && view === 'app'); }
        const a = view === 'app' && active?.app, paper = a && (a.url ? a.bar : prefs.dark ? '#12161f' : '#f4f6fa');
        os.classList.toggle('inkdark', !!paper && bright(paper));
        $('.right').innerHTML = view === 'recents' ? (wins.length ? '<button data-do="close-all">Close all</button>' : '') : a?.url ? `<a href="${a.url}" target="_blank" rel="noopener">Open in a new tab</a>` : view === 'home' ? '<button data-do="panel">Quick settings</button>' : '';
        $('.pull').hidden = view === 'lock';
        tick();
    }
    const focus = el => el?.focus({ preventScroll: true });

    // --- Time ---
    function tick() {
        clearTimeout(timers.tick);
        const t = time(), at = `${t.hour}:${t.minute}`;
        const put = (s, v) => $$(s).forEach(e => { if (e.innerHTML !== v) e.innerHTML = v; });
        put('[data-time]', at); put('[data-clock]', `${t.hour}<i>:</i>${t.minute}`); put('[data-date]', `${t.weekday}, ${t.month} ${t.day}<br>Cleveland, Ohio`);
        put('[data-hello]', t.h24 < 5 ? 'It’s late here in Cleveland.' : `Good ${t.h24 < 12 ? 'morning' : t.h24 < 18 ? 'afternoon' : 'evening'} from Cleveland.`);
        $$('[data-hand]').forEach(h => { h.style.transform = `rotate(${h.dataset.hand === 'h' ? (t.hour % 12) * 30 + t.minute / 2 : h.dataset.hand === 'm' ? t.minute * 6 : t.second * 6}deg)`; });
        $$('[data-zone]').forEach(e => { const z = time(e.dataset.zone); e.textContent = `${z.hour}:${z.minute} ${z.dayPeriod}`; });
        const seconds = view === 'app' && active?.app.id === 'clock' && !CALM.matches;
        if (awake) timers.tick = setTimeout(tick, seconds ? 1000 - Date.now() % 1000 : 60000 - Date.now() % 60000 + 20);
    }

    // --- Lock, sleep, panel ---
    function unlock(then) {
        spring(lock, { transform: `translateY(${-H * 1.05}px)` }, 620).then(done => { if (done && view !== 'lock') lock.style.visibility = 'hidden'; });
        show('home');
        if (then) return then();
        focus($(`.page:nth-child(${page + 1}) .ico`));
        if (!greeted) { greeted = true; later('banner', () => view === 'home' && !panelOpen && notes.length && pop(notes.at(-1)), 1500); }
    }
    function power() {
        asleep = !asleep;
        if (asleep) { closePanel(); hideBanner(true); $('.say').classList.remove('on'); active = null; wins.forEach(tuck); lock.style.visibility = ''; pose(lock, { transform: 'translateY(0px)' }); show('lock'); }
        else { show('lock'); lock.classList.remove('wake'); void lock.offsetWidth; lock.classList.add('wake'); }
        focus(asleep ? $('.asleep') : $('.unlock'));
    }
    function openPanel() { if (asleep || view === 'lock') return; panelOpen = true; hideBanner(true); os.classList.add('pulled'); spring(panel, { transform: 'translateY(0px)' }, 600); show(view); focus($('.panel button')); }
    function closePanel() { if (!panelOpen) return; panelOpen = false; os.classList.remove('pulled'); spring(panel, { transform: `translateY(${-H - 40}px)` }, 600); show(view); focus($('.pull')); }
    function paint() {
        os.classList.toggle('dark', prefs.dark); $('.dim').style.opacity = (100 - prefs.light) / 100 * .85;
        if (os.dataset.wall !== prefs.wall) { os.dataset.wall = prefs.wall; $('.wall').innerHTML = $('.lockwall').innerHTML = wall(prefs.wall); }
        $$('[data-do=dark]').forEach(b => b.setAttribute('aria-pressed', prefs.dark)); $$('[data-light]').forEach(r => { r.value = prefs.light; });
        $$('[data-wall]').forEach(b => { if (b !== os) b.setAttribute('aria-pressed', b.dataset.wall === prefs.wall); });
        const { room, ink } = WALLS[prefs.wall];
        root.getRootNode().host.dispatchEvent(new CustomEvent('phonewallpaper', { bubbles: true, detail: { room, ink } }));
        keep();
    }

    // --- Notifications ---
    const note = n => `<li data-note="${n.id}"><button class="open" data-app="${n.id}">${icon(n.id)}<span><b>${APPS[n.id].name}</b>${n.text}</span></button><button class="x" data-clear="${n.id}" aria-label="Clear ${APPS[n.id].name}">Clear</button></li>`;
    function listNotes() {
        $('.lock .notes').innerHTML = notes.slice(0, land || H < 620 ? 1 : 2).map(note).join(''); $('.panel .notes').innerHTML = notes.map(note).join('');
        os.classList.toggle('silent', !notes.length);
        $$('.notes li').forEach(li => drag(li, { can: (x, y) => Math.abs(x) > Math.abs(y), move: x => pose(li, { transform: `translateX(${x}px)`, opacity: 1 - Math.min(.8, Math.abs(x) / W) }), end: (x, y, vx) => { if (Math.abs(x) > W * .3 || Math.abs(vx) > .6) spring(li, { transform: `translateX(${Math.sign(x) * W}px)`, opacity: 0 }, 300).then(() => clear(li.dataset.note)); else spring(li, { transform: 'translateX(0px)', opacity: 1 }); } }));
    }
    function clear(id) { const had = focused()?.closest('.notes'); notes = id ? notes.filter(n => n.id !== id) : []; listNotes(); if (had) focus(view === 'lock' ? $('.unlock') : $('.panel button')); }
    function pop(n) { banner.innerHTML = `<ul>${note(n)}</ul>`; banner.classList.add('on'); later('banner', hideBanner, 7000); }
    function hideBanner(now) {
        if (now !== true && (banner.matches(':hover') || banner.contains(focused()))) return later('banner', hideBanner, 2500);
        clearTimeout(timers.banner); banner.classList.remove('on'); banner.innerHTML = '';
    }

    // --- Windows ---
    /** Where a window sits when it is as small as its icon. */
    function iconPose(id) {
        const side = Math.min(W, H), el = $(`.page:nth-child(${page + 1}) .ico[data-app=${id}] .tile`) || $(`.dock [data-app=${id}] .tile`);
        let x = 0, y = 0, s = 60;
        if (el) { s = el.offsetWidth; x = s / 2 - W / 2 - (el.closest('.track') ? page * W : 0); y = s / 2 - H / 2; for (let e = el; e && e !== os; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } } // layout position, so a moving home screen does not matter
        return { transform: `translate(${x}px,${y}px) scale(${s / side})`, clipPath: inset((H - side) / 2, (W - side) / 2, side * .27) };
    }
    const OPEN = { transform: 'translate(0px,0px) scale(1)', clipPath: inset(0, 0, 0) };
    const tuck = w => { pose(w.el, { ...iconPose(w.app.id), visibility: 'hidden' }); };
    function make(app) {
        const el = document.createElement('section');
        el.className = 'win' + (app.url ? '' : ' own'); el.tabIndex = -1; el.setAttribute('aria-label', app.name);
        if (app.url) { el.style.setProperty('--paper', app.bar); el.style.setProperty('--text', bright(app.bar) ? '#141a26' : '#fff'); }
        el.innerHTML = `<div class="box"></div><div class="cover">${icon(app.id)}</div>`;
        const w = { app, el, box: el.firstChild };
        if (!app.url) FILL[app.id](w.box);
        else if (app.card) w.box.innerHTML = `<div class="card"><img src="/img/work/${app.card}-700.webp" width="700" height="438" alt="The ${app.name} website"><h2>${app.name}</h2><p>${app.about}</p><a class="go" href="${app.url}" target="_blank" rel="noopener">${L.out}Open in a new tab</a></div>`;
        else { w.box.insertAdjacentHTML('beforeend', `<div class="wait"><div>${icon(app.id)}<p>Opening ${app.name}</p><i></i></div></div><div class="oops"><h2></h2><p></p><button class="go" data-do="retry">Try again</button><a class="go plain" href="${app.url}" target="_blank" rel="noopener">${L.out}Open in a new tab</a></div>`); el.dataset.state = 'waiting'; }
        winsEl.append(el);
        return w;
    }
    function load(w) {
        const { app, el, box } = w;
        box.querySelector('iframe')?.remove(); el.dataset.state = 'waiting';
        const f = document.createElement('iframe'), state = s => { if (f.isConnected || s === 'failed') el.dataset.state = s; };
        const trouble = (h, p) => { box.querySelector('.oops h2').textContent = h; box.querySelector('.oops p').textContent = p; };
        f.title = app.name; f.setAttribute('sandbox', app.sb); f.allow = DENY; f.src = app.url;
        f.onload = () => state('ready');
        box.prepend(f);
        setTimeout(() => { if (el.dataset.state === 'waiting') state('peek'); }, 3500); // a slow picture should not hide a page that is already there
        setTimeout(() => { if (el.dataset.state === 'peek') { trouble('This is taking a while', `${app.name} has not finished loading. It may still arrive.`); state('slow'); } }, 20000);
        // A frame never says that its site could not be reached, so ask the network separately.
        fetch(app.url, { method: 'HEAD', mode: 'no-cors', credentials: 'omit' }).catch(() => { if (!f.isConnected) return; f.remove(); trouble('No connection', `${app.name} could not be reached. Check your internet and try again.`); state('failed'); });
    }
    function open(id) {
        if (view === 'lock') return unlock(() => open(id));
        closePanel(); hideBanner(true); $('.say').classList.remove('on');
        const app = APPS[id]; let w = wins.find(x => x.app === app), fresh = !w;
        if (view === 'recents') wins.forEach(x => { if (x !== w) tuck(x); });
        else if (active && active !== w) tuck(active);
        if (fresh) { w = make(app); if (wins.length > 4) drop(wins[4]); }
        const from = view;
        wins = [w, ...wins.filter(x => x !== w)]; active = w; w.el.style.zIndex = Date.now() % 1e9;
        if (from !== 'recents' || fresh) { pose(w.el, iconPose(id)); w.el.classList.remove('opened'); void w.el.offsetWidth; }
        w.el.style.visibility = 'visible'; w.el.classList.add('opened');
        show('app'); focus(w.el); os.classList.add('busy');
        spring(w.el, OPEN).then(() => { os.classList.remove('busy'); if (fresh && app.sb && w.el.isConnected) load(w); if (fresh && app.wide && !land && active === w) say(full ? 'Turn your phone sideways for more room.' : `${app.name} has more room sideways. <button data-do="turn">Turn the phone</button>`, 8000); });
    }
    function drop(w) { w.el.remove(); wins = wins.filter(x => x !== w); if (active === w) active = null; }
    function goHome() {
        if (view === 'lock') return;
        const w = active, was = view;
        if (was === 'home') return flip(0);
        if (was === 'recents') wins.forEach(x => { if (x !== wins[Math.round(spot)]) tuck(x); });
        const leaving = was === 'recents' ? wins[Math.round(spot)] : w;
        active = null; show('home');
        if (leaving) {
            const p = PAGES.findIndex(l => l.includes(leaving.app.id)); if (p >= 0 && p !== page) flip(p, false);
            leaving.el.classList.remove('opened');
            spring(leaving.el, iconPose(leaving.app.id), 520).then(done => { if (done && active !== leaving && view !== 'recents') leaving.el.style.visibility = 'hidden'; });
            focus($(`.home :not([inert]) .ico[data-app=${leaving.app.id}]`) || $(`.dock [data-app=${leaving.app.id}]`));
        } else focus($(`.page:nth-child(${page + 1}) .ico`));
    }

    // --- Recent apps ---
    const cardScale = () => land ? .5 : H < 620 ? .52 : .6;
    function cards(move = true) {
        const c = cardScale(), step = W * c + (land ? 30 : 18), go = move ? spring : pose;
        wins.forEach((w, i) => { const x = (spot - i) * step; go(w.el, { transform: `translate(${x}px,0px) scale(${c})`, clipPath: inset(0, 0, 44) }); if (w.li) go(w.li, { transform: `translate(${x}px,0px)` }); });
    }
    function openRecents() {
        if (view === 'lock') return;
        spot = 0; const ul = $('.recents ul'), c = cardScale();
        const base = view === 'app' ? null : 1;
        active = null; show('recents');
        os.style.setProperty('--cw', W * c + 'px'); os.style.setProperty('--ch', H * c + 'px');
        ul.innerHTML = wins.map(w => `<li data-win="${w.app.id}"><p>${icon(w.app.id)}${w.app.name}</p><button class="pick" data-app="${w.app.id}" aria-label="Open ${w.app.name}"></button><button class="chip" data-throw="${w.app.id}" aria-label="Close ${w.app.name}">Close</button></li>`).join('');
        recents.classList.toggle('empty', !wins.length);
        wins.forEach((w, i) => {
            w.li = ul.children[i]; w.el.classList.add('opened'); w.el.style.visibility = 'visible'; w.el.style.zIndex = '';
            if (base || i) pose(w.el, { transform: `translate(${-(i + 1) * W * c * .7}px,${H * .1}px) scale(${c * .8})`, clipPath: inset(0, 0, 44) });
            on(w.li.querySelector('.pick'), 'focus', () => { if (Math.round(spot) !== wins.indexOf(w)) { spot = wins.indexOf(w); cards(); } });
            let axis;
            drag(w.li, { can: (x, y) => (axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y', true), move: (x, y) => { if (axis === 'x') { spot = w.start + x / (W * c); cards(false); } else { y = Math.min(y, y > 0 ? y * .2 : y); const at = (spot - wins.indexOf(w)) * (W * c + (land ? 30 : 18)); pose(w.el, { transform: `translate(${at}px,${y}px) scale(${c})` }); pose(w.li, { transform: `translate(${at}px,${y}px)` }); } }, begin: () => { w.start = spot; }, end: (x, y, vx, vy) => { if (axis === 'y' && (y < -H * .16 || vy < -.5)) return toss(w); if (axis === 'x') spot = clamp(Math.round(spot + vx * .9), 0, wins.length - 1); cards(); } });
        });
        cards(); focus(ul.querySelector('.pick') || $('.nav .pill'));
    }
    function toss(w) {
        const i = wins.indexOf(w), at = (spot - i) * (W * cardScale());
        spring(w.li, { transform: `translate(${at}px,${-H}px)` }, 380);
        spring(w.el, { transform: `translate(${at}px,${-H}px) scale(${cardScale()})` }, 380).then(() => { w.el.remove(); w.li.remove(); });
        w.li.inert = true; wins = wins.filter(x => x !== w); spot = clamp(spot, 0, Math.max(0, wins.length - 1)); spot = Math.round(spot);
        cards(); recents.classList.toggle('empty', !wins.length); show('recents'); say(`${w.app.name} is closed.`, 1800);
        focus(wins[spot]?.li.querySelector('.pick') || $('.nav .pill'));
    }

    // --- Home pages ---
    function flip(p, move = true) {
        page = clamp(p, 0, PAGES.length - 1);
        (move ? spring : pose)(track, { transform: `translateX(${-page * W}px)` }, 600);
        $$('[data-page]').forEach((d, i) => i === page ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
        $$('.page').forEach((el, i) => { el.inert = i !== page; });
    }

    // --- Dragging, with a finger or the mouse ---
    function drag(el, { can = () => true, begin, move, end }) {
        on(el, 'pointerdown', e => {
            if (e.button || !e.isPrimary || e.target.matches?.('input')) return;
            const x0 = e.clientX, y0 = e.clientY; let going = false, pts = [], stop = new AbortController();
            os.classList.add('press'); // frames would swallow the moves
            const at = v => [(v.clientX - x0) / scale, (v.clientY - y0) / scale, v.timeStamp];
            const opt = { signal: stop.signal };
            addEventListener('pointermove', v => {
                const p = at(v);
                if (!going) { if (Math.hypot(p[0], p[1]) < 7) return; if (!can(p[0], p[1])) { finish(); return; } going = true; begin?.(); }
                pts.push(p); if (pts.length > 6) pts.shift();
                move(p[0], p[1]);
            }, opt);
            const finish = v => {
                stop.abort(); os.classList.remove('press');
                if (!going) return;
                const p = v?.type === 'pointerup' ? at(v) : [0, 0, 0], old = pts[0], dt = Math.max(8, p[2] - old[2]), quick = v?.type === 'pointerup' && p[2] - pts.at(-1)[2] < 60;
                end(p[0], p[1], quick ? (p[0] - old[0]) / dt : 0, quick ? (p[1] - old[1]) / dt : 0);
                const eat = c => { c.stopPropagation(); c.preventDefault(); }; // the click that follows a drag is not a press
                root.addEventListener('click', eat, { capture: true }); setTimeout(() => root.removeEventListener('click', eat, { capture: true }), 40);
            };
            addEventListener('pointerup', finish, opt); addEventListener('pointercancel', finish, opt);
        });
    }
    drag(lock, { can: (x, y) => Math.abs(y) >= Math.abs(x), move: (x, y) => pose(lock, { transform: `translateY(${Math.min(0, y)}px)` }), end: (x, y, vx, vy) => { if (y < -H * .2 || vy < -.45) unlock(); else spring(lock, { transform: 'translateY(0px)' }); } });
    drag($('.pages'), { can: (x, y) => Math.abs(x) > Math.abs(y), move: x => { const edge = (page === 0 && x > 0) || (page === PAGES.length - 1 && x < 0); pose(track, { transform: `translateX(${-page * W + x * (edge ? .3 : 1)}px)` }); }, end: (x, y, vx) => flip(x < -W * .3 || vx < -.35 ? page + 1 : x > W * .3 || vx > .35 ? page - 1 : page) });
    drag(nav, { can: (x, y) => y < 0 && Math.abs(y) > Math.abs(x) * .6,
        begin: () => os.classList.add('lift'),
        move: (x, y) => { if (view !== 'app' || !active) return; const up = Math.max(0, -y), s = 1 - Math.min(.52, up / H * .8); pose(active.el, { transform: `translate(${x * .7}px,${-up * .42}px) scale(${s})`, clipPath: inset(0, 0, Math.min(44, up)) }); },
        end: (x, y, vx, vy) => { os.classList.remove('lift'); if (view === 'recents') { if (y < -30) goHome(); return; } if (view === 'home') { if (y < -40) openRecents(); return; } if (y < -H * .16 && vy > -.45) openRecents(); else if (y < -36) goHome(); else spring(active.el, OPEN); } });
    drag($('.status'), { can: (x, y) => y > 0 && view !== 'lock' && !asleep, begin: () => os.classList.add('pulled'), move: (x, y) => pose(panel, { transform: `translateY(${Math.min(0, y - panel.offsetHeight)}px)` }), end: (x, y, vx, vy) => { if (y > 70 || vy > .3) openPanel(); else { panelOpen = true; closePanel(); } } });
    drag(panel, { can: (x, y) => y < 0 && -y > Math.abs(x), move: (x, y) => pose(panel, { transform: `translateY(${Math.min(0, y)}px)` }), end: (x, y, vx, vy) => { if (y < -60 || vy < -.3) closePanel(); else spring(panel, { transform: 'translateY(0px)' }); } });
    let wheeled = 0;
    on($('.pages'), 'wheel', e => { if (Math.abs(e.deltaX) < 12 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; e.preventDefault(); if (e.timeStamp - wheeled < 500) return; wheeled = e.timeStamp; flip(page + Math.sign(e.deltaX)); }, { passive: false });

    // --- Volume: a short tone lets you hear the level you picked ---
    function setVolume(by) {
        volume = clamp(volume + by, 0, 10); $('.hud i').style.transform = `scaleY(${volume / 10})`; $('.hud').classList.add('on'); later('hud', () => $('.hud').classList.remove('on'), 1500);
        $('.say').textContent = `Volume ${volume * 10} percent`;
        if (!volume) return;
        try { sound ??= new AudioContext(); const t = sound.currentTime, o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = 660; g.gain.setValueAtTime(volume / 10 * .12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + .17); } catch { /* no sound on this device */ }
    }
    function turn() {
        land = !land; os.classList.add('turning'); fit(); listNotes();
        if (view === 'home' || view === 'lock') wins.forEach(tuck); else wins.forEach(w => { if (w !== active && view === 'app') tuck(w); });
        if (!panelOpen) pose(panel, { transform: `translateY(${-H - 40}px)` });
        $$('.strip span').forEach(s => { s.textContent = land ? 'Turn the phone upright' : 'Turn the phone sideways'; }); $('.tiles [data-do=turn] span').textContent = land ? 'Turn upright' : 'Turn sideways';
        $('.say').classList.remove('on'); setTimeout(() => os.classList.remove('turning'), CALM.matches ? 0 : 260);
    }
    /** One step back. Returns false when there is nothing left to go back from. */
    function back() {
        if (asleep) return false;
        if (panelOpen) { closePanel(); return true; }
        const photo = view === 'app' && active.el.querySelector('.viewer:not([hidden])');
        if (photo) { photo.querySelector('[data-all]').click(); return true; }
        if (view === 'app' || view === 'recents') { goHome(); return true; }
        return false;
    }

    // --- Presses and keys ---
    const DO = {
        unlock: () => unlock(), home: goHome, recents: openRecents, panel: openPanel, 'shut-panel': closePanel, power, turn, leave,
        louder: () => setVolume(1), softer: () => setVolume(-1), clear: () => clear(), retry: () => active && load(active),
        dark: () => { prefs.dark = !prefs.dark; paint(); show(view); }, wall: () => { const k = Object.keys(WALLS); prefs.wall = k[(k.indexOf(prefs.wall) + 1) % k.length]; paint(); say(WALLS[prefs.wall].name, 1800); },
        'close-all': () => { [...wins].reverse().forEach(toss); },
    };
    on(stage, 'click', e => {
        const b = e.target.closest('[data-do],[data-app],[data-page],[data-clear],[data-throw],[data-wall],[data-copy]');
        if (!b || b === os) return;
        const d = b.dataset;
        if (d.do) DO[d.do](); else if (d.app) { if (b.closest('.notes,.banner')) notes = notes.filter(n => n.id !== d.app); open(d.app); listNotes(); } else if (d.page) flip(+d.page);
        else if (d.clear) { hideBanner(true); clear(d.clear); } else if (d.throw) toss(wins.find(w => w.app.id === d.throw)); else if (d.wall) { prefs.wall = d.wall; paint(); }
        else if (d.copy) navigator.clipboard.writeText(PHONE).then(() => say('The number is copied.'), () => say(`Copying is blocked here. The number is ${PHONE}.`));
    });
    on(stage, 'input', e => { if (e.target.matches('[data-light]')) { prefs.light = +e.target.value; paint(); } });
    on(stage, 'keydown', e => {
        if (e.key === 'Escape') { if (back()) e.preventDefault(); return; }
        if (panelOpen || asleep || e.target.matches('input,textarea')) return;
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (view === 'lock' && (e.key === 'ArrowUp' || (e.key === 'Enter' && e.target === os))) { e.preventDefault(); unlock(); }
        else if (view === 'home') {
            if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); flip(page + (e.key === 'PageDown' ? 1 : -1)); focus($(`.page:nth-child(${page + 1}) .ico`)); return; }
            if (!dir) return;
            e.preventDefault();
            const all = $$(`.page:nth-child(${page + 1}) :is(.ico,.chip),.dock .ico`), mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
            const here = focused(), [x, y] = here && all.includes(here) ? mid(here) : mid(all[0]);
            const far = el => { const [a, b] = mid(el), f = (a - x) * dir[0] + (b - y) * dir[1], s = Math.abs((a - x) * dir[1]) + Math.abs((b - y) * dir[0]); return f < 4 || (dir[0] && s > 24 * scale) ? Infinity : f + s * 2; };
            const best = all.map(el => [far(el), el]).sort((a, b) => a[0] - b[0])[0];
            if (best[0] < Infinity) focus(best[1]);
            else if (dir[0] && clamp(page + dir[0], 0, PAGES.length - 1) !== page) { flip(page + dir[0]); focus($$(`.page:nth-child(${page + 1}) .ico`).at(dir[0] > 0 ? 0 : 3)); }
        } else if (view === 'recents' && wins.length) {
            const i = Math.round(spot);
            if (dir?.[0]) { e.preventDefault(); focus(wins[clamp(i - dir[0], 0, wins.length - 1)].li.querySelector('.pick')); }
            if (e.key === 'Delete' || e.key === 'Backspace' || e.key === 'ArrowUp') { e.preventDefault(); toss(wins[i]); }
        }
    });

    // --- The small apps that live on the phone ---
    const FILL = {
        phone: b => { b.innerHTML = `<div class="who"><img src="/img/work/sk-mark.webp" width="84" height="84" alt=""><h2>Shalom Karr</h2><p>Web developer in Cleveland, Ohio</p><p class="num">${PHONE}</p></div><div class="rows"><a href="tel:${TEL}">${L.call}Call me</a><a href="sms:${TEL}">${L.chat}Send a text</a><a href="mailto:${MAIL}">${L.mail}Email ${MAIL}</a><button data-copy="1">${L.copy}Copy the number</button></div><p class="small">Calls and texts leave through the phone app on the device you are holding.</p>`; },
        chat: b => {
            b.innerHTML = `<h2 class="top">Shalom Karr</h2><div class="talk"><p>Hi! What are you thinking of building?</p><p>Write it below. Your own messages or email app opens with it filled in, and nothing goes out until you press send there.</p></div><form class="write"><label>Your message<textarea rows="3"></textarea></label><div class="two"><a class="go" data-sms>${L.chat}Text it</a><a class="go plain" data-mail>${L.mail}Email it</a></div></form>`;
            const t = b.querySelector('textarea'), set = () => { const m = encodeURIComponent(t.value); b.querySelector('[data-sms]').href = `sms:${TEL}?&body=${m}`; b.querySelector('[data-mail]').href = `mailto:${MAIL}?subject=${encodeURIComponent('Hello from your website')}&body=${m}`; };
            t.addEventListener('input', set); set();
        },
        photos: b => {
            let i = 0;
            b.innerHTML = `<h2 class="top">Photos</h2><p class="small">Websites and tools I have made.</p><div class="shots">${PHOTOS.map(([f, n], k) => `<button data-shot="${k}"><img src="/img/work/${f}-700.webp" width="700" height="438" loading="lazy" decoding="async" alt="">${n}</button>`).join('')}</div><div class="viewer" hidden><button class="chip" data-all>All photos</button><img width="700" height="438" alt=""><p></p><div class="two"><button class="chip" data-step="-1">Previous</button><button class="chip" data-step="1">Next</button></div></div>`;
            const v = b.querySelector('.viewer'), im = v.querySelector('img'), put = k => { i = (k + PHOTOS.length) % PHOTOS.length; im.src = `/img/work/${PHOTOS[i][0]}-700.webp`; im.alt = v.querySelector('p').textContent = PHOTOS[i][1]; };
            const slide = by => { put(i + by); if (!CALM.matches) im.animate([{ transform: `translateX(${by * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' }); };
            b.addEventListener('click', e => {
                const s = e.target.closest('[data-shot]'), n = e.target.closest('[data-step]');
                if (s) { put(+s.dataset.shot); v.hidden = false; b.classList.add('viewing'); focus(v.querySelector('button')); }
                if (n) slide(+n.dataset.step);
                if (e.target.closest('[data-all]')) { v.hidden = true; b.classList.remove('viewing'); focus(b.querySelector(`[data-shot="${i}"]`)); }
            });
            b.addEventListener('keydown', e => { if (!v.hidden && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });
            drag(im, { can: (x, y) => Math.abs(x) > Math.abs(y), move: x => pose(im, { transform: `translateX(${x}px)` }), end: x => { pose(im, { transform: 'none' }); if (Math.abs(x) > 40) slide(x < 0 ? 1 : -1); } });
        },
        clock: b => { b.innerHTML = `<h2 class="top">Clock</h2><svg class="dial" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/>${DOTS(60, k => `<path d="M100 ${k % 5 ? 10 : 9}v${k % 5 ? 4 : 10}" stroke-width="${k % 5 ? 1.2 : 3}" transform="rotate(${k * 6} 100 100)"/>`)}<path data-hand="h" d="M100 108V54" stroke-width="7"/><path data-hand="m" d="M100 110V28" stroke-width="4.500"/><path data-hand="s" class="s" d="M100 116V22" stroke-width="2"/><circle class="pin" cx="100" cy="100" r="5"/></svg><dl class="zones">${[['Cleveland', 'America/New_York'], ['Jerusalem', 'Asia/Jerusalem'], ['London', 'Europe/London'], ['Los Angeles', 'America/Los_Angeles']].map(([n, z]) => `<div><dt>${n}</dt><dd data-zone="${z}"></dd></div>`).join('')}</dl>`; },
        settings: b => { b.innerHTML = `<h2 class="top">Settings</h2><h3>Wallpaper</h3><div class="walls">${Object.keys(WALLS).map(k => `<button data-wall="${k}">${wall(k)}<span>${WALLS[k].name}</span></button>`).join('')}</div><h3>Screen</h3><div class="rows"><button data-do="dark" class="switch">Dark mode<i></i></button><label class="slide">Brightness<input type="range" min="20" max="100" data-light></label></div><p class="small">Dark mode changes the phone and its own apps. The websites keep their own colours.</p><h3>About this phone</h3><p class="small">Drawn with code for this website. It has no SIM card and no camera, and it will never need charging.</p>`; queueMicrotask(paint); },
    };

    // --- Leaning towards the pointer. It lies flat while the pointer is on it, so text stays sharp and aim stays true. ---
    let aim = [0, 0], lean = [0, 0], raf = 0;
    if (!full && !CALM.matches && matchMedia('(hover: hover)').matches) {
        const tilt = $('.tilt'), glass = $('.glass');
        const step = () => {
            raf = 0; lean = lean.map((v, i) => v + (aim[i] - v) * .11);
            const still = Math.hypot(aim[0] - lean[0], aim[1] - lean[1]) < .04; if (still) lean = [...aim];
            tilt.style.transform = lean[0] || lean[1] ? `perspective(1500px) rotateX(${lean[0].toFixed(2)}deg) rotateY(${lean[1].toFixed(2)}deg)` : 'none';
            glass.style.opacity = Math.min(1, Math.hypot(...lean) / 14); glass.style.setProperty('--g', lean[1] * 4 + '%');
            if (!still && awake) raf = requestAnimationFrame(step);
        };
        const to = (x, y) => { aim = [x, y]; if (!raf && awake) raf = requestAnimationFrame(step); };
        on(window, 'pointermove', e => {
            if (e.pointerType !== 'mouse' || !awake || e.buttons) return;
            const r = $('.frame').getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
            if (Math.abs(x) < r.width / 2 + 24 && Math.abs(y) < r.height / 2 + 24) to(0, 0); else to(clamp(-y / innerHeight * 14, -7, 7), clamp(x / innerWidth * 34, -16, 16));
        }, { passive: true });
        on(stage, 'focusin', () => { if (stage.matches(':focus-within') && focused()?.matches(':focus-visible')) to(0, 0); });
        to(5, -15);
    }

    // --- Rest when nobody can see it ---
    const rest = v => { awake = v; stage.classList.toggle('rest', !v); if (v) tick(); else clearTimeout(timers.tick); };
    const seen = new IntersectionObserver(e => rest(e.at(-1).isIntersecting && !document.hidden)); seen.observe(stage);
    on(document, 'visibilitychange', () => rest(!document.hidden && stage.getBoundingClientRect().bottom > 0 && stage.getBoundingClientRect().top < innerHeight));
    const size = new ResizeObserver(() => fit()); size.observe(stage); on(window, 'resize', fit);

    paint(); fit(); listNotes(); flip(0, false); pose(panel, { transform: `translateY(${-H - 40}px)` }); pose(lock, { transform: 'translateY(0px)' }); $('.hud i').style.transform = 'scaleY(.5)'; show('lock');
    return { back, start: () => focus(os), destroy() { end.abort(); seen.disconnect(); size.disconnect(); Object.values(timers).forEach(clearTimeout); cancelAnimationFrame(raf); sound?.close(); root.replaceChildren(); } };
}

// --- Putting it on a page ---
/** A sealed box (shadow root), so the page's styles stay out and the phone's stay in. */
async function sealed(parent) {
    if (![...document.fonts].some(f => f.family === 'Karr Phone')) document.fonts.add(new FontFace('Karr Phone', 'url(/fonts/instrument-sans.woff2) format("woff2")', { weight: '400 700' })); // a font inside a shadow root has to be registered on the page
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = new URL('device.css', import.meta.url);
    const inside = document.createElement('div'); // the style sheet stays when the phone is rebuilt
    inside.className = 'inside'; root.append(css, inside);
    host.hidden = true; parent.append(host);
    await new Promise((ok, no) => { css.onload = ok; css.onerror = () => { host.remove(); no(new Error('device.css did not load')); }; });
    host.hidden = false;
    for (const t of ['keydown', 'keyup', 'keypress']) host.addEventListener(t, e => e.stopPropagation()); // the page has its own arrow keys
    return inside;
}

/** Puts the phone into `element` and hides what was there (your fallback list). On a small screen it is a button that opens the phone full screen. */
export async function mount(element, { height } = {}) {
    const before = [...element.children], root = await sealed(element);
    before.forEach(e => { e.hidden = true; });
    let phone;
    const draw = () => {
        phone?.destroy(); phone = null;
        if (!SMALL.matches) { phone = build(root, { height }); return; }
        const t = time();
        root.innerHTML = `<button class="poster">${wall(prefs.wall)}<span class="big">${t.hour}<i>:</i>${t.minute}</span><span>${t.weekday}, ${t.month} ${t.day}</span><span class="go">Open the phone</span></button>`;
        root.querySelector('.poster').addEventListener('click', () => openPhone());
    };
    draw(); SMALL.addEventListener('change', draw);
    return { destroy() { SMALL.removeEventListener('change', draw); phone?.destroy(); root.getRootNode().host.remove(); before.forEach(e => { e.hidden = false; }); } };
}

let showing;
/** Shows the phone over the whole page. Escape goes back one step inside the phone, then closes it. */
export function openPhone() {
    return showing ??= (async () => {
        const last = document.activeElement, root = await sealed(document.body), page = document.documentElement, scroll = page.style.overflow;
        root.innerHTML = '<dialog aria-label="Shalom’s phone"><div class="hold"></div><button class="put">Put the phone down</button></dialog>';
        const box = root.querySelector('dialog'), hold = box.querySelector('.hold');
        let phone;
        const draw = () => { phone?.destroy(); box.classList.toggle('full', SMALL.matches); phone = build(hold, SMALL.matches ? { leave: () => box.close() } : {}); phone.start(); };
        box.addEventListener('cancel', e => { if (phone.back()) e.preventDefault(); });
        box.querySelector('.put').addEventListener('click', () => box.close());
        box.addEventListener('close', () => { SMALL.removeEventListener('change', draw); phone.destroy(); root.getRootNode().host.remove(); page.style.overflow = scroll; showing = null; last?.focus?.({ preventScroll: true }); });
        page.style.overflow = 'hidden'; box.showModal(); draw(); SMALL.addEventListener('change', draw);
    })().catch(e => { showing = null; throw e; });
}
