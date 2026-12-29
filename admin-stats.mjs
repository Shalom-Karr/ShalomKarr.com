// Turns raw site_events rows into people, visits and pages. No browser in here, so node can test it.
const GAP = 30 * 60e3; // half an hour of nothing starts a new visit, even in the same tab
const BOT = /bot\b|crawl|spider|slurp|headless|facebookexternalhit|preview|lighthouse|python|curl|wget/i;
const HOSTING = /amazon|google cloud|digitalocean|hetzner|ovh|linode|akamai|vultr|contabo|m247|datacamp|leaseweb|alibaba|tencent|hosting|data ?cent(er|re)/i;
const HOW = { 'tel:': 'called', 'mailto:': 'emailed', 'sms:': 'texted' };

// Opened a page and then nothing: no second of use, no click, not even the message a page sends when it is left.
// Real visits send that message, so this is a robot or a tab nobody looked at. Rows without pv are from an older recorder.
const silent = (ev, now) => ev.every(e => e.event === 'view' && e.meta?.pv) && now - ev.at(-1).t > 5 * 60e3;

// How a person tried to reach Shalom with this event, or ''.
export const reached = e => e.event === 'interact' && e.label === 'Pressed send on a form' ? 'sent a form'
    : HOW[Object.keys(HOW).find(k => e.href?.startsWith(k))] || (/(wa\.me|whatsapp\.com)\//.test(e.href || '') ? 'opened WhatsApp' : '');
export const median = list => { const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const count = (list, of) => {
    const m = new Map();
    for (const x of list) { const k = of(x); if (k) m.set(k, (m.get(k) || 0) + 1); }
    return [...m].map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n);
};
export function sourceOf(url, campaign) {
    if (campaign) return campaign;
    try {
        const h = new URL(url).hostname.replace(/^www\./, '');
        return /(^|\.)google\./.test(h) ? 'Google' : /bing\.com$/.test(h) ? 'Bing' : /duckduckgo/.test(h) ? 'DuckDuckGo' : /facebook|fb\.com$/.test(h) ? 'Facebook' : /linkedin|lnkd/.test(h) ? 'LinkedIn' : /chatgpt|openai/.test(h) ? 'ChatGPT' : h;
    } catch { return ''; }
}

export function people(rows, now = Date.now()) {
    const byPerson = new Map();
    for (const e of [...rows].sort((a, b) => a.id - b.id)) {
        const key = e.visitor || e.ip || e.session; if (!key) continue;
        (byPerson.get(key) || byPerson.set(key, []).get(key)).push({ ...e, t: Date.parse(e.created_at) });
    }
    return [...byPerson].map(([key, ev]) => {
        const visits = [], open = new Map();
        for (const e of ev) {
            let v = open.get(e.session);
            if (!v || e.t - v.end > GAP) { v = { start: e.t, end: e.t, pages: [], from: '' }; open.set(e.session, v); visits.push(v); }
            v.end = e.t; v.from ||= sourceOf(e.referrer, e.meta?.campaign);
            const pv = e.meta?.pv;
            let p = e.event === 'view' ? null : v.pages.findLast(x => pv ? x.pv === pv : x.path === e.path);
            if (!p) v.pages.push(p = { pv, path: e.path || '/', title: e.meta?.title, style: e.meta?.style, start: e.t, last: e.t, secs: null, scroll: 0, sections: {}, acts: [] });
            p.last = e.t;
            if (Number.isFinite(e.duration_s)) p.secs = Math.max(p.secs || 0, e.duration_s);
            if (e.meta?.scroll_pct) p.scroll = Math.max(p.scroll, e.meta.scroll_pct);
            for (const [k, n] of Object.entries(e.meta?.sections || {})) p.sections[k] = Math.max(p.sections[k] || 0, +n || 0);
            if (['click', 'outbound', 'interact'].includes(e.event)) p.acts.push(e);
        }
        for (const v of visits) {
            // Nothing told us how long the page was open: the time between its first and last event is a safe minimum.
            for (const p of v.pages) p.secs ??= Math.round((p.last - p.start) / 1000);
            v.secs = v.pages.reduce((n, p) => n + p.secs, 0);
            v.acts = v.pages.flatMap(p => p.acts);
        }
        const last = ev.at(-1), acts = visits.flatMap(v => v.acts), org = ev.findLast(e => e.meta?.org)?.meta.org || '';
        return {
            key, visits, acts, org, ip: last.ip, first: ev[0].t, last: last.t, events: ev.length,
            place: [last.city, last.region && last.country === 'US' ? last.region : '', last.country === 'US' ? '' : last.country].filter(Boolean).join(', ') || last.country || '',
            browser: last.browser, os: last.os, device: last.device, screen: last.screen, lang: ev.findLast(e => e.meta?.lang)?.meta.lang || '',
            secs: visits.reduce((n, v) => n + v.secs, 0), pages: visits.reduce((n, v) => n + v.pages.length, 0),
            from: visits.map(v => v.from).find(Boolean) || '', reached: [...new Set(acts.map(reached).filter(Boolean))],
            bot: last.browser === 'Bot' || BOT.test(last.user_agent || '') || HOSTING.test(org) || silent(ev, now),
        };
    }).sort((a, b) => b.last - a.last);
}

// The same people, keeping only the visits that started inside [from, to). `before` says if they had come earlier.
export const between = (all, from, to = Infinity) => all.flatMap(p => {
    const visits = p.visits.filter(v => v.start >= from && v.start < to); if (!visits.length) return [];
    const acts = visits.flatMap(v => v.acts);
    return [{ ...p, visits, acts, before: p.visits.some(v => v.start < from), last: Math.max(...visits.map(v => v.end)), secs: visits.reduce((n, v) => n + v.secs, 0), pages: visits.reduce((n, v) => n + v.pages.length, 0), from: visits.map(v => v.from).find(Boolean) || '', reached: [...new Set(acts.map(reached).filter(Boolean))] }];
});

export function totals(list) {
    const visits = list.flatMap(p => p.visits);
    return { people: list.length, visits: visits.length, typical: median(visits.map(v => v.secs)), perVisit: visits.length ? visits.reduce((n, v) => n + v.pages.length, 0) / visits.length : 0, clicks: list.reduce((n, p) => n + p.acts.length, 0), reached: list.filter(p => p.reached.length).length };
}

export function pageTable(list) {
    const m = new Map();
    for (const p of list) for (const v of p.visits) v.pages.forEach((g, i) => {
        const r = m.get(g.path) || m.set(g.path, { path: g.path, title: '', views: 0, who: new Set(), secs: [], scroll: [], clicks: 0, first: 0, lastly: 0, sections: {} }).get(g.path);
        r.title = g.title || r.title; r.views++; r.who.add(p.key); r.secs.push(g.secs); if (g.scroll) r.scroll.push(g.scroll);
        r.clicks += g.acts.length; r.first += i === 0; r.lastly += i === v.pages.length - 1;
        for (const [k, n] of Object.entries(g.sections)) r.sections[k] = (r.sections[k] || 0) + n;
    });
    return [...m.values()].map(r => ({ ...r, people: r.who.size, typical: median(r.secs), read: Math.round(median(r.scroll)) })).sort((a, b) => b.people - a.people || b.views - a.views);
}

export function clickTable(list) {
    const m = new Map();
    for (const p of list) for (const v of p.visits) for (const g of v.pages) for (const e of g.acts) {
        const k = e.event === 'interact' ? `!${e.label}` : `${e.label}\n${e.href || ''}`;
        const r = m.get(k) || m.set(k, { label: e.label || '(no label)', href: e.href || '', kind: reached(e) ? 'contact' : e.event === 'interact' ? 'did' : e.event === 'outbound' ? 'out' : 'site', n: 0, who: new Set(), pages: new Map(), last: 0 }).get(k);
        r.n++; r.who.add(p.key); r.last = Math.max(r.last, e.t); r.pages.set(g.path, (r.pages.get(g.path) || 0) + 1);
    }
    return [...m.values()].map(r => ({ ...r, people: r.who.size, where: [...r.pages].sort((a, b) => b[1] - a[1]).map(x => x[0]) })).sort((a, b) => b.n - a.n);
}

const clicksOf = list => list.flatMap(p => p.acts.filter(e => e.event !== 'interact' && e.href).map(e => ({ ...e, who: p.key })));
const tally = (rows, more) => ({ ...more, n: rows.length, people: new Set(rows.map(e => e.who)).size, last: Math.max(0, ...rows.map(e => e.t)) });
const byUse = (a, b) => b.n - a.n || b.people - a.people || a.name.localeCompare(b.name);

// How often each project was opened. projects: [{ name, url }], every one of them, so the ones nobody opened show too.
export function projectTable(list, projects, keyOf) {
    const groups = Map.groupBy(clicksOf(list).filter(e => /^https?:/.test(e.href)), e => keyOf(e.href));
    return [...new Map(projects.map(p => [keyOf(p.url), p]))].map(([key, p]) => tally(groups.get(key) || [], p)).sort(byUse);
}

// How often each style was picked, and how long people stay on the home page in it. styles: [{ key, name }]
export function styleTable(list, styles) {
    const picks = Map.groupBy(clicksOf(list), e => new URLSearchParams(e.href.split('?')[1]?.split('#')[0]).get('style') || '');
    const seen = list.flatMap(p => p.visits.flatMap(v => v.pages.filter(g => g.path === '/' && g.style).map(g => ({ ...g, who: p.key }))));
    return styles.map(s => { const used = seen.filter(g => g.style === s.key); return tally(picks.get(s.key) || [], { ...s, seen: new Set(used.map(g => g.who)).size, typical: median(used.map(g => g.secs)) }); }).sort(byUse);
}
