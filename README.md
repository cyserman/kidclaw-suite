# KidClaw Suite

Canonical offline-first educational suite for **Leif and Louie (age 6)**.

## Architecture

- **`apps/kidclaw-explorer`** *(Lead App)*: React 19 + TypeScript + Tailwind CSS 4 + Konva + Matter.js PWA.
  - 100% offline-first with bundled curriculum cards, phonics dictionary, 20-question quiz bank, 3 offline HTML5 mini-games, and Web Audio API synthesized sound effects.
  - Child-safe UI: `>= 64px` touch targets, no ads, no external child-facing links, no unmoderated text input, and no client-side API keys.
- **`shared/`**:
  - `shared/curriculum/`: Bundled `cards.json` (25 discovery cards), `phonics.json`, and `quizzes.json`.
  - `shared/engine/`: `curriculumEngine.ts` (offline quiz/chat + `localStorage` star progress), `turnFairness.ts` (`LEIF`, `LOUIE`, `TEAM`), and `proxyClient.ts`.
  - `shared/audio-tts/`: Device Web Speech TTS (`speak`) and Web Audio API SFX (`playSfx`).
  - `shared/proxy/`: Capped Express proxy for optional cloud Gemini calls.
- **`apps/heart-pocket-reader`**: Offline-first bedtime story reader (**Secret Heart Pocket**) using the Cozy Storybook (`night` + `ember`) design system, bundled with *Goodnight, My Brave Boys* and device TTS.
- **`apps/kidatlas`**: Placeholder for offline geography explorer.
- **`apps/kidclaw-roadtrip`**: Placeholder for offline roadtrip companion.
- **`apps/playablegenie`**: **PARKED** — do not develop or merge.

## Development & Verification

```bash
cd apps/kidclaw-explorer
npm run lint   # tsc --noEmit
npm run build  # vite build -> dist/
```

## Platform & Packaging Rules

- Default Android builds must request **no location permission**.
- Android `AudioFocusRequest` must use `setWillPauseWhenDucked(true)` for Android Auto compatibility.
- Trip sign-off is: `"When are we going back—that was fun!"`
- See `AGENTS.md`, `state/TRUTH_SPINE.md`, and `state/BUILD_LEDGER.md` for project governance and verification history.
