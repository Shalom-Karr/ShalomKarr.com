/**
 * The master list of apps available in the SK-AppStore.
 * Edit this array to add/remove apps; both /api/apps and /api/devices read it.
 */
export const APPS = [
  {
    name: "Shalom Karr",
    package_name: "com.shalomkarr.appstore",
    version: "2.0.1",
    version_code: 23,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/app.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.shalomkarr.appstore.png",
    description: "Shalom Karr App Store (this app)",
  },
  {
    name: "JTech",
    package_name: "com.android.cts.jtech",
    version: "2.6",
    version_code: 8,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/jtech.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.android.cts.jtech.png",
    description: "JTech D-Pad",
  },
  {
    name: "Zemer",
    package_name: "com.jtech.zemer",
    version: "41",
    version_code: 41,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/zemer.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.jtech.zemer.png",
    description: "Jewish Music Player",
  },
  {
    name: "Google Voice",
    package_name: "com.google.android.apps.googlevoice",
    version: "2026.11.08.1021232647",
    version_code: 4051257,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/googlevoice.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.google.android.apps.googlevoice.png",
    description: "Google Voice (needs Google Play Services)",
  },
  {
    name: "Veo",
    package_name: "com.pgt.veoride",
    version: "4.75.0",
    version_code: 404,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/veo.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.pgt.veoride.png",
    description: "Veo electric scooters",
  },
  {
    name: "Google Wallet",
    package_name: "com.google.android.apps.walletnfcrel",
    version: "26.45.1018379642",
    version_code: 934042129,
    apk_url: "https://github.com/Shalom-Karr/ShalomKarr.com/releases/download/appstore-apks/googlewallet.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.google.android.apps.walletnfcrel.png",
    description: "Google Wallet (needs Play Services; split-APK, may be limited)",
  },
  {
    name: "WhatsApp",
    package_name: "com.whatsapp",
    version: "2.26.20.72",
    version_code: 262007201,
    apk_url: "https://www.whatsapp.com/android/current/WhatsApp.apk",
    icon_url: "https://shalomkarr.com/appstore/icons/com.whatsapp.png",
    description: "WhatsApp Messenger (official download)",
  },
];
