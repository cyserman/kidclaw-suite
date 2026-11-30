# KidClaw Suite

Canonical offline-first educational suite for **Leif and Louie (age 6)**.

## Active Apps

- **`apps/kidclaw-explorer`** *(Lead App)*: React 19 + TypeScript + Tailwind CSS 4 + Konva + Matter.js PWA (Phonics, Math, Geography, Stars, Physics, Marble Run, Smash Race, and Mini-Game Arcade).
- **`apps/kidatlas`**: *Puff's Weather & Map Adventure* — offline-first weather and map explorer PWA.
- **`apps/recorder-quest`**: *Recorder Quest* — offline-first music-class songbook & sticker chart PWA.
- **`apps/heart-pocket-reader`**: *Secret Heart Pocket* — offline-first Cozy Storybook bedtime reader (*Goodnight, My Brave Boys*).
- **`apps/kidclaw-roadtrip`**: Placeholder for Android Auto thin shell (`prompts/03-roadtrip-aa-shell.md`).
- **`apps/playablegenie`**: **PARKED** — do not develop or merge.

## Shared Modules & Hosting

- **`shared/`**: `curriculum/` (`cards.json`, `phonics.json`, `quizzes.json`), `engine/` (`curriculumEngine.ts`, `turnFairness.ts`, `proxyClient.ts`), `audio-tts/` (Web Speech TTS + Web Audio SFX), and `proxy/` (optional capped Express proxy).
- **`portal/` & `.github/workflows/deploy-pages.yml`**: GitHub Pages launcher hub that builds and publishes all 4 offline PWAs under one URL.
- **`prompts/`**: Engineering & kid-mode agent prompts (`KID_MODE_PROMPT.md`, `00`–`04`).

## Verification

```bash
cd apps/kidclaw-explorer && npm run lint && npm run build
cd apps/heart-pocket-reader && npm run lint && npm run build
```

## Governance

- See `AGENTS.md` (symlinked as `CLAUDE.md`), `OVERSEER.md`, `state/TRUTH_SPINE.md`, and `state/BUILD_LEDGER.md`.
