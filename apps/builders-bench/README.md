# Builder's Bench

Offline idea cards for the boys' own apps. A builder picks who they are, which app, and what kind of idea (broken, better, new), records a voice clip, sketches the screen, and saves a card to Dad's inbox. Works on the Android tablets (Chrome PWA) and the Linux station.

- Single-file HTML5 PWA: `index.html`, `manifest.json`, `sw.js`. No network calls, no external assets.
- Cards (voice clip + sketch) live in IndexedDB on the device; names, stars and turn order in `localStorage` (`kidclaw.bench.v1`).
- Grown-up gate: press and hold 🔒 for 2.5 s. Inside: play clips, type what they asked for, set status (Waiting → Building → Shipped, which gives +3 stars), save a report file or share it.
- The report is one HTML file with a "Copy this into Claude" text block, the sketches and the voice clips embedded.
- Edit the `APPS` list at the top of the script to add or rename apps.
- Microphone permission is the only permission used. Voice prompts use the device text-to-speech; install the offline English voice on each tablet.
