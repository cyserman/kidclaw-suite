# 03 — kidclaw-roadtrip = Android Auto shell around the shared engine

Read `state/TRUTH_SPINE.md`. Do NOT rebuild the tutor/quiz/story logic — that's the `shared/engine` extracted in prompt 01. This app is the thin native layer that lets it run hands-free in the truck.

Native Kotlin scope (only what AA actually requires):
1. `MediaBrowserService` / `MediaSessionCompat` so KidClaw shows up as an Android Auto audio app; map steering-wheel `KEYCODE_MEDIA_NEXT` → next quiz/story, `KEYCODE_MEDIA_PLAY_PAUSE` → pause/resume.
2. `AudioFocusRequest` with `setWillPauseWhenDucked(true)` so Google Maps turn-by-turn always takes priority over KidClaw's voice.
3. `RouteTracker`: location updates → distance/ETA, state-border + milestone events feeding the shared engine's system prompt.
4. Offline: bundled `shared/curriculum` JSON + Android TTS. No cabin-mesh, no on-device LLM in v1. Cloud calls go through the proxy only.
5. Trip sign-off at <2 mi / arrival: `"When are we going back—that was fun!"`

How the engine is hosted (pick in RESEARCH_NOTES first): a WebView/Capacitor host running the shared JS engine, or a Kotlin port of the loop calling the proxy. Prefer the WebView host to reuse the existing code.

Verify `./gradlew test assembleDebug`. Log to `state/BUILD_LEDGER.md`.
