// The visitor screens of the admin page: who came, how long they stayed and what they did.
// Reads site_events as the signed-in admin and works everything out here, so a new question needs no database change.
import { supabase } from './supabase-client.js';
import { people, between, totals, pageTable, clickTable, projectTable, styleTable, count, reached } from './admin-stats.mjs';
import { allProjects, projectKey } from './cards.mjs';

const DAY = 864e5, PAGE = 1000, MOST = 40000, LIVE_MS = 2 * 60e3 + 15e3;
const COLUMNS = 'id,created_at,event,path,referrer,ip,country,city,region,user_agent,browser,os,device,screen,session,visitor,label,href,section,duration_s,meta';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = n => Number(n || 0).toLocaleString('en-US');
const some = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
const long = s => s < 60 ? `${Math.round(s)} sec` : s < 3600 ? `${Math.floor(s / 60)} min${s % 60 >= 1 && s < 600 ? ` ${Math.round(s % 60)} sec` : ''}` : `${Math.floor(s / 3600)} hr ${Math.round(s % 3600 / 60)} min`;
const clock = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const dayOf = (t, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(t).toLocaleDateString('en-US', o);
const midnight = t => new Date(t).setHours(0, 0, 0, 0);
const when = t => { const d = Math.round((midnight(Date.now()) - midnight(t)) / DAY); return Date.now() - t < LIVE_MS ? 'here now' : d === 0 ? clock(t) : d === 1 ? 'yesterday' : dayOf(t, { month: 'short', day: 'numeric' }); };
const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
    mobile: icon('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), tablet: icon('<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    desktop: icon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>'), click: icon('<path d="M5 4l6 15 2.2-6.3L19.500 10.500z"/>'), out: icon('<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
    did: icon('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'), contact: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 7l8.500 6 8.500-6"/>'), back: icon('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
};
const read = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch { return or; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } };

const state = { view: 'overview', days: 7, rows: [], loaded: 0, cut: false, hideMine: true, hideBots: true, mine: read('admin_mine', []), filter: 'all', find: '', who: null, busy: false };
try { const v = localStorage.getItem('sk_vid'); if (v && !state.mine.includes(v)) state.mine.push(v); } catch { /* storage blocked */ }

const startOf = days => midnight(Date.now() - (days - 1) * DAY);

// Newest first, 1,000 at a time, from twice as far back as shown: the earlier half is what we compare with.
async function load() {
    const from = new Date(startOf(state.days) - state.days * DAY).toISOString(), rows = [];
    const ask = i => supabase.from('site_events').select(COLUMNS).gte('created_at', from).order('id', { ascending: false }).range(i * PAGE, i * PAGE + PAGE - 1);
    for (let i = 0; i * PAGE < MOST; i += 4) {
        const got = await Promise.all([0, 1, 2, 3].map(k => ask(i + k)));
        for (const { data, error } of got) { if (error && error.code !== 'PGRST103') throw error; rows.push(...(data || [])); }
        if (got.some(g => (g.data || []).length < PAGE)) return { rows, cut: false };
    }
    return { rows, cut: true };
}
async function refresh() {
    if (state.busy) return; state.busy = true;
    const days = state.days, first = state.loaded !== days;
    if (first) $('v-body').innerHTML = '<p class="v-empty">Loading visitors…</p>';
    try {
        await named;
        if (first) { const got = await load(); if (days !== state.days) return; Object.assign(state, got, { loaded: days }); }
        else {
            const top = state.rows.reduce((n, r) => Math.max(n, r.id), 0);
            const { data, error } = await supabase.from('site_events').select(COLUMNS).gt('id', top).order('id').limit(PAGE);
            if (error) throw error;
            if (!data.length && $('v-body').children.length) return live();
            state.rows.push(...data);
        }
        draw();
    } catch (e) { $('v-body').innerHTML = `<p class="v-empty">The visitors couldn’t be loaded: ${esc(e.message)}</p>`; }
    finally { state.busy = false; if (days !== state.days) refresh(); }
}

