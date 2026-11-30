# KidClaw Builder Rules

- Scope is Leif and Louie, age 6.
- Keep all v1 apps 100% offline-first; use bundled JSON and device text-to-speech only.
- Child-facing UI must use 64px or larger touch targets.
- No ads, no external child-facing links, no unmoderated text input, and no API key in a client bundle.
- Default Android builds request no location permission.
- Do not enable Nearby Connections cabin-mesh or on-device LLM features in v1.
- After each code task, run `npm run build`, `npm run check`, or `./gradlew test assembleDebug` as applicable.
- Record exact pass/fail and a dated completed-step line in `state/BUILD_LEDGER.md`.
- Never edit `state/TRUTH_SPINE.md` directly.

## Workspace Map

- `apps/kidclaw-explorer/` — Lead app (React 19 + Vite + TypeScript + Tailwind 4 + Konva + Matter.js PWA). Run `npm run lint && npm run build`.
- `apps/kidatlas/` — *Puff's Weather & Map Adventure* (offline single-file HTML5 PWA).
- `apps/recorder-quest/` — *Recorder Quest* music songbook & sticker chart (offline single-file HTML5 PWA).
- `apps/heart-pocket-reader/` — *Secret Heart Pocket* bedtime story reader (React 19 + Vite + Tailwind 4 PWA). Run `npm run lint && npm run build`.
- `apps/kidclaw-roadtrip/` — Placeholder for Android Auto thin shell (`prompts/03-roadtrip-aa-shell.md`).
- `apps/playablegenie/` — **PARKED**; do not develop or merge.
- `shared/` — Shared curriculum JSON (`cards.json`, `phonics.json`, `quizzes.json`), `engine/` (`curriculumEngine.ts`, `turnFairness.ts`, `proxyClient.ts`), `audio-tts/`, and `proxy/`.
- `portal/` & `.github/workflows/deploy-pages.yml` — Static launcher hub & GitHub Pages deployment for all 4 offline PWAs.
- `prompts/` — Agent task prompts, including `prompts/KID_MODE_PROMPT.md` for Leif & Louie's guided vibe-coding sessions.

## Kid-Friendly Explainer Mode

When Leif or Louie (age 6) ask how code works or want to change a game:
- Explain concepts using fun, visual analogies (toy cars, building blocks, stickers, stars).
- Keep explanations short (2–4 sentences) and celebrate their curiosity.
- Never remove safety guardrails (`>= 64px` buttons, offline-first data, zero external links, zero unmoderated text boxes).
