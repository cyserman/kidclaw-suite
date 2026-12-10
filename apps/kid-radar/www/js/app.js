/* app.js - wires the map, radar engine, mascot, stamps and sounds together. */
(function () {
  "use strict";
  const cfg = KR.config;
  const $ = (id) => document.getElementById(id);

  const settings = Object.assign(
    { source: cfg.defaultSource, muted: false, voice: false },
    KR.store.get(cfg.storageKeys.settings, {})
  );
  const saveSettings = () => KR.store.set(cfg.storageKeys.settings, settings);

  /* ---------- map ---------- */
  const map = L.map("map", {
    zoomControl: false,
    minZoom: cfg.minZoom,
    maxZoom: cfg.maxZoom,
    worldCopyJump: true,
    tap: true
  }).setView([cfg.home.lat, cfg.home.lng], cfg.home.zoom);

  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

  // Basemap with automatic fallback if the first provider starts failing
  let baseIdx = 0, baseErrors = 0, baseLayer = null;
  function setBasemap(i) {
    if (baseLayer) map.removeLayer(baseLayer);
    const b = cfg.basemaps[i];
    baseLayer = L.tileLayer(b.url, {
      attribution: b.attribution,
      subdomains: b.subdomains || "abc",
      maxZoom: cfg.maxZoom,
      zIndex: 1
    }).addTo(map);
    baseErrors = 0;
    baseLayer.on("tileerror", () => {
      if (++baseErrors > 8 && baseIdx < cfg.basemaps.length - 1 && navigator.onLine) setBasemap(++baseIdx);
    });
  }
  setBasemap(0);

  /* ---------- mascot ---------- */
  const mascot = new KR.Mascot($("mascot"));
  mascot.setVoice(settings.voice);

  /* ---------- radar ---------- */
  const slider = $("slider");
  const timeLabel = $("timeLabel");
  const playBtn = $("btnPlay");
  let lastFrameCount = 0;
  let fallbackInFlight = false;

  const radar = new KR.RadarEngine(map, {
    onFrame(i, n, time, label) {
      if (n !== lastFrameCount) { slider.max = String(n - 1); lastFrameCount = n; }
      slider.value = String(i);
      timeLabel.textContent = label;
      timeLabel.classList.toggle("now", i === n - 1);
    },
    onStatus(s) {
      $("loading").classList.toggle("show", s === "loading");
    },
    onError(err, sourceKey) {
      console.warn("radar load failed", sourceKey, err);
      const other = sourceKey === "world" ? "usa" : "world";
      if (!navigator.onLine) {
        mascot.say("Uh oh, no internet! I need internet to see the clouds.", "sleepy");
        return;
      }
      // One hop only - never ping-pong between two dead sources
      if (fallbackInFlight) { mascot.say("Both weather maps are napping. Try again in a little bit!", "sleepy"); return; }
      mascot.say("Hmm, that map is napping. Let me try the other one!", "think");
      fallbackInFlight = true;
      switchSource(other, true).finally(() => { fallbackInFlight = false; });
    }
  });

  function updatePlayButton() {
    playBtn.textContent = radar.playing ? "⏸" : "▶";
    playBtn.setAttribute("aria-label", radar.playing ? "Pause" : "Play storm movie");
    playBtn.classList.toggle("playing", radar.playing);
  }

  playBtn.addEventListener("click", () => {
    const on = radar.toggle();
    updatePlayButton();
    KR.audio.play(on ? "whoosh" : "pop");
    if (on) mascot.say("Here comes the storm movie! Watch the clouds march!", "wow");
  });

  slider.addEventListener("input", () => {
    radar.pause(); updatePlayButton();
    radar.seek(Number(slider.value));
  });

  /* ---------- source switch ---------- */
  const sourceBtn = $("btnSource");
  function paintSourceButton() {
    const s = cfg.sources[settings.source];
    sourceBtn.querySelector("span").textContent = s.emoji;
    sourceBtn.querySelector("em").textContent = settings.source === "usa" ? "USA" : "World";
    mascot.setLegend(s.legend);
  }

  async function switchSource(key, silent) {
    settings.source = key; saveSettings();
    paintSourceButton();
    const ok = await radar.load(key);
    if (ok && !silent) {
      mascot.say(key === "usa"
        ? "USA close-up! Super sharp clouds from real weather radars."
        : "The whole world! It gets blurry if you zoom way in.", "wow");
    }
    updatePlayButton();
  }

  sourceBtn.addEventListener("click", () => {
    KR.audio.play("ping");
    switchSource(settings.source === "usa" ? "world" : "usa");
  });

  /* ---------- zoom + blurry hint ---------- */
  $("btnZoomIn").addEventListener("click", () => { map.zoomIn(); KR.audio.play("pop"); });
  $("btnZoomOut").addEventListener("click", () => { map.zoomOut(); KR.audio.play("pop"); });
  let blurHintShown = false;
  map.on("zoomend", () => {
    if (settings.source === "world" && map.getZoom() > cfg.sources.world.maxNativeZoom + 1 && !blurHintShown) {
      blurHintShown = true;
      mascot.say("Blurry up close? Tap the flag button for the sharp USA map!", "think");
    }
  });

  /* ---------- alerts (US only) ---------- */
  const alertCache = new Map();
  async function checkAlerts(lat, lng) {
    const key = lat.toFixed(2) + "," + lng.toFixed(2);
    const hit = alertCache.get(key);
    if (hit && Date.now() - hit.t < cfg.alertsCacheMs) return hit.v;
    try {
      const res = await fetch(cfg.alertsApi + lat.toFixed(2) + "," + lng.toFixed(2), {
        headers: { Accept: "application/geo+json" }
      });
      if (!res.ok) return null; // outside the US returns 4xx; that's fine
      const data = await res.json();
      const feats = (data.features || []).filter((f) => f.properties && f.properties.event);
      // Most serious first
      const rank = (ev) => /warning/i.test(ev) ? 0 : /watch/i.test(ev) ? 1 : 2;
      feats.sort((a, b) => rank(a.properties.event) - rank(b.properties.event));
      const v = feats.length ? feats[0].properties.event : "";
      alertCache.set(key, { t: Date.now(), v });
      return v;
    } catch (e) {
      return null;
    }
  }

  async function talkAboutSpot(lat, lng, placeName) {
    const ev = await checkAlerts(lat, lng);
    if (ev) {
      const a = KR.kidAlert(ev);
      mascot.say(a.text, a.mood);
      if (a.level !== "info") KR.audio.play("thunder");
    } else if (ev === "") {
      mascot.say(`No weather worries at your ${placeName}! Tap ▶ to watch the clouds march.`, "happy");
    }
  }

  /* ---------- stamps ---------- */
  const stampBtn = $("btnStamp");
  const tray = $("stampTray");
  const stamps = new KR.Stamps(map, {
    onPlace(item, def) {
      KR.audio.play("pop");
      mascot.say(`${def.emoji} ${def.name} placed!`, "wow");
      talkAboutSpot(item.lat, item.lng, def.name);
    },
    onRemove(item, def) {
      KR.audio.play("whoosh");
      mascot.say(`Bye bye, ${def.name}!`, "happy");
    }
  });

  function setStampMode(on) {
    stamps.setActive(on);
    stampBtn.setAttribute("aria-pressed", String(on));
    stampBtn.classList.toggle("on", on);
    tray.hidden = !on;
    layoutBottom();
    if (on) mascot.say("Stamp time! Pick a sticker, then tap the map.", "wow");
  }
  stampBtn.addEventListener("click", () => { KR.audio.play("pop"); setStampMode(!stamps.active); });

  tray.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => {
    stamps.setTool(b.dataset.tool);
    tray.querySelectorAll("[data-tool]").forEach((x) => x.classList.toggle("on", x === b));
    KR.audio.play("pop");
  }));
  tray.querySelector('[data-tool="home"]').classList.add("on");

  $("btnClearStamps").addEventListener("click", () => {
    stamps.clear(); KR.audio.play("whoosh");
    mascot.say("All clean! Sparkly map!", "happy");
  });

  /* ---------- find me / go home ---------- */
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const canLocate = "geolocation" in navigator && (!isNative || cfg.nativeLocation);
  const findBtn = $("btnFind");
  if (!canLocate) {
    findBtn.querySelector("span").textContent = "🏰";
    findBtn.querySelector("em").textContent = "Home";
    findBtn.setAttribute("aria-label", "Go to Home Base");
  }

  function goHome(prefix) {
    const home = stamps.home;
    if (home) {
      map.flyTo([home.lat, home.lng], Math.max(map.getZoom(), 9), { duration: 1.2 });
      mascot.say((prefix || "") + "Back to Home Base! 🏰", "wow");
      talkAboutSpot(home.lat, home.lng, "Home Base");
    } else {
      mascot.say((prefix || "") + "Tap 🎨, pick the 🏰 castle, and tap your town to make a Home Base!", "think");
    }
  }

  let meMarker = null;
  findBtn.addEventListener("click", () => {
    KR.audio.play("ping");
    if (!canLocate) { goHome(); return; }
    mascot.say("Looking for you… 🔍", "think");
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude: lat, longitude: lng } = pos.coords;
      if (meMarker) map.removeLayer(meMarker);
      meMarker = L.marker([lat, lng], {
        icon: L.divIcon({ className: "me-dot", html: "<i></i>", iconSize: [28, 28], iconAnchor: [14, 14] }),
        interactive: false
      }).addTo(map);
      map.flyTo([lat, lng], Math.max(map.getZoom(), 9), { duration: 1.2 });
      mascot.say("Found you! You're the blue dot.", "wow");
      talkAboutSpot(lat, lng, "spot");
    }, () => {
      goHome("I couldn't find you. ");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  /* ---------- soundboard ---------- */
  const soundLines = {
    thunder: ["BOOM! Thunder is the sound lightning makes!", "storm"],
    rain: ["Pitter patter! That's what the blue and green spots sound like.", "happy"],
    wind: ["Whoooosh! Wind pushes the clouds across the map.", "wow"],
    ping: ["Ping! Radar sends out beeps that bounce off raindrops.", "wow"]
  };
  document.querySelectorAll("[data-sound]").forEach((b) => b.addEventListener("click", () => {
    const name = b.dataset.sound;
    KR.audio.play(name, { exclusive: true });
    const [line, mood] = soundLines[name];
    mascot.say(line, mood);
    b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
  }));

  /* ---------- mute + voice ---------- */
  const muteBtn = $("btnMute"), voiceBtn = $("btnVoice");
  function paintToggles() {
    muteBtn.querySelector("span").textContent = settings.muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", String(settings.muted));
    voiceBtn.classList.toggle("on", settings.voice);
    voiceBtn.setAttribute("aria-pressed", String(settings.voice));
  }
  muteBtn.addEventListener("click", () => {
    settings.muted = !settings.muted; saveSettings();
    KR.audio.setMuted(settings.muted); paintToggles();
    if (!settings.muted) KR.audio.play("pop");
  });
  voiceBtn.addEventListener("click", () => {
    settings.voice = !settings.voice; saveSettings();
    mascot.setVoice(settings.voice); paintToggles();
    mascot.say(settings.voice ? "I'll read everything out loud now!" : "Okay, quiet reading mode.", "happy");
  });
  KR.audio.setMuted(settings.muted);
  paintToggles();

  // Audio can only start after a tap
  window.addEventListener("pointerdown", () => KR.audio.unlock(), { once: true, capture: true });

  /* ---------- layout: keep Leaflet attribution visible above the bottom UI ---------- */
  function layoutBottom() {
    const h = $("bottomUI").getBoundingClientRect().height;
    document.documentElement.style.setProperty("--bottom-ui-h", Math.ceil(h) + "px");
  }
  window.addEventListener("resize", layoutBottom);

  /* ---------- refresh + connectivity ---------- */
  let lastLoad = Date.now();
  setInterval(() => { if (!document.hidden && navigator.onLine) { radar.refresh(); lastLoad = Date.now(); } }, cfg.refreshMs);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - lastLoad > cfg.refreshMs) { radar.refresh(); lastLoad = Date.now(); }
    if (document.hidden) { radar.pause(); updatePlayButton(); KR.audio.stopAll(); }
  });
  window.addEventListener("offline", () => mascot.say("Uh oh, the internet went away. The map will wait!", "sleepy"));
  window.addEventListener("online", () => { mascot.say("Internet's back! Getting fresh clouds…", "wow"); radar.refresh(); });

  /* ---------- go ---------- */
  paintSourceButton();
  layoutBottom();
  switchSource(settings.source, true).then(() => {
    mascot.say("Hi! I'm Drizzle! Tap ▶ to watch real clouds move. Tap me to learn the colors!", "happy");
  });

  // PWA offline shell - web only. Capacitor already ships the files inside the APK.
  if ("serviceWorker" in navigator && !isNative && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW failed", e));
  }

  // Handy for debugging from the console / Hermes tests
  KR.app = { map, radar, stamps, mascot, settings };
})();
