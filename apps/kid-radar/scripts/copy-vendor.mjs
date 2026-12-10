// Copies Leaflet from node_modules into www/vendor so the app (and the APK) never depends on a CDN.
import { cpSync, mkdirSync, existsSync } from "node:fs";
const src = "node_modules/leaflet/dist";
const dst = "www/vendor/leaflet";
if (!existsSync(src)) { console.error("leaflet not installed - run npm install"); process.exit(1); }
mkdirSync(dst, { recursive: true });
for (const f of ["leaflet.js", "leaflet.css", "images"]) cpSync(`${src}/${f}`, `${dst}/${f}`, { recursive: true });
console.log("Leaflet vendored -> " + dst);
