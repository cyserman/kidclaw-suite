# 02 — Finish KidRadar (ship v0.1.0)

KidRadar already exists at v0.1.0 (web/PWA + Capacitor 8). Its own `HERMES_PROMPT.md` has the detailed steps — follow it. Summary of what remains:

1. `npm install && npm run check` (JS syntax + service-worker cache manifest).
2. Live web test with headless Chromium: zero `pageerror`, IEM NEXRAD tiles return 200 `image/png`, RainViewer attribution shows on source switch, Play loop updates the time label, screenshots at phone + tablet sizes.
3. Android: `npm run android:debug` → `dist/KidRadar-playsafe-debug.apk` (no location). Family build only via `set-location.mjs on`, then switch back off.
4. Device smoke test if `adb` shows a device.
5. Deploy `www/` behind HTTPS (VPS nginx or Cloudflare Pages); bump `VERSION` in `sw.js`.

**Stop and ask Chris before:** release keystore, Play publish, any ads/analytics SDK, or a paid radar provider.
