/**
 * GET /api/apps
 * Returns the list of apps available in the SK-AppStore.
 * Edit the APPS array below to add/remove apps.
 */
import { json } from '../_lib/launcher.js';

const APPS = [
  {
    name: "JTech",
    package_name: "com.android.cts.jtech",
    version: "2.6",
    version_code: 8,
    apk_url: "https://shalomkarr.com/appstore/jtech.apk",
    description: "JTech D-Pad",
  },
  {
    name: "Zemer",
    package_name: "com.jtech.zemer",
    version: "41",
    version_code: 41,
    apk_url: "https://shalomkarr.com/appstore/zemer.apk",
    description: "Jewish Music Player",
  },
];

export function onRequestGet() {
  return json({ apps: APPS });
}
