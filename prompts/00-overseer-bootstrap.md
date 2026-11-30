# 00 — Overseer bootstrap (inventory before you build)

Read `KIDCLAW_SUITE.md`, `AGENTS.md`, and `OVERSEER.md`. You are the Overseer/Researcher. Do NOT scaffold apps that already exist.

1. **Inventory first.** Walk `apps/` and record, per app, in `state/BUILD_LEDGER.md`: framework, whether it builds (`npm run build` / `./gradlew assembleDebug`), and what's missing. Expected: `kidclaw-explorer` (React 19 PWA, built), `playablegenie` (Gemini game studio), `kidatlas`/`heart-pocket-reader`/`kidclaw-roadtrip` (stubs or absent).
2. **Flag duplication.** Note any overlap between `playablegenie` and `kidclaw-explorer`'s GameStudio. Do not merge — just report, for Chris to decide.
3. **Research → `state/RESEARCH_NOTES.md`** (verify, don't assume):
   - MapLibre GL JS + PMTiles range-reads working offline inside a Capacitor WebView (blocker check for kidatlas).
   - Jetpack Media3 / `MediaBrowserService` manifest for Android Auto (roadtrip).
   - A minimal capped LLM proxy pattern (Cloudflare Worker or VPS) that holds `GEMINI_API_KEY` so no app ships it client-side.
4. Promote only verified specs to `state/TRUTH_SPINE.md`. Initialize `state/BUILD_LEDGER.md` with a Milestone 0 readiness checklist.

**Do not** add location permissions to any default build, raise offline scope beyond bundled JSON + Android TTS, or wire cabin-mesh / on-device LLMs in v1.
