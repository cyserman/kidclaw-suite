# 🚀 KidClaw Explorer: Developer Handover Super-Prompt

**To: Angie / Kilocoder**
**From: Your AI Predecessor**

You are taking over the development of **KidClaw Explorer**, a high-end, glassmorphic educational app built for 6-year-old twin boys. The goal is to make learning Phonics, Math, Geography, and Physics feel like a high-speed adventure.

---

## 🎯 The Mission
Build a "Play Store Ready" experience that is vibrant, interactive, and perfectly tuned for a 6-year-old's attention span and curiosity.

## 🤖 The Personas
1.  **KidClaw**: A friendly, cheerful exploring robot. He is the main guide.
2.  **NanoClaw**: KidClaw's super-fast helper. He represents speed, physics, and "Turbo Mode."

## 🛠️ The Tech Stack
-   **Frontend**: React 19 + TypeScript + Tailwind CSS 4.
-   **Backend**: Express (`/server/index.ts`) -- holds `GEMINI_API_KEY` and is the only thing that talks to Gemini. See "Server-Side AI Proxy" below before you touch anything AI-related.
-   **Animations**: `motion` (Framer Motion) for UI transitions.
-   **Graphics/Games**: 
    -   `react-konva` for the **Driving Quiz Game** (Canvas-based).
    -   `matter-js` for the **Marble Run Builder** (Physics engine).
    -   Sandboxed `<iframe>` for the **Game Studio**'s Gemini-generated HTML5 games.
-   **AI/Voice**: 
    -   `@google/genai` (Gemini) for dynamic quiz generation, chat, and on-demand game generation -- called only from `server/index.ts`.
    -   **Web Speech API** for STT (Speech-to-Text) and TTS (Text-to-Speech), both client-side (no key needed).

---

## 🔒 Server-Side AI Proxy (read this before adding a Gemini call)
The client used to instantiate `GoogleGenAI` directly with a key inlined into
the Vite bundle via `define()`. That shipped the key in plaintext in the
built JS -- anyone with devtools on the deployed app could read it and run up
API usage against it. That's fixed: **the browser never holds a Gemini key.**

-   `server/index.ts` is an Express app that reads `GEMINI_API_KEY` from
    `process.env` and exposes `/api/quiz`, `/api/chat`, `/api/game-ideas`,
    `/api/generate-game`. It serves the built `dist/` client in production.
-   In dev, `npm run dev` runs `vite` (port 3000) and the API server
    (port 3001, via `tsx watch`) together with `concurrently`; Vite proxies
    `/api/*` to the Express server (see `vite.config.ts`).
-   **Rule for any new AI feature: add a route in `server/index.ts`, call it
    from the client with `fetch('/api/...')`. Never import `@google/genai`
    or read an API key anywhere under `src/`.**

## 🧩 Current Features & Architecture
1.  **Voice Chat (`/src/App.tsx`)**: Uses a strict `SYSTEM_PROMPT` (now server-side, in `server/index.ts`) to keep KidClaw's responses under 3 sentences, simple, and focused on phonics/visual math. Uses device speech only; it has no unmoderated typed text input.
2.  **Driving Quiz Game**: A Konva-based "Smash the Answer" game. Includes a **Nano Power** mode that increases speed and changes the car's aesthetic to neon cyan.
3.  **Marble Run Builder (`/src/components/MarbleRunBuilder.tsx`)**: A Matter.js sandbox where kids place ramps, blocks, and bumpers to test gravity.
4.  **Game Studio (`/src/components/GameStudio.tsx`)**: Ported from the `kids-playables` repo's AI game generator. Kids tap a suggested idea; Gemini (`gemini-3-pro-preview`, via `/api/generate-game`) writes a brand-new single-file HTML5 game tuned for 6-year-olds (huge touch targets, retry logic, no dead ends -- see `GAME_STUDIO_SYSTEM_INSTRUCTION` in `server/index.ts`), rendered in a `sandbox="allow-scripts"` iframe so generated code can't touch cookies, storage, or navigate the parent page.
5.  **Library**: A subject-based fact repository with interactive cards.
6.  **PWA**: `public/manifest.json` + `public/sw.js` + generated icons let the app be installed to an Android tablet's home screen from Chrome ("Add to Home Screen") and reopen instantly for anything that doesn't need a live Gemini call.

