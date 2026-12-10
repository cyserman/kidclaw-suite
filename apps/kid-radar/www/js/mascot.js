/* mascot.js - "Drizzle" the cloud. Talks, reacts, and decodes the radar colors.
 * Original character (no licensed IP). Optional read-aloud for pre-readers via speechSynthesis.
 */
window.KR = window.KR || {};

KR.Mascot = class Mascot {
  constructor(root) {
    this.root = root;
    this.face = root.querySelector(".mascot-face");
    this.bubble = root.querySelector(".mascot-bubble");
    this.legendEl = root.querySelector(".legend");
    this.voice = false;
    this.moodTimer = null;
    this.face.innerHTML = Mascot.svg();
    this.face.addEventListener("click", () => this.root.classList.toggle("legend-open"));
  }

  say(text, mood = "happy") {
    this.bubble.textContent = text;
    this.bubble.classList.remove("pop");
    void this.bubble.offsetWidth; // restart animation
    this.bubble.classList.add("pop");
    this.mood(mood);
    if (this.voice && "speechSynthesis" in window) {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?'-]/gu, ""));
        u.rate = 1.0; u.pitch = 1.3;
        speechSynthesis.speak(u);
      } catch (e) { /* not available in this WebView */ }
    }
  }

  // moods: happy, wow, storm, sleepy, think
  mood(m) {
    this.root.dataset.mood = m;
    this.face.classList.remove("bounce", "shake", "wobble");
    void this.face.offsetWidth;
    this.face.classList.add(m === "storm" ? "shake" : m === "wow" ? "bounce" : "wobble");
    clearTimeout(this.moodTimer);
    if (m !== "happy") this.moodTimer = setTimeout(() => { this.root.dataset.mood = "happy"; }, 6000);
  }

  setLegend(items) {
    this.legendEl.innerHTML = items.map((it) => `
      <li><span class="swatch" style="background:${it.color}"></span>
        <span><b>${it.label}</b><small>${it.tip}</small></span></li>`).join("");
  }

  setVoice(on) {
    this.voice = !!on;
    if (!on && "speechSynthesis" in window) speechSynthesis.cancel();
  }

  static svg() {
    return `
<svg viewBox="0 0 120 90" aria-hidden="true">
  <g class="cloud">
    <path d="M30 78 Q8 78 8 60 Q8 44 26 42 Q28 20 52 18 Q70 16 78 32 Q96 26 106 42 Q116 50 112 64 Q108 78 92 78 Z"
          fill="#fff" stroke="#3a6ea5" stroke-width="4" stroke-linejoin="round"/>
    <ellipse class="cheek" cx="38" cy="60" rx="7" ry="4" fill="#ffb3c7"/>
    <ellipse class="cheek" cx="86" cy="60" rx="7" ry="4" fill="#ffb3c7"/>
    <g class="eyes">
      <ellipse cx="48" cy="50" rx="5" ry="6.5" fill="#1d3557"/>
      <ellipse cx="76" cy="50" rx="5" ry="6.5" fill="#1d3557"/>
      <circle cx="50" cy="47" r="1.8" fill="#fff"/>
      <circle cx="78" cy="47" r="1.8" fill="#fff"/>
    </g>
    <path class="mouth mouth-happy" d="M52 62 Q62 72 72 62" fill="none" stroke="#1d3557" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse class="mouth mouth-wow" cx="62" cy="65" rx="5" ry="6" fill="#1d3557"/>
    <path class="mouth mouth-storm" d="M52 68 Q62 60 72 68" fill="none" stroke="#1d3557" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <g class="drops">
    <path d="M40 84 q-3 5 0 7 q3 -2 0 -7z" fill="#4dabf7"/>
    <path d="M62 84 q-3 5 0 7 q3 -2 0 -7z" fill="#4dabf7"/>
    <path d="M84 84 q-3 5 0 7 q3 -2 0 -7z" fill="#4dabf7"/>
  </g>
</svg>`;
  }
};

/* Turn NWS alert jargon into kid words. Safety first: anything dangerous says "find a grown-up". */
KR.kidAlert = function kidAlert(eventName) {
  const e = (eventName || "").toLowerCase();
  const level = e.includes("warning") ? "warn" : e.includes("watch") ? "watch" : "info";
  const start = { warn: "Whoa!", watch: "Heads up!", info: "Just so you know:" }[level];
  let what = "Special weather is happening here. Ask a grown-up to check it out.";
  if (e.includes("tornado")) what = level === "warn"
    ? "A twisty wind storm is close. Find a grown-up and go to your safe spot NOW!"
    : "Twisty wind storms could happen today. Stay close to a grown-up.";
  else if (e.includes("thunderstorm")) what = "Big thunderstorms are around here. When thunder roars, go indoors!";
  else if (e.includes("flood")) what = "Lots of extra water could cover the ground. Never play in flood water!";
  else if (/(winter|snow|blizzard|ice|sleet)/.test(e)) what = "Snow and ice are coming. Bundle up and walk carefully!";
  else if (/(freeze|frost|cold|chill)/.test(e)) what = "The air is super cold. Hat, gloves, and a warm coat!";
  else if (e.includes("heat")) what = "It's very hot out. Drink lots of water and find some shade!";
  else if (e.includes("wind")) what = "Super strong wind is blowing. Hold on to your hat!";
  else if (e.includes("fog")) what = "Thick fog is here. It's like being inside a cloud!";
  else if (e.includes("air quality") || e.includes("smoke")) what = "The air is dusty and smoky. Better to play inside today.";
  return { text: `${start} ${what}`, mood: level === "warn" ? "storm" : "wow", level };
};
