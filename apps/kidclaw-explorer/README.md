# 🏎️ KidClaw Explorer

KidClaw Explorer is a cheerful, glassmorphic educational app designed for 6-year-old twin boys. It combines voice interaction, interactive physics-based games, and a rich knowledge base to make learning about Phonics, Math, Geography, Stars, and Physics fun and engaging.

## 🌟 Key Features

### 1. **Ask KidClaw (Voice Chat)**
- Tap the big microphone button to talk directly to KidClaw, the friendly exploring robot.
- KidClaw answers in simple, encouraging language (3 sentences or less).
- Uses **Web Speech API** for real-time speech-to-text and text-to-speech.

### 2. **Smash the Answer! (Driving Quiz Game)**
- A high-excitement interactive game where kids steer a race car into the correct answer block.
- Powered by **Konva.js** for smooth canvas animations and collision detection.
- Teaches association between spoken words, visual text, and numbers.

### 3. **Marble Run Builder**
- A creative physics sandbox where kids can design their own marble runs.
- **Place Elements**: Tap to place ramps, blocks, and bumpers.
- **Physics Simulation**: Powered by **Matter.js**, allowing for realistic gravity and collisions.
- **Test & Iterate**: Drop a marble to see how it interacts with your design, then reset or clear to start over.

### 4. **KidClaw's Library**
- A "base library" of facts across multiple subjects.
- Interactive cards that KidClaw reads aloud when tapped.
- Covers topics like Gravity, The Sun, Phonics sounds, and more.

### 5. **Game Studio**
- Kids tap a suggested idea and Gemini writes a brand-new HTML5 game on the spot, tuned for 6-year-olds (huge touch targets, always a Retry button, never a dead end).
- Runs in a locked-down sandboxed `<iframe>` -- generated code can't touch cookies, storage, or navigate away from the app.

### 6. **Modern Glassmorphic Design**
- Frosted glass UI elements that "pop" off the screen.
- Vibrant, animated background blobs for a modern, high-quality feel.
- Installable as a PWA -- "Add to Home Screen" from Chrome on a tablet gives it a real app icon and offline reopen for everything except live AI calls.

---

## 🛠️ Setup Instructions

### 1. API Configuration
This app requires a **Gemini API Key** to generate dynamic quiz questions, power the AI chat, and generate games.

- Get a key at https://aistudio.google.com/apikey
- Copy `.env.example` to `.env` and set `GEMINI_API_KEY` there.
- The key is read only by `server/index.ts` (Node/Express) -- it is never bundled into the browser code. See `DEVELOPER_HANDOVER.md` before adding any new Gemini call.

### 2. Permissions
The app can use **Microphone** access for voice chat. No unmoderated typed text is accepted.

### 3. Development
```bash
npm install
npm run dev   # runs the Vite dev server (3000) and the API server (3001) together
```

### 4. Deploying (to actually put this on a tablet)
The app now has a real backend, so it needs somewhere that runs Node, not a static host. `render.yaml` is set up for a one-click deploy on [Render](https://render.com):

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. Render dashboard -> **New** -> **Blueprint** -> select this repo.
3. Render reads `render.yaml` and asks for `GEMINI_API_KEY` -- paste your key (it's stored as a Render secret, never in git).
4. Deploy. You get an HTTPS URL.
5. On the Android tablet, open that URL in Chrome, tap the **⋮** menu -> **Add to Home Screen**. It installs with a real icon and opens full-screen.

(Free-tier services spin down after ~15 minutes idle and take ~30s to wake on the next open -- fine for casual use.)

---

## 🏎️ How to Play

1. **Home Screen**: Choose between "Ask KidClaw", "Play Games", "Library", "Builder", or "Game Studio".
2. **Quiz Mode**: Tap a subject (like "Stars") to start a quiz. KidClaw will read the question and options. Tap the correct number to answer.
3. **Driving Game**: Tap "Play Games". Steer the red car by sliding your finger or mouse. Smash into the block that has the right answer!
4. **Voice Chat**: Tap the microphone at the top. Wait for KidClaw to say "Listening...", then ask your question -- or just type it if the mic isn't cooperating.
5. **Marble Run Builder**: Tap "Builder" to place ramps and bumpers, then drop a marble to test your design.
6. **Game Studio**: Tap "Game Studio", pick an idea or type your own, and KidClaw builds a brand-new game to play.

---

## 🚀 Future Roadmap (Play Store Ready)
- **Phonetic Dictionary**: Add a custom JSON dictionary for more precise "sounding out" of letters in Phonics mode.
- **Dynamic Curriculum**: Swap prompts based on the day of the week (e.g., Math Mondays).
- **Save a favorite Game Studio creation** so it survives past the current session instead of being generated fresh each time.

---

*Made with ❤️ for the twins to explore the universe!*
