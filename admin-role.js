// What the signed-in person may do: site_rbac_users, the same idea as Khal Yereim's roles.
// This only decides what to show. The database's own rules decide what is allowed.
export const PARTS = { visitors: ['Visitors', 'Who came and what they pressed'], messages: ['Messages', 'What people send from the contact form'], blog: ['Blog', 'Posts and the blog’s settings'], projects: ['Projects', 'The list on the home page'] };
export async function myRole(sb) {
    const { data: { session } } = await sb.auth.getSession(), user = session?.user;
    const none = { user, admin: false, can: () => false }; if (!user) return none;
    const all = { user, admin: true, can: () => true };
    const { data, error } = await sb.from('site_rbac_users').select('is_admin,permissions,status').eq('user_id', user.id).maybeSingle();
    if (error) {
        // Before the roles script has run there is no such table; then admin_users decides, as it always did.
        if (!['PGRST205', '42P01'].includes(error.code)) return none;
        const old = await sb.from('admin_users').select('email').ilike('email', user.email.replace(/[\\%_]/g, '\\$&')).limit(1);
        return old.data?.length ? { ...all, old: true } : none;
    }
    if (!data || data.status !== 'active') return none;
    return data.is_admin ? all : { user, admin: false, can: (part, change = false) => data.permissions?.[part] === 'edit' || (!change && data.permissions?.[part] === 'read') };
}
