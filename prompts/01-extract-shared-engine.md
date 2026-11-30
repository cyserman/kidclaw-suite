# 01 — Finish KidClaw Explorer + extract shared engine

Read `state/TRUTH_SPINE.md` and `AGENTS.md`. The app in `apps/kidclaw-explorer` already works (React 19, Tailwind 4, Konva quiz, matter-js marble run, Web-Speech voice, Gemini chat). Improve and extract — do not rewrite.

**A. Fixes in `apps/kidclaw-explorer`:**
1. Age: change every "5-year-old" to 6 in the `SYSTEM_PROMPT` and UI copy. Twins are Leif and Louie, age 6.
2. Secrets: remove any direct `GEMINI_API_KEY` use from client code. Point `@google/genai` calls at a configurable base URL (the capped proxy from prompt 00). The key must never be in the bundle.
3. Confirm no `window.alert`/`confirm` (custom modals only) and 44px+ touch targets, per the handover constraints.
4. `npm run build` must pass clean.

**B. Extract to `shared/`** (plain TS modules, no app-specific imports):
- `shared/curriculum/` — the quiz/fact data as JSON (seed 25 cards: astronomy, geography, phonics, early math, dinosaurs, marble-run physics).
- `shared/engine/` — the quiz loop + turn-fairness (`lastResponder`: LEIF | LOUIE | TEAM) + the Gemini client wrapper (proxy-aware).
- `shared/audio-tts/` — the Web-Speech TTS/STT queue (web). Note where the Android `AudioFocusRequest` ducking equivalent will live for roadtrip.
Re-point `kidclaw-explorer` to import from `shared/` so there's one copy. Run `npm run build` again.

Record results in `state/BUILD_LEDGER.md`.