// The names of every project and style, asked for once.
const names = { projects: [], styles: [] };
const named = (async () => {
    const [web, home] = await Promise.all([supabase.from('profile_websites').select('title,url'), fetch('/').then(r => r.text()).catch(() => '')]);
    const page = new DOMParser().parseFromString(home, 'text/html');
    const repos = [...page.querySelectorAll('.open li')].map(li => ({ name: li.querySelector('h3')?.textContent, url: li.querySelector('.repo a')?.href })).filter(r => r.name && /^https?:/.test(r.url));
    names.projects = [...repos, ...allProjects(web.data || []).map(p => ({ name: p.title, url: p.url }))];
    names.styles = [...page.querySelectorAll('[data-style-pick]')].map(a => ({ key: a.dataset.stylePick, name: a.querySelector('b').textContent }));
})().catch(e => console.warn('Names of projects and styles:', e));

const mine = p => state.mine.includes(p.key);
function pick() {
    const all = people(state.rows).filter(p => !(state.hideMine && mine(p)) && !(state.hideBots && p.bot)), from = startOf(state.days);
    return { all, now: between(all, from), before: between(all, from - state.days * DAY, from) };
}
function live(all = pick().all) {
    const here = all.filter(p => Date.now() - p.last < LIVE_MS && Date.now() >= p.last - 60e3).length;
    $('v-live').innerHTML = here ? `<b>${some(here, 'person', 'people')} here now</b>` : 'Nobody here right now';
}

const bars = (rows, none = 'Nothing yet') => rows.length ? `<ul class="v-list">${rows.slice(0, 8).map(r => `<li style="--w:${(r.n / rows[0].n * 100).toFixed(1)}%"><span title="${esc(r.key)}">${esc(r.key)}</span><b>${num(r.n)}</b></li>`).join('')}</ul>` : `<p class="v-empty">${none}</p>`;
const card = (title, sub, body, wide) => `<section class="v-card${wide ? ' v-wide' : ''}"><h2>${title}</h2><p>${sub}</p>${body}</section>`;
const nameOf = p => p.place || 'Unknown place';
const pageName = g => g.path === '/' ? 'Home page' : (g.title || '').split(' | ')[0] || g.path;

