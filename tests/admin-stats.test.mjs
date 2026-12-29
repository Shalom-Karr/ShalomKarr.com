// node tests/admin-stats.test.mjs
import assert from 'node:assert/strict';
import { projectKey } from '../cards.mjs';
import { projectTable, styleTable, people, between, totals, pageTable, clickTable, reached, sourceOf, median } from '../admin-stats.mjs';
const T = Date.parse('2026-12-28T12:00:00Z'); let id = 0;
const e = (min, event, more = {}) => ({ id: ++id, created_at: new Date(T + min * 60e3).toISOString(), event, path: '/', visitor: 'a', session: 's1', ip: '1.1.1.1', country: 'US', region: 'Ohio', city: 'Cleveland', browser: 'Chrome', device: 'mobile', ...more });
const rows = [
    e(0, 'view', { referrer: 'https://www.google.com/', meta: { pv: 'p1', title: 'Home', org: 'Spectrum' } }), e(1, 'ping', { duration_s: 15, meta: { pv: 'p1', scroll_pct: 20 } }),
    e(2, 'click', { label: 'Work', href: '/work/', meta: { pv: 'p1' } }), e(2, 'exit', { duration_s: 90, meta: { pv: 'p1', scroll_pct: 60, sections: { projects: 40 } } }),
    e(2, 'view', { path: '/work/', meta: { pv: 'p2' } }), e(3, 'click', { path: '/work/', label: 'Call', href: 'tel:+1', meta: { pv: 'p2' } }), e(4, 'exit', { path: '/work/', duration_s: 30, meta: { pv: 'p2' } }),
    e(120, 'view', { meta: { pv: 'p3' } }),                                           // same tab, two hours later: a new visit
    e(5, 'view', { visitor: 'b', session: 's2', browser: 'Bot' }), e(6, 'view', { visitor: 'c', session: 's3', meta: { org: 'Amazon.com' } }),
    e(7, 'view', { visitor: 'd', session: 's4' }), e(8, 'exit', { visitor: 'd', session: 's4', duration_s: 12 }), // rows from before pv existed
    e(9, 'view', { visitor: 'f', session: 's5' }), e(9.5, 'click', { visitor: 'f', session: 's5', label: 'X' }),
];
const all = people(rows), a = all.find(p => p.key === 'a'), who = k => all.find(p => p.key === k);
assert.equal(a.visits.length, 2); assert.equal(a.visits[0].pages.length, 2); assert.equal(a.visits[0].secs, 120); assert.equal(a.visits[0].from, 'Google');
assert.equal(a.visits[0].pages[0].scroll, 60); assert.deepEqual(a.visits[0].pages[0].sections, { projects: 40 }); assert.deepEqual(a.reached, ['called']); assert.equal(a.place, 'Cleveland, Ohio');
assert.ok(who('b').bot && who('c').bot && !a.bot); assert.equal(who('d').secs, 12); assert.equal(who('f').secs, 30);
const late = between(all, T + 60 * 60e3); assert.equal(late.length, 1); assert.ok(late[0].before); assert.equal(late[0].reached.length, 0); assert.ok(!between(all, T)[0].before);
const t = totals(all.filter(p => !p.bot)); assert.equal(t.people, 3); assert.equal(t.visits, 4); assert.equal(t.reached, 1);
const home = pageTable(all).find(p => p.path === '/'); assert.equal(home.people, 5); assert.equal(home.read, 60);
assert.deepEqual(clickTable(all).find(c => c.label === 'Call').where, ['/work/']); assert.equal(clickTable(all).find(c => c.label === 'Call').kind, 'contact');
assert.equal(reached({ event: 'interact', label: 'Pressed send on a form' }), 'sent a form'); assert.equal(sourceOf('not a url'), ''); assert.equal(median([]), 0); assert.equal(median([1, 3]), 2);
const more = people([
    e(200, 'view', { visitor: 'g', session: 's6', meta: { pv: 'q1', style: 'bold' } }), e(200, 'outbound', { visitor: 'g', session: 's6', label: 'SK Tools long text', href: 'https://sk-tools.pages.dev/', meta: { pv: 'q1' } }),
    e(201, 'outbound', { visitor: 'g', session: 's6', label: 'Open', href: 'https://tools.shalomkarr.com', meta: { pv: 'q1' } }), e(201, 'click', { visitor: 'g', session: 's6', label: 'Bold', href: '?style=bold', meta: { pv: 'q1' } }),
    e(202, 'click', { visitor: 'h', session: 's7', label: 'Kids', href: '/?style=kids#x' }), e(203, 'click', { visitor: 'g', session: 's6', label: 'Kids', href: '?style=kids', meta: { pv: 'q1' } }), e(204, 'exit', { visitor: 'g', session: 's6', duration_s: 40, meta: { pv: 'q1' } }),
]);
const tools = projectTable(more, [{ name: 'SK Tools', url: 'https://tools.shalomkarr.com/' }, { name: 'Quiet one', url: 'https://example.com' }], projectKey);
assert.deepEqual(tools.map(p => [p.name, p.n, p.people]), [['SK Tools', 2, 1], ['Quiet one', 0, 0]]);
const worn = styleTable(more, [{ key: 'studio', name: 'Studio' }, { key: 'bold', name: 'Bold' }, { key: 'kids', name: 'Kids' }]);
assert.deepEqual(worn.map(s => [s.name, s.n, s.people, s.seen, s.typical]), [['Kids', 2, 2, 0, 0], ['Bold', 1, 1, 1, 40], ['Studio', 0, 0, 0, 0]]);
const quiet = [e(300, 'view', { visitor: 'z', session: 's9', meta: { pv: 'z1' } })], at = T + 300 * 60e3;
assert.ok(people(quiet, at + 6 * 60e3)[0].bot); assert.ok(!people(quiet, at + 60e3)[0].bot);
assert.ok(!people([...quiet, e(301, 'exit', { visitor: 'z', session: 's9', duration_s: 0, meta: { pv: 'z1' } })], at + 6 * 60e3)[0].bot);
console.log('admin-stats: all checks passed');
