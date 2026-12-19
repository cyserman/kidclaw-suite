# KidClaw Builder Rules

- Scope is Lee and Lew, age 6.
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
- `apps/harmonica-quest/` — *Harmonica Quest* C harmonica songbook & sticker chart (offline single-file HTML5 PWA).
- `apps/heart-pocket-reader/` — *Secret Heart Pocket* bedtime story reader (React 19 + Vite + Tailwind 4 PWA). Run `npm run lint && npm run build`.
- `apps/kidclaw-roadtrip/` — Placeholder for Android Auto thin shell (`prompts/03-roadtrip-aa-shell.md`).
- `apps/playablegenie/` — **PARKED**; do not develop or merge.
- `shared/` — Shared curriculum JSON (`cards.json`, `phonics.json`, `quizzes.json`), `engine/` (`curriculumEngine.ts`, `turnFairness.ts`, `proxyClient.ts`), `audio-tts/`, and `proxy/`.
- `portal/` & `.github/workflows/deploy-pages.yml` — Static launcher hub & GitHub Pages deployment for all 4 offline PWAs.
- `prompts/` — Agent task prompts, including `prompts/KID_MODE_PROMPT.md` for Lee & Lew's guided vibe-coding sessions.

## Kid-Friendly Explainer Mode

When Lee or Lew (age 6) ask how code works or want to change a game:
- Explain concepts using fun, visual analogies (toy cars, building blocks, stickers, stars).
- Keep explanations short (2–4 sentences) and celebrate their curiosity.
- Never remove safety guardrails (`>= 64px` buttons, offline-first data, zero external links, zero unmoderated text boxes).

## One House Rule (every agent, every harness)

This repo is the only home for KidClaw work. `AGENTS.md` is the one rulebook; `CLAUDE.md` and `GEMINI.md` are symlinks to it, so every harness reads the same rules.

1. Before creating any file, look up its home in `HOUSE.md`. If it has a home, edit that file in place.
2. Never save a second copy (`-v2`, `-final`, `copy`, `(1)`, `-old`, `backup`). Git keeps the history.
3. Something with no home yet goes in the folder `HOUSE.md` names for its kind, and you add a line to `HOUSE.md` in the same change.
4. Drafts and experiments never become canonical by accident: delete them or move them into their mapped home before merging.
5. Run `python3 scripts/house_check.py` before committing. CI runs it on every push and pull request.
