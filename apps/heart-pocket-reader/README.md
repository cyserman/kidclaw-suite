# Heart Pocket Reader (Secret Heart Pocket)

Offline-first bedtime story reader for **Leif and Louie (age 6)**, built with the **Cozy Storybook** (`night` + `ember`, `glass-warm`, `btn-ember`) design system from `secret-heart-pocket-ui-docs`.

## Features
- **Bundled Story**: *Goodnight, My Brave Boys — A Bedtime Poem from Daddy* (`src/data/stories.json`, sourced from `assets/Goodnight, My Brave Boys.pdf`).
- **Device TTS & SFX**: Uses `shared/audio-tts` (`speak` + `playSfx`) for 100% offline read-aloud.
- **Bedtime Dimmer**: Softens screen brightness for low-light bedtime reading.
- **Child-Safe UI**: Minimum `64px` touch targets, no ads, no external links, and no unmoderated text input.
- **PWA Offline Ready**: Service worker (`public/sw.js`) precaches the app shell.

## Verification
```bash
npm run lint   # tsc --noEmit
npm run build  # vite build -> dist/
```