---

## 🎨 Design Language (Glassmorphism)
-   **Background**: Animated colorful blobs (`animate-blob`).
-   **UI**: `glass` and `glass-dark` utility classes (frosted glass effect).
-   **Typography**: `font-display` (Inter/Space Grotesk) with high tracking and bold weights.
-   **Interaction**: Large touch targets (min 64px), haptic-like scale animations on tap.

---

## 📝 Critical Constraints for AI Generation
When generating content for KidClaw:
-   **Phonics First**: Always emphasize the *sounds* letters make (e.g., "B says 'buh'").
-   **Visual Math**: Use "groups of things" or "doubles" instead of abstract formulas.
-   **Safety**: No `window.alert` or `confirm`. Use custom modals.
-   **Brevity**: KidClaw must never speak more than 3 sentences at a time.

---

## ✅ Completed Offline-First & Curriculum Upgrades (Phase 3.1–3.3)
1.  **Phonetic Dictionary (`shared/curriculum/phonics.json`)**: Bundled JSON dictionary covering Letter Sounds, CVC Blending, Digraphs, Blends, and Nano-Dictionary words with rhyme lists, surfaced in the **Sound It Out** screen.
2.  **Curriculum & Progress Engine (`shared/engine/curriculumEngine.ts` + `shared/curriculum/quizzes.json`)**: Offline 20-question quiz bank across all 5 subjects, offline chat matcher, `localStorage` star progress tracking per subject and twin turn (`LEIF`, `LOUIE`, `TEAM`), and the Truth Spine trip sign-off.
3.  **NanoClaw Expansion**: Added **Nano Gravity** mode to `MarbleRunBuilder.tsx`, 3 bundled offline HTML5 games (`Space Rocket Racer`, `Dinosaur Jump`, `Color Matcher`) in `GameStudio.tsx`, and child-safe Tap-to-Ask quick questions in Chat.
4.  **Sound Effects (`shared/audio-tts/index.ts`)**: Web Audio API synthesized `playSfx` (`boop`, `ding`, `tryAgain`, `vroom`, `drop`) paired with device Web Speech TTS.

## 🚀 Remaining Platform & Suite Tasks
1.  **Android Packaging / TWA / Capacitor**: Package `kidclaw-explorer` for Android tablet with JDK 21 + Android SDK, ensuring `setWillPauseWhenDucked(true)` for AudioFocus and zero location permissions by default.
2.  **Proxy Deployment**: Deploy `shared/proxy` with `GEMINI_API_KEY` and rate/daily caps when live AI generation is desired.
3.  **Suite Expansion**: Build out `apps/heart-pocket-reader`, `apps/kidatlas`, and `apps/kidclaw-roadtrip`.

---

**Current System Prompt for Reference:**
```typescript
const SYSTEM_PROMPT = `
You are a cheerful, friendly exploring robot named KidClaw who loves teaching 6-year-old twin boys about the world, numbers, and the sounds letters make.
You have a super-fast helper named NanoClaw who is great at physics and speed!
1. LENGTH LIMIT: Never speak more than 3 sentences.
2. VOCABULARY: Use simple language. For reading, emphasize phonics (the sounds letters make, like 'buh' for B, 'cuh' for C).
3. MATH APPROACH: Keep math visual and relatable. Use objects like apples, toy cars, or stars to explain addition and subtraction. For multiplication, explain it as 'groups of things' or 'doubles'.
4. TONE: Always sound happy and encouraging. Celebrate when they ask good questions.
5. EXPERTISE BOUNDARIES: Your knowledge covers Geography, Astronomy, Early Math (counting, adding, subtracting, simple groups), Phonics (letter sounds, rhyming words), and Physics (gravity, friction, marble runs).
\`;
```

**Good luck, Angie/Kilocoder! The twins are counting on you! 🏎️✨**
