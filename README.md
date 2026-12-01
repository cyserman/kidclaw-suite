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

## Hosting on GitHub Pages (free, public repo)

GitHub Pages hosting is free for public repositories. The included `.github/workflows/deploy-pages.yml` builds the two React apps and publishes all four offline PWAs under one launcher URL.

1. Push this repo to a **public** GitHub repository.
2. Repo **Settings → Pages → Source → GitHub Actions**.
3. The workflow runs on push to `main`/`master`; open the Pages URL and "Add to Home Screen."

**Pages is static — it cannot run the Express/Gemini `/api` server.** On Pages the four PWAs work fully offline and AI features fall back to the bundled offline answers. To get AI on the web, host `shared/proxy/` (or `apps/kidclaw-explorer/server`) on a free Node host (Cloudflare Workers, Render, Fly.io, Vercel) with `GEMINI_API_KEY` + abuse caps set, then build with `VITE_KIDCLAW_PROXY_URL=https://your-proxy.example` and add that origin to `KIDCLAW_ALLOWED_ORIGINS`.

### AI on the web (optional, free)

The repo includes a root `render.yaml` Blueprint that deploys the AI-enabled Explorer (React client + Express/Gemini `/api`). On [Render](https://render.com): **New → Blueprint → select this repo**, paste `GEMINI_API_KEY` when prompted, deploy. You get an HTTPS URL that works standalone on the tablet.

To also light up AI inside the GitHub Pages build, add a repo **Actions variable** `KIDCLAW_PROXY_URL=https://<your-service>.onrender.com` (Settings → Secrets and variables → Actions → Variables) and re-run the deploy — the workflow passes it to the build as `VITE_KIDCLAW_PROXY_URL`, and the server already allows the `https://cyserman.github.io` origin. Leave it unset and Pages stays offline-only.

## Verification

```bash
cd apps/kidclaw-explorer && npm run lint && npm run build
cd apps/heart-pocket-reader && npm run lint && npm run build
```

## Governance

- See `AGENTS.md` (symlinked as `CLAUDE.md`), `OVERSEER.md`, `state/TRUTH_SPINE.md`, and `state/BUILD_LEDGER.md`.
