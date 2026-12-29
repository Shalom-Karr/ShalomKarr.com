// Client analytics. Sends compact events to /api/event, which adds the IP, the
// place, the network and a parsed user agent before writing to Supabase.
//
// Nothing here talks to Supabase directly: a browser cannot be trusted to
// report its own country, and keeping the write server-side means site_events
// needs no anon INSERT policy.
//
// What people type is never recorded: only that they started or sent a form,
// or used the search box.

const ENDPOINT = '/api/event';
const IDLE_MS = 60000; // no scroll, key or pointer for this long: the person has left the desk

const keep = (box, key, make) => {
  try {
    let v = box().getItem(key);
    if (!v) { v = make(); box().setItem(key, v); }
    return v;
  } catch { return null; }
};
const id = () => crypto.randomUUID();

// Per-tab session, per-browser visitor. pv marks one page being open, so its
// clicks and its time stay together.
const session = keep(() => sessionStorage, 'sk_sid', id);
const visitor = keep(() => localStorage, 'sk_vid', id);
const pv = id().slice(0, 8);

let maxScroll = 0, active = 0, lastInput = Date.now(), reported = -1, pinged = 0, ready = false;
const sections = {};

const base = () => ({
  path: location.pathname,
  referrer: document.referrer || null,
  screen: `${screen.width}x${screen.height}`,
  viewport: `${innerWidth}x${innerHeight}`,
  session,
  visitor,
});

// Batched so a burst of clicks is one request. Flushed on a short timer, and
// synchronously on unload via sendBeacon.
let queue = [];
let flushTimer = null;

function flush(useBeacon = false) {
  if (!queue.length) return;
  const payload = JSON.stringify(queue);
  queue = [];
  clearTimeout(flushTimer);
  flushTimer = null;

  // sendBeacon survives page unload where fetch does not.
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: 'application/json' }));
    return;
  }
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {}); // analytics must never break the page
}

function send(event, { meta, ...extra } = {}) {
  queue.push({ event, ...base(), ...extra, meta: { pv, ...meta } });
  if (!flushTimer) flushTimer = setTimeout(() => flush(false), 1500);
}

function sectionOf(el) {
  const s = el?.closest?.('section[id], [data-section]');
  return s ? (s.id || s.dataset.section || null) : null;
}

function labelOf(el) {
  const t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
  if (t) return t.slice(0, 120);
  const img = el.querySelector('img[alt]');
  return img?.alt ? img.alt.slice(0, 120) : '(no label)';
}

const interact = (label, el) => send('interact', { label, section: sectionOf(el) });

function visitInfo() {
  const q = new URLSearchParams(location.search), nav = performance.getEntriesByType?.('navigation')[0];
  const from = q.get('utm_source') || q.get('ref');
  return {
    title: document.title.slice(0, 120),
    style: document.documentElement.dataset.style || document.documentElement.dataset.look || undefined,
    lang: navigator.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    campaign: from ? [from, q.get('utm_medium'), q.get('utm_campaign')].filter(Boolean).join(' / ').slice(0, 120) : undefined,
    load_ms: nav?.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd) : undefined,
  };
}

// Totals for this page so far. Sent again whenever they grow; readers take the highest.
function report(event) {
  if (active === reported) return;
  reported = active;
  send(event, { duration_s: active, meta: { scroll_pct: Math.min(100, maxScroll), sections: { ...sections } } });
}

export function initAnalytics() {
  if (ready) return;
  ready = true;
  send('view', { meta: visitInfo() });

  const awake = () => { lastInput = Date.now(); };
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel']) addEventListener(type, awake, { passive: true, capture: true });

  // Capture phase: a handler that navigates away or calls stopPropagation
  // would otherwise swallow the event before it reached document.
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('a[href], button, summary, [role="button"]');
    if (!el || el.dataset.noTrack !== undefined) return;
    const href = el.getAttribute('href') || null;
    const outbound = !!href && /^https?:\/\//.test(href) && !href.startsWith(location.origin);
    send(outbound ? 'outbound' : 'click', { label: labelOf(el), href, section: sectionOf(el) });
    // A click that leaves the page must go out now, not on the 1.5s timer.
    if (outbound || (href && !href.startsWith('#'))) flush(true);
  }, { capture: true });

  const once = new WeakSet();
  document.addEventListener('input', (e) => {
    const box = e.target, search = box.type === 'search' || !!box.closest?.('[role="search"]'), of = search ? box : box.form;
    if (!of || once.has(of)) return;
    once.add(of);
    interact(search ? 'Used the search box' : 'Started filling in a form', box);
  }, { capture: true });
  document.addEventListener('submit', (e) => {
    if (!e.target.querySelector?.('[type="search"]')) { interact('Pressed send on a form', e.target); flush(true); }
  }, { capture: true });
  document.addEventListener('copy', () => interact('Copied text', getSelection()?.anchorNode?.parentElement), { capture: true });
  document.addEventListener('play', (e) => { if (!e.target.muted && !once.has(e.target)) { once.add(e.target); interact('Played a video or sound', e.target); } }, { capture: true });

  addEventListener('scroll', () => {
    awake();
    const h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) maxScroll = Math.max(maxScroll, Math.round((scrollY / h) * 100));
  }, { passive: true });

  // Time counts only while the page is in front and somebody is using it.
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastInput > IDLE_MS) return;
    active += 1;
    const s = sectionOf(document.elementFromPoint(innerWidth / 2, innerHeight / 2));
    if (s) sections[s] = (sections[s] || 0) + 1;
    if (active === 15 || active - pinged >= 60) { pinged = active; report('ping'); }
  }, 1000);

  const leave = () => { report('exit'); flush(true); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  addEventListener('pagehide', leave, { capture: true });
}
