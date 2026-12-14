/**
 * SK Launcher catalog = built-in apps (app-catalog.js) + apps added on the dashboard
 * (launcher_catalog table). A dashboard entry replaces a built-in one with the same package.
 */
import { APPS } from './app-catalog.js';
import { db } from './launcher.js';

export async function launcherCatalog(env) {
  const map = new Map(
    APPS.filter(a => a.package_name !== 'com.shalomkarr.appstore').map(a => [a.package_name, { ...a, custom: false }])
  );
  try {
    const r = await db(env, 'launcher_catalog?select=package_name,name,version_code,apk_url,description&order=name');
    if (r.ok) for (const a of await r.json()) map.set(a.package_name, { ...a, custom: true });
  } catch (_) { /* table not created yet: built-ins only */ }
  return [...map.values()].sort((x, y) => x.name.localeCompare(y.name));
}
