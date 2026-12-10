// Toggle GPS for the Android build.
//   node scripts/set-location.mjs off  -> Play-Store-safe (Families policy: kids-only apps may not request location)
//   node scripts/set-location.mjs on   -> sideload/family build: adds COARSE+FINE (Capacitor's WebView asks for both;
//                                          COARSE alone silently fails on Android 7-11) and flips nativeLocation.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const mode = process.argv[2];
if (!["on", "off"].includes(mode)) { console.error("usage: node scripts/set-location.mjs on|off"); process.exit(1); }
const on = mode === "on";

const cfgPath = "www/js/config.js";
let cfg = readFileSync(cfgPath, "utf8");
cfg = cfg.replace(/nativeLocation:\s*(true|false)/, `nativeLocation: ${on}`);
writeFileSync(cfgPath, cfg);

const man = "android/app/src/main/AndroidManifest.xml";
if (existsSync(man)) {
  let xml = readFileSync(man, "utf8").replace(/\s*<uses-permission android:name="android\.permission\.ACCESS_(COARSE|FINE)_LOCATION" \/>/g, "");
  if (on) xml = xml.replace('<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />\n    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />');
  writeFileSync(man, xml);
} else console.warn("no android/ project yet - only config.js updated");
console.log(`location ${mode}. Now run: npx cap sync android`);
