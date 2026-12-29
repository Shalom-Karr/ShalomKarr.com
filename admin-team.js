// The Team tab: who may use the admin page and which parts. Only an admin sees it.
import { supabase } from './supabase-client.js';
import { PARTS, myRole } from './admin-role.js';

const root = document.getElementById('content-team');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LEVELS = [['', 'No access'], ['read', 'Can look'], ['edit', 'Can change']];
let me = '', list = [];
const levels = (part, now) => LEVELS.filter(([v]) => !(part === 'visitors' && v === 'edit')).map(([v, t]) => `<option value="${v}"${v === (now || '') ? ' selected' : ''}>${t}</option>`).join('');
const parts = (perms = {}) => Object.entries(PARTS).map(([k, [name, what]]) => `<label class="t-part"><span>${name}<small>${what}</small></span><select name="${k}">${levels(k, perms[k])}</select></label>`).join('');
const say = (text, bad) => { const s = document.getElementById('t-say'); s.textContent = text; s.classList.toggle('bad', !!bad); };

export async function showTeam() {
    const role = await myRole(supabase); me = role.user?.id;
    if (role.old) { root.innerHTML = '<section class="v-card"><h2>Team</h2><p>Run site-rbac.sql in Supabase first. After that you can add people here.</p></section>'; return; }
    const { data, error } = await supabase.from('site_rbac_users').select('*').order('is_admin', { ascending: false }).order('email');
    if (error) { root.innerHTML = `<p class="v-empty">The team couldn’t be loaded: ${esc(error.message)}</p>`; return; }
    list = data; draw();
}
function draw() {
    root.innerHTML = `<p id="t-say" class="t-say" role="status"></p><div class="v-grid">
<section class="v-card v-wide"><h2>People who can sign in here</h2><p>Each person sees only the parts you pick.</p>
${list.map(p => `<form class="t-one" data-id="${esc(p.user_id)}"><div class="t-name"><strong>${esc(p.display_name || p.email)}</strong>${p.display_name ? `<small>${esc(p.email)}</small>` : ''}<span class="v-tag${p.status === 'active' ? ' hot' : ''}">${p.status === 'active' ? p.is_admin ? 'Admin, sees everything' : 'Can sign in' : 'Paused'}</span></div>
${p.user_id === me ? '<p class="t-me">This is you.</p>' : `${p.is_admin ? '' : `<div class="t-parts">${parts(p.permissions)}</div>`}<div class="t-do">${p.is_admin ? '' : '<button class="v-act main">Save access</button>'}<button type="button" class="v-act" data-do="admin">${p.is_admin ? 'Make a helper' : 'Make an admin'}</button><button type="button" class="v-act" data-do="pause">${p.status === 'active' ? 'Pause' : 'Let back in'}</button><button type="button" class="v-act" data-do="remove">Remove from team</button></div>`}</form>`).join('')}</section>
<section class="v-card v-wide"><h2>Add a person</h2><p>If the email already has a login on this database, such as Khal Yereim’s, they keep that password.</p>
<form id="t-add"><div class="t-fields"><label>Email<input name="email" type="email" required autocomplete="off"></label><label>Name<input name="name" maxlength="100" autocomplete="off"></label><label>First password, at least 10 characters<input name="password" type="text" minlength="10" required autocomplete="off"></label></div><div class="t-parts">${parts({ blog: 'edit' })}</div><button class="v-act main">Add to the team</button></form></section></div>`;
}
const chosen = form => Object.fromEntries(Object.keys(PARTS).map(k => [k, form.elements[k].value]).filter(([, v]) => v));
async function change(id, values, done) {
    const { data, error } = await supabase.from('site_rbac_users').update(values).eq('user_id', id).select();
    if (error || !data.length) return say(error?.message || 'Nothing was saved.', true);
    await showTeam(); say(done);
}
root.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, b = e.submitter;
    if (f.id !== 't-add') return change(f.dataset.id, { permissions: chosen(f) }, 'Access saved.');
    b.disabled = true; say('Adding…');
    try {
        const { data: { session } } = await supabase.auth.getSession();
        const r = await fetch('/api/team', { method: 'POST', headers: { 'content-type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ email: f.email.value, name: f.name && f.elements.name.value, password: f.password.value, permissions: chosen(f) }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return say(j.error || 'The person couldn’t be added.', true);
        await showTeam(); say(j.existing ? 'Added. They sign in with the password they already have.' : 'Added. Give them the email and password you chose.');
    } finally { b.disabled = false; }
});
root.addEventListener('click', async e => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const id = b.closest('form').dataset.id, p = list.find(x => x.user_id === id), who = p.display_name || p.email;
    if (b.dataset.do === 'pause') return change(id, { status: p.status === 'active' ? 'suspended' : 'active' }, p.status === 'active' ? `${who} is paused.` : `${who} can sign in again.`);
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = b.dataset.do === 'remove' ? 'Press again to remove' : 'Press again to change'; return; }
    if (b.dataset.do === 'admin') return change(id, { is_admin: !p.is_admin }, p.is_admin ? `${who} is a helper now.` : `${who} is an admin now.`);
    const { data, error } = await supabase.from('site_rbac_users').delete().eq('user_id', id).select();
    if (error || !data.length) return say(error?.message || 'Nobody was removed.', true);
    await showTeam(); say(`${who} is off the team. Their login still exists, because other sites may use it.`);
});
