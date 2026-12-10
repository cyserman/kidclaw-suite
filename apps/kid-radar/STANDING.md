# KidRadar — STANDING

_Agents: append one dated line per completed step. Keep "Next" current. Don't delete history._

## Status: v0.1.0 — web app working, debug APKs built

## Done
- 2026-11-27 — Scaffold: package.json, Capacitor 8.6 (JDK 21 / SDK 36), Leaflet 1.9.4 vendored locally (no CDN).
- 2026-11-27 — Radar engine: two sources behind one interface. USA = IEM NEXRAD (12 frames / 5 min, default). World = RainViewer (7 frames / 10 min, zoom-7 cap). Auto-fallback between them, one hop only.
- 2026-11-27 — Kid layer: Drizzle mascot with moods, per-source color decoder, storm-movie loop with end pause, time-travel slider with kid time labels ("Right now!", "35 minutes ago"), 4 sound buttons + pop/whoosh (all Web Audio synth), stickers (🏰🦆⚡🌈, persisted, tap to remove, 🧽 clear), read-aloud toggle, mute.
- 2026-11-27 — NWS alerts → kid language (`KR.kidAlert`), warnings first, coords rounded to ~1 km.
- 2026-11-27 — PWA: manifest, maskable icons, shell-only service worker (radar is never cached).
- 2026-11-27 — Android: `cap add android`, launcher icons + splash via @capacitor/assets, location OFF by default (Play Families policy), `scripts/set-location.mjs on|off` toggle. Built `KidRadar-playsafe-debug.apk` and `KidRadar-family-gps-debug.apk`.
- 2026-11-27 — QA: headless Chromium at 412×860 and 1180×820 with mocked tiles. Verified loop, slider, stamp placement + alert message, World fallback when RainViewer is down, World success + legend swap, Find Me failure → Home Base hint. Zero page errors.
- 2026-11-27 — Fixed during QA: fallback didn't switch when World failed; clipped-shadow strip on the tool column; alert grammar.

## Not yet verified (needs a real device / live network)
- [ ] Live IEM + RainViewer tiles render (only mocked tiles were tested in the sandbox)
- [ ] APK on a physical Android device: audio unlock on first tap, read-aloud voice, GPS prompt (family build)
- [ ] Hosted web launch over HTTPS (service worker + install prompt)

## Next
1. Device test both APKs; log results here.
2. Pick web hosting (static: Cloudflare Pages / VPS nginx). Needs HTTPS for SW + geolocation.
3. Optional "Weather words" mini-lesson card (what radar is, why thunder follows lightning). Link to NOAA SciJinks.
4. Release prep only if going public: release keystore, AAB, privacy policy page, Families declaration (see README pitfalls).
