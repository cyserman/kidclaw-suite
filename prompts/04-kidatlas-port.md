# 04 — kidatlas (port KidRadar's web stack; spike first)

Read `state/TRUTH_SPINE.md`. Build kidatlas on KidRadar's proven web/Capacitor stack, not a fresh native app.

**Spike before committing (blocker):** confirm MapLibre GL JS + PMTiles range-reads work offline inside a Capacitor WebView. If they don't, fall back to MapLibre Native or pre-rendered `.mbtiles`. Record the result in `state/RESEARCH_NOTES.md` before writing app code.

Reuse from KidRadar directly: `stamps.js` (→ "Drop a Treasure Pin"), `audio-fx.js`, `mascot.js`, `storage.js`, 64px touch targets, the offline service worker, and the Capacitor build. Swap Leaflet → MapLibre GL JS.

Features:
- 3-layer style only: terrain/water relief, glowing breadcrumb trail, oversized landmark icons. No street numbers, business pins, or traffic.
- 3-stop zoom slider: Window View → State Puzzle → Country & Globe.
- Tap-to-hear landmark voice facts (shared TTS); Day/Night shadow toggle.
- Optional later: host phone moves the truck icon via cabin-mesh — deferred to v2.

Verify build + offline load with no network. Log to `state/BUILD_LEDGER.md`.