function overview({ now, before }) {
    const a = totals(now), b = totals(before), day = state.days === 1;
    const than = (x, y, show = num) => !before.length ? 'Nothing earlier to compare' : `${show(y)} ${day ? 'yesterday' : `in the ${state.days} days before`}`;
    const visits = now.flatMap(p => p.visits), start = startOf(state.days);
    const slots = day ? Array.from({ length: 24 }, (_, h) => ({ name: new Date(start + h * 36e5).toLocaleTimeString('en-US', { hour: 'numeric' }), from: new Date(start).setHours(h), to: new Date(start).setHours(h + 1) }))
        : Array.from({ length: state.days }, (_, i) => { const d = new Date(start); const f = d.setDate(d.getDate() + i); const e = new Date(f); return { name: dayOf(f), from: f, to: e.setDate(e.getDate() + 1) }; });
    for (const s of slots) { const inIt = now.map(p => p.visits.filter(v => v.start >= s.from && v.start < s.to)).filter(v => v.length); s.n = inIt.length; s.typical = totals(inIt.map(v => ({ visits: v, acts: [], reached: [] }))).typical; }
    const top = Math.max(1, ...slots.map(s => s.n));
    const stay = [['Under 10 seconds', 0, 10], ['10 to 30 seconds', 10, 30], ['30 to 60 seconds', 30, 60], ['1 to 3 minutes', 60, 180], ['3 to 10 minutes', 180, 600], ['Over 10 minutes', 600, 1e9]].map(([key, lo, hi]) => ({ key, n: visits.filter(v => v.secs >= lo && v.secs < hi).length }));
    const most = Math.max(1, ...stay.map(s => s.n));
    const back = now.filter(p => p.before || p.visits.length > 1).length;
    return `<dl class="v-nums">
<div><dt>People</dt><dd>${num(a.people)}<small>${than(a.people, b.people)}</small></dd></div>
<div><dt>Visits</dt><dd>${num(a.visits)}<small>${some(back, 'person', 'people')} came more than once</small></dd></div>
<div><dt>Typical stay</dt><dd>${long(a.typical)}<small>${than(a.typical, b.typical, long)}</small></dd></div>
<div><dt>Pages per visit</dt><dd>${a.perVisit.toFixed(1)}<small>${than(0, b.perVisit, x => x.toFixed(1))}</small></dd></div>
<div><dt>Tried to reach you</dt><dd>${num(a.reached)}<small>Pressed call, email, text or send</small></dd></div></dl>
<div class="v-grid">
${card(day ? 'People each hour' : 'People each day', 'Point at a bar for its numbers.', `<div class="v-days" role="img" aria-label="People ${day ? 'each hour' : 'each day'}, highest ${top}">${slots.map(s => `<span data-tip="${esc(s.name)}: ${some(s.n, 'person', 'people')}${s.n ? `, typical stay ${long(s.typical)}` : ''}"><i style="height:${s.n / top * 100}%"></i></span>`).join('')}</div><div class="v-axis"><span>${slots[0].name}</span><span>Highest: ${num(top)}</span><span>${slots.at(-1).name}</span></div>
<details><summary>Show the numbers as a table</summary><div class="v-scroll"><table class="v-table"><thead><tr><th>${day ? 'Hour' : 'Day'}</th><th class="n">People</th><th class="n">Typical stay</th></tr></thead><tbody>${slots.map(s => `<tr><td>${s.name}</td><td class="n">${s.n}</td><td class="n">${s.n ? long(s.typical) : ''}</td></tr>`).join('')}</tbody></table></div></details>`, true)}
${card('How long visits last', 'Time the page was open and in use.', `<ul class="v-list">${stay.map(s => `<li style="--w:${s.n / most * 100}%"><span>${s.key}</span><b>${num(s.n)}</b></li>`).join('')}</ul>`)}
${card('Where they came from', 'The site or link that brought each visit.', bars(count(visits, v => v.from || 'Typed the address, or unknown')))}
${card('Projects opened most', 'How many times each project was opened.', bars(projectTable(now, names.projects, projectKey).filter(p => p.n).map(p => ({ key: p.name, n: p.n })), 'Nobody opened a project in these days.'))}
${card('Styles picked most', 'How many times each style was chosen.', bars(styleTable(now, names.styles).filter(s => s.n).map(s => ({ key: s.name, n: s.n })), 'Nobody picked a style in these days.'))}
${card('Where they are', 'People in each place, worked out from their internet address.', bars(count(now, nameOf)))}
${card('What they use', 'People on each kind of device and browser.', bars(count(now, p => `${({ mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer' })[p.device] || 'Unknown'}, ${p.browser}`)))}
</div>`;
}

const FILTERS = [['all', 'Everyone', () => true], ['new', 'New', p => !p.before && p.visits.length === 1], ['back', 'Came back', p => p.before || p.visits.length > 1], ['reach', 'Tried to reach you', p => p.reached.length], ['long', 'Stayed over a minute', p => p.visits.some(v => v.secs >= 60)]];
function matches({ now }) {
    const q = state.find.toLowerCase();
    return now.filter(FILTERS.find(f => f[0] === state.filter)[2]).filter(p => !q || [p.place, p.org, p.ip, p.browser, p.os, p.from, ...p.visits.flatMap(v => v.pages.map(g => g.path)), ...p.acts.map(e => e.label)].join('\n').toLowerCase().includes(q));
}
const act = e => { const how = reached(e), kind = how ? 'contact' : e.event === 'interact' ? 'did' : e.event === 'outbound' ? 'out' : 'click'; return `<li>${I[kind]}<span>${how ? `<b class="v-tag hot">${esc(how[0].toUpperCase() + how.slice(1))}</b> ` : ''}${kind === 'out' ? 'Left to ' : kind === 'click' ? 'Pressed ' : ''}${kind === 'did' ? esc(e.label) : `“${esc(e.label)}”`}${kind === 'out' ? ` <small>(${esc(e.href)})</small>` : ''}</span><time>${clock(e.t)}</time></li>`; };
function visitHTML(v) {
    return `<section class="v-visit"><h3>${dayOf(v.start, { weekday: 'long', month: 'long', day: 'numeric' })}, ${clock(v.start)} <span>stayed ${long(v.secs)}, ${some(v.pages.length, 'page')}${v.from ? `, came from ${esc(v.from)}` : ''}</span></h3>
<ol class="v-steps">${v.pages.map(g => {
        const parts = Object.entries(g.sections).filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${esc(k)} ${long(n)}`);
        return `<li><strong>${esc(pageName(g))}</strong><p>${long(g.secs)}${g.scroll ? `, scrolled ${g.scroll}% of the page` : ''}${g.style ? `, ${esc(g.style)} style` : ''}${g.path !== '/' ? ` <small>${esc(g.path)}</small>` : ''}</p>${parts.length ? `<p>Spent the most time on: ${parts.join(', ')}</p>` : ''}${g.acts.length ? `<ul>${g.acts.map(act).join('')}</ul>` : ''}</li>`;
    }).join('')}</ol></section>`;
}
function person(p) {
    if (!p) return '<p class="v-empty">Pick a person to see everything they did.</p>';
    return `<button type="button" class="v-back" data-back>${I.back}All people</button><h2>Visitor from ${esc(nameOf(p))}</h2>
${p.reached.map(r => `<span class="v-tag hot">${esc(r[0].toUpperCase() + r.slice(1))}</span>`).join(' ')} <span class="v-tag">${p.before ? 'Came back' : p.visits.length > 1 ? some(p.visits.length, 'visit') : 'First visit'}</span>${p.bot ? ' <span class="v-tag">Probably a robot, or a tab nobody looked at</span>' : ''}
<dl class="v-facts"><div><dt>Total time</dt><dd>${long(p.secs)}</dd></div><div><dt>Pages opened</dt><dd>${num(p.pages)}</dd></div><div><dt>Things pressed</dt><dd>${num(p.acts.length)}</dd></div><div><dt>Device</dt><dd>${esc([p.browser, p.os].filter(Boolean).join(' on '))}${p.screen ? `, ${esc(p.screen)}` : ''}</dd></div>${p.org ? `<div><dt>Internet company</dt><dd>${esc(p.org)}</dd></div>` : ''}${p.lang ? `<div><dt>Language</dt><dd>${esc(p.lang)}</dd></div>` : ''}<div><dt>Internet address</dt><dd>${esc(p.ip || 'Unknown')}</dd></div></dl>
<button type="button" class="v-act" data-mine="${esc(p.key)}">${mine(p) ? 'This isn’t me' : 'This is me, hide my visits'}</button>
${[...p.visits].reverse().map(visitHTML).join('')}`;
}
function peopleList(got) {
    const list = matches(got);
    return list.length ? `${list.slice(0, 300).map(p => `<button type="button" data-who="${esc(p.key)}" aria-current="${p.key === state.who}">${I[p.device] || I.desktop}<strong>${esc(nameOf(p))}</strong><time>${when(p.last)}</time><em>${long(p.secs)}, ${some(p.pages, 'page')}, ${some(p.acts.length, 'click')}${p.visits.length > 1 ? `, ${p.visits.length} visits` : ''}${p.reached.length ? ` <span class="v-tag hot">${esc(p.reached[0][0].toUpperCase() + p.reached[0].slice(1))}</span>` : ''}</em></button>`).join('')}${list.length > 300 ? `<p class="v-note">Showing the latest 300 of ${num(list.length)}. Search or pick fewer days to see the rest.</p>` : ''}` : '<p class="v-empty">Nobody matches.</p>';
}
const wide = matchMedia('(min-width:981px)');
function peopleView(got) {
    const list = matches(got); let p = got.now.find(x => x.key === state.who);
    if (!p && wide.matches) { p = list[0]; state.who = p?.key; }
    return `<div class="v-people${p && state.who ? ' open' : ''}"><section class="v-card v-side"><div class="v-find" role="search"><input type="search" id="v-find" aria-label="Search people" placeholder="Search place, page or button" value="${esc(state.find)}">${FILTERS.map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === state.filter}">${t}</button>`).join('')}</div><div class="v-who" id="v-who">${peopleList(got)}</div></section><section class="v-card v-one" id="v-one" tabindex="-1">${person(p)}</section></div>`;
}
function clicksView({ now }) {
    const all = clickTable(now), rowsOf = (list, none) => list.length ? `<div class="v-scroll"><table class="v-table stack"><thead><tr><th>What</th><th class="n">Times</th><th class="n">People</th><th>On which page</th><th class="n">Last time</th></tr></thead><tbody>${list.slice(0, 40).map(c => `<tr><td>${esc(c.label)}${c.href && !/^[#/]/.test(c.href) ? `<small>${esc(c.href)}</small>` : ''}</td><td class="n" data-h="Times">${num(c.n)}</td><td class="n" data-h="People">${num(c.people)}</td><td data-h="On which page">${esc(c.where[0] === '/' ? 'Home page' : c.where[0])}${c.where.length > 1 ? ` and ${c.where.length - 1} more` : ''}</td><td class="n" data-h="Last time">${when(c.last)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="v-empty">${none}</p>`;
    const projects = projectTable(now, names.projects, projectKey), styles = styleTable(now, names.styles), known = new Set(names.projects.map(p => projectKey(p.url)));
    const of = k => all.filter(c => c.kind === k && !(k === 'out' && known.has(projectKey(c.href))) && !(k === 'site' && /[?&]style=/.test(c.href)));
    const never = (list, what) => { const none = list.filter(x => !x.n); return none.length ? `<details><summary>${some(none.length, what)} nobody ${what === 'style' ? 'picked' : 'opened'} in these days</summary><p>${none.map(x => esc(x.name)).join(', ')}</p></details>` : ''; };
    const table = (heads, rows, none) => rows.length ? `<div class="v-scroll"><table class="v-table stack"><thead><tr>${heads.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="n" data-h="${heads[i]}">${c}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="v-empty">${none}</p>`;
    return `<div class="v-grid">${card('Trying to reach you', 'Calls, emails, texts and forms.', rowsOf(of('contact'), 'Nobody yet in these days.'), true)}${card('Projects they opened', 'Every way of opening a project counts, from any page.', table(['Project', 'Times', 'People', 'Last time'], projects.filter(p => p.n).map(p => [`${esc(p.name)}<small>${esc(p.url)}</small>`, num(p.n), num(p.people), when(p.last)]), 'Nobody opened a project in these days.') + never(projects, 'project'), true)}
${card('Styles they picked', 'Used by also counts people who only saw the home page in that style, such as Studio, the first one. That and the typical stay count from December 28, 2026.', table(['Style', 'Times picked', 'People who picked it', 'Used by', 'Typical stay'], styles.filter(s => s.n || s.seen).map(s => [esc(s.name), num(s.n), num(s.people), some(s.seen, 'person', 'people'), s.seen ? long(s.typical) : '']), 'Nobody picked a style in these days.') + never(styles.filter(s => !s.seen), 'style'), true)}
${card('Other links they opened', 'Links that left your site and aren’t in your project list.', rowsOf(of('out'), 'Nothing yet.'), true)}${card('Buttons and links on your site', 'What people press while they look around.', rowsOf(of('site'), 'Nothing yet.'), true)}${card('Other things they did', 'Forms, searches, copying and videos. What they typed is never saved.', rowsOf(of('did'), 'Nothing yet.'), true)}</div>`;
}
function pagesView({ now }) {
    const list = pageTable(now), parts = Object.entries(list.find(p => p.path === '/')?.sections || {}).map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n).slice(0, 10);
    return `<div class="v-grid">${card('Pages', 'Typical stay and how far down most people scroll.', list.length ? `<div class="v-scroll"><table class="v-table stack"><thead><tr><th>Page</th><th class="n">People</th><th class="n">Views</th><th class="n">Typical stay</th><th class="n">Scrolled</th><th class="n">Clicks</th><th class="n">Started here</th><th class="n">Left from here</th></tr></thead><tbody>${list.slice(0, 100).map(p => `<tr><td>${esc(pageName(p))}<small>${esc(p.path)}</small></td><td class="n" data-h="People">${num(p.people)}</td><td class="n" data-h="Views">${num(p.views)}</td><td class="n" data-h="Typical stay">${long(p.typical)}</td><td class="n" data-h="Scrolled">${p.scroll.length ? p.read + '%' : ''}</td><td class="n" data-h="Clicks">${num(p.clicks)}</td><td class="n" data-h="Started here">${num(p.first)}</td><td class="n" data-h="Left from here">${num(p.lastly)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="v-empty">Nothing yet.</p>', true)}
${parts.length ? card('Parts of the home page', 'Total time people had each part in front of them.', `<ul class="v-list">${parts.map(p => `<li style="--w:${p.n / parts[0].n * 100}%"><span>${esc(p.key)}</span><b>${long(p.n)}</b></li>`).join('')}</ul>`, true) : ''}</div>`;
}

function draw() {
    const got = pick(), body = $('v-body'), old = $('v-find'), typing = document.activeElement === old && old, at = typing?.selectionStart, y = $('v-who')?.scrollTop;
    live(got.all);
    body.innerHTML = ({ overview, people: peopleView, clicks: clicksView, pages: pagesView })[state.view](got) + (state.cut ? `<p class="v-note">Only the latest ${num(MOST)} records are counted. Pick fewer days for exact numbers.</p>` : '');
    if (y) $('v-who').scrollTop = y;
    if (typing) { $('v-find').focus(); $('v-find').setSelectionRange(at, at); }
    document.querySelectorAll('[data-days]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.days === state.days));
}

export function showVisitors(view) { state.view = view; if (state.loaded === state.days) draw(); refresh(); }

const root = $('content-visitors');
root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.days) { state.days = +d.days; draw(); refresh(); }
    else if (d.filter) { state.filter = d.filter; state.who = null; draw(); }
    else if (d.who) { state.who = d.who; draw(); if (!wide.matches) { scrollTo(0, 0); } $('v-one').scrollTop = 0; $('v-one').focus({ preventScroll: true }); }
    else if ('back' in d) { state.who = null; draw(); }
    else if (d.mine) { state.mine = state.mine.includes(d.mine) ? state.mine.filter(x => x !== d.mine) : [...state.mine, d.mine]; write('admin_mine', state.mine); if (state.hideMine) state.who = null; draw(); }
});
root.addEventListener('input', e => {
    if (e.target.id === 'v-find') { state.find = e.target.value; $('v-who').innerHTML = peopleList(pick()); }
    if (e.target.id === 'v-mine') { state.hideMine = e.target.checked; draw(); }
    if (e.target.id === 'v-bots') { state.hideBots = e.target.checked; draw(); }
});
let tip;
root.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-tip]'); tip?.remove(); tip = null; if (!t) return;
    tip = Object.assign(document.createElement('div'), { className: 'v-tip', textContent: t.dataset.tip }); document.body.append(tip);
    const r = t.getBoundingClientRect(), w = tip.offsetWidth / 2 + 8, bar = t.firstElementChild.getBoundingClientRect();
    tip.style.left = Math.min(innerWidth - w, Math.max(w, r.left + r.width / 2)) + 'px'; tip.style.top = bar.top + 'px';
});
root.addEventListener('pointerleave', () => { tip?.remove(); tip = null; });
setInterval(() => { if (document.visibilityState === 'visible' && root.offsetParent && state.loaded) refresh(); }, 60e3);
