// The street style: the 3D world plus the game (stamps, hidden donuts, car paint and the race).
import { startWorld } from './world.js';

const $ = s => document.querySelector(s);
const SAVE = 'sk_street';
const PAINTS = [['Taxi yellow', '#ffc21a', 0, 0], ['Fire red', '#d93a33', 4, 0], ['Lake blue', '#2a74c4', 8, 0], ['Glazed pink', '#ff7fb0', 0, 4], ['Night black', '#23303a', 0, 8], ['Gold', '#e8b339', 16, 8]];

export async function start({ stage, stops, goTo, place, toast, honk }) {
    let me = { stamps: [], donuts: [], paint: '#ffc21a', best: 0 };
    try { me = { ...me, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch { /* start fresh */ }
    const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(me)); } catch { /* private window */ } };
    const total = stops.length, donuts = 8;
    const has = ([, , s, d]) => me.stamps.length >= s && me.donuts.length >= d;

    const enter = i => {
        const a = stops[i].querySelector('a.btn'), url = a?.href;
        if (!url) return;
        if (a.getAttribute('href').startsWith('#')) { a.click(); return; }
        world.enter(i, () => { if (!window.open(url, '_blank', 'noopener')) { /* noopener always returns null, so there is nothing to check */ } setTimeout(() => stage.classList.remove('inside'), 700); });
    };
    const world = await startWorld({
        canvas: stage.querySelector('canvas'), stage, ids: stops.map(s => s.dataset.stop), found: me.donuts,
        onPick(what, k) {
            if (what === 'car') return honk();
            if (what === 'donut') {
                if (!me.donuts.includes(k)) me.donuts.push(k);
                win(`Donut ${me.donuts.length} of ${donuts}. ${me.donuts.length === donuts ? 'You found them all!' : 'Keep looking.'}`); return;
            }
            Math.abs(place() - what) < 0.35 && what ? enter(what) : goTo(what);
        },
    });
    world.paint(me.paint);

    const count = $('#pass-count'), light = $('#light');
    function show() {
        count.textContent = `Pass ${me.stamps.length}/${total}`;
        count.parentElement.setAttribute('aria-label', `Your street pass: ${me.stamps.length} of ${total} stops`);
        $('#pass-text').textContent = `You’ve been to ${me.stamps.length} of ${total} stops and found ${me.donuts.length} of ${donuts} hidden donuts. ${me.best ? `Your best race is ${me.best.toFixed(1)} seconds.` : 'You haven’t raced yet.'}`;
        document.querySelectorAll('[data-stamp]').forEach(li => li.classList.toggle('got', me.stamps.includes(li.dataset.stamp)));
        $('#paints').replaceChildren(...PAINTS.map(p => {
            const [name, color, s, d] = p, b = document.createElement('button'), i = document.createElement('i'), open = has(p);
            b.type = 'button'; b.disabled = !open; b.style.setProperty('--c', color); b.setAttribute('aria-pressed', me.paint === color);
            const need = [s && !(me.stamps.length >= s) ? `${s} stops` : '', d && !(me.donuts.length >= d) ? `${d} donuts` : ''].filter(Boolean).join(' and ');
            b.append(i, open ? name : `${name}: ${need}`); b.onclick = () => { me.paint = color; world.paint(color); save(); show(); };
            return b;
        }));
    }
    function win(text, before = PAINTS.filter(has).length) { save(); show(); toast(text); return before; }
    function stamp(i) {
        const id = stops[i].dataset.stop;
        if (me.stamps.includes(id)) return;
        const had = PAINTS.filter(has); me.stamps.push(id);
        const fresh = PAINTS.filter(p => has(p) && !had.includes(p))[0];
        save(); show();
        if (me.stamps.length === total) { world.hop(); toast('You’ve been to every stop on the street!'); } else if (fresh) toast(`New car paint: ${fresh[0]}. It’s in your pass.`);
    }

    const label = () => { light.textContent = world.isNight() ? 'Day' : 'Night'; light.setAttribute('aria-label', `Switch the street to ${world.isNight() ? 'day' : 'night'}`); };
    label(); light.onclick = () => { world.night(!world.isNight()); label(); };
    $('#open-pass').onclick = () => { show(); $('#pass').showModal(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('#race').hidden = true;
    $('.game').hidden = false; show();

    stage.addEventListener('click', e => {
        const a = e.target.closest('.stop a.btn');
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.getAttribute('href').startsWith('#') || a.dataset.go) return;
        e.preventDefault(); enter(stops.indexOf(a.closest('.stop')));
    });

    // The race
    let hud, lane = 0;
    const key = e => {
        const k = e.key;
        if (k === 'ArrowUp' || k === 'w') lane = 1; else if (k === 'ArrowDown' || k === 's') lane = 0; else if (k === ' ') world.race.hop(); else if (k === 'Escape') return finish(); else return;
        e.preventDefault(); world.race.lane(lane);
    };
    function finish(r) {
        world.race.stop(); hud.remove(); document.documentElement.classList.remove('racing'); removeEventListener('keydown', key, true); $('#race').focus({ preventScroll: true });
        if (!r) return;
        const time = r.time + r.hits * 0 - r.got * 0.5, best = !me.best || time < me.best;
        if (best) me.best = time;
        save(); show(); world.hop();
        toast(`${time.toFixed(1)} seconds${best ? ', your best yet!' : `. Your best is ${me.best.toFixed(1)}.`} ${r.hits} ${r.hits === 1 ? 'barrel' : 'barrels'} hit, ${r.got} ${r.got === 1 ? 'donut' : 'donuts'} eaten.`);
    }
    $('#race').onclick = () => {
        lane = 0; hud = document.createElement('div'); hud.className = 'hud'; hud.innerHTML = '<i></i><b>0.0</b><em></em><p>Dodge the barrels. Every donut takes half a second off.</p><div><button type="button">Up</button><button type="button">Down</button><button type="button">Jump</button><button type="button">Quit</button></div>';
        const [bar, clock, big, tip] = ['i', 'b', 'em', 'p'].map(s => hud.querySelector(s)), [up, down, hop, quit] = hud.querySelectorAll('button');
        up.onpointerdown = () => world.race.lane(lane = 1); down.onpointerdown = () => world.race.lane(lane = 0); hop.onpointerdown = () => world.race.hop(); quit.onclick = () => finish();
        stage.append(hud); document.documentElement.classList.add('racing'); addEventListener('keydown', key, true); hop.focus({ preventScroll: true });
        world.race.start(s => {
            if (s.over) return finish(s);
            if (s.count !== undefined) { big.textContent = s.count > 0 ? s.count : ''; return; }
            clock.textContent = (s.time - s.got * 0.5).toFixed(1); bar.style.transform = `scaleX(${s.done})`; if (s.time > 4) tip.hidden = true;
        });
    };
    let last = -1;
    return { drive(f) { world.drive(f); const i = Math.round(f); if (i !== last) { last = i; stamp(i); } }, enter };
}
