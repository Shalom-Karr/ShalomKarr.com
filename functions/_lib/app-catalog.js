/**
 * The master list of apps available in the SK-AppStore.
 * Edit this array to add/remove apps; both /api/apps and /api/devices read it.
 */
export const APPS = [
  {
    name: "Shalom Karr",
    package_name: "com.shalomkarr.appstore",
    version: "2.0.0",
    version_code: 22,
    apk_url: "https://shalomkarr.com/appstore/app.apk",
    description: "Shalom Karr App Store (this app)",
  },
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
  {
    name: "Google Voice",
    package_name: "com.google.android.apps.googlevoice",
    version: "2026.11.08.1021232647",
    version_code: 4051257,
    apk_url: "https://shalomkarr.com/appstore/googlevoice.apk",
    description: "Google Voice (needs Google Play Services)",
  },
  {
    name: "WhatsApp",
    package_name: "com.whatsapp",
    version: "2.26.20.72",
    version_code: 262007201,
    apk_url: "https://www.whatsapp.com/android/current/WhatsApp.apk",
    description: "WhatsApp Messenger (official download)",
  },
];
