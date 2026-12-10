# Hermes Agent directive — KidRadar (continue from v0.1.0)

Paste everything below the line into Hermes.

---

**Objective:** Take KidRadar from a working v0.1.0 to device-verified and web-launched. The code already exists. Do not re-scaffold or rewrite working modules.

**Workspace:** `/home/cyserman/projects/kid-radar`. Read `README.md` and `STANDING.md` first. Log every completed step as one dated line in `STANDING.md` → "Done", and keep "Next" current.

**Ground rules**
- All tunables live in `www/js/config.js`. Never hard-code URLs, colors, or timings elsewhere.
- `radar-engine.js` and `audio-fx.js` stay UI-agnostic (reusable). Kid wording lives in `mascot.js` / `app.js`.
- UI text: no weather jargon ("reflectivity", "dBZ", "advisory"). Short sentences a 6-year-old can follow.
- Sounds: Web Audio synthesis only. No audio files.
- Do NOT add location permissions to the default Android build (Google Play Families policy). Use `node scripts/set-location.mjs on` only for the family/sideload build, then switch it back `off`.
- RainViewer free tier (2026): Universal Blue only, max zoom 7, 100 req/IP/min, attribution mandatory, personal/educational use. Don't raise `maxFrames` above 7 or remove the attribution.
- Run `npm run check` after any JS change. If anything fails, stop and log it.

**Steps**
1. **Env check:** `node -v` (≥20), `java -version` (21), `$ANDROID_HOME` has platform 36. Log anything missing to STANDING.md and continue with web-only steps.
2. **Install + verify:** `npm install && npm run check`.
3. **Live web test:** `npm run serve`, then open http://localhost:8080 in headless Chromium (Playwright). Assert:
   - zero `pageerror` events
   - ≥1 request to `mesonet.agron.iastate.edu` returns 200 with `image/png`
   - after clicking `#btnSource`, `api.rainviewer.com/public/weather-maps.json` returns 200 and the attribution shows "RainViewer"
   - clicking `#btnPlay` changes `#timeLabel` within 2 s
   - screenshots at 412×860 and 1180×820 saved to `qa/`
4. **Android build:** `npm run android:debug`. Copy the APK to `dist/KidRadar-playsafe-debug.apk`. For the family build: `node scripts/set-location.mjs on && npx cap sync android && (cd android && ./gradlew assembleDebug)`, copy to `dist/KidRadar-family-gps-debug.apk`, then `node scripts/set-location.mjs off && npx cap sync android`.
5. **Device test (if `adb devices` shows a device):** install both APKs and smoke-test: map loads, Play loops, sounds play after the first tap, stickers persist after restart. Grab screenshots with `adb exec-out screencap -p`.
6. **Web launch:** deploy `www/` as static files behind HTTPS (nginx on the VPS or Cloudflare Pages). Run `npm install` first so `www/vendor/leaflet` exists. Bump `VERSION` in `www/sw.js` on every deploy.
7. **Report:** update STANDING.md "Status" and list anything still unverified.

**Stop and ask a human before:** creating a release keystore, publishing to Play, adding any ads/analytics SDK, or switching to a paid radar provider.
