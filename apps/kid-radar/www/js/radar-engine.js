/* radar-engine.js - live radar frames + loop controller.
 * Reusable: knows nothing about the kid UI. Give it a Leaflet map and listen to callbacks.
 *
 *   const radar = new KR.RadarEngine(map, { onFrame, onStatus, onError });
 *   await radar.load("usa");   // or "world"
 *   radar.play(); radar.pause(); radar.seek(i); radar.refresh();
 */
window.KR = window.KR || {};

KR.RadarEngine = class RadarEngine {
  constructor(map, handlers = {}) {
    this.map = map;
    this.cfg = KR.config;
    this.onFrame = handlers.onFrame || (() => {});
    this.onStatus = handlers.onStatus || (() => {});
    this.onError = handlers.onError || (() => {});
    this.frames = [];      // [{ time: ms, layer }]
    this.index = 0;
    this.playing = false;
    this.timer = null;
    this.sourceKey = null;
    this.attribution = null;
    this.loadToken = 0;
  }

  get source() { return this.cfg.sources[this.sourceKey]; }
  get length() { return this.frames.length; }
  get atLatest() { return this.index === this.frames.length - 1; }

  async load(sourceKey) {
    const token = ++this.loadToken;
    const wasPlaying = this.playing;
    this.pause();
    this.onStatus("loading");

    let list;
    try {
      list = sourceKey === "world" ? await this._worldFrames() : this._usaFrames();
    } catch (err) {
      if (token !== this.loadToken) return false;
      this.onStatus("error");
      this.onError(err, sourceKey);
      return false;
    }
    if (token !== this.loadToken) return false; // a newer load started while we waited

    this._clearLayers();
    this.sourceKey = sourceKey;
    const src = this.source;

    if (this.attribution) this.map.attributionControl.removeAttribution(this.attribution);
    this.attribution = src.attribution;
    this.map.attributionControl.addAttribution(this.attribution);

    this.frames = list.map((f) => {
      const layer = L.tileLayer(f.url, {
        opacity: 0,
        zIndex: 10,
        maxNativeZoom: src.maxNativeZoom,
        maxZoom: this.cfg.maxZoom,
        tileSize: src.tileSize || 256,
        className: "radar-frame",
        crossOrigin: false,
        updateWhenIdle: true,
        keepBuffer: 1
      });
      layer.addTo(this.map);
      return { time: f.time, layer };
    });

    this.index = this.frames.length - 1;
    this._show(this.index);
    this.onStatus("ready");
    if (wasPlaying) this.play();
    return true;
  }

  async refresh() {
    if (!this.sourceKey) return;
    const followLatest = this.atLatest || this.playing;
    const ok = await this.load(this.sourceKey);
    if (ok && !followLatest) this.seek(Math.min(this.index, this.frames.length - 1));
  }

  play() {
    if (!this.frames.length || this.playing) return;
    this.playing = true;
    if (this.atLatest) { this.seek(0); this._schedule(); }
    else this._tick();
  }

  pause() {
    this.playing = false;
    clearTimeout(this.timer);
    this.timer = null;
  }

  toggle() { this.playing ? this.pause() : this.play(); return this.playing; }

  seek(i) {
    if (!this.frames.length) return;
    i = Math.max(0, Math.min(this.frames.length - 1, i | 0));
    this._show(i);
  }

  // Kid-friendly label for a frame time
  static ageLabel(ms) {
    const mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
    if (mins < 4) return "Right now!";
    if (mins < 60) return `${mins} minutes ago`;
    const h = Math.floor(mins / 60), m = mins % 60;
    const hours = h === 1 ? "1 hour" : `${h} hours`;
    return m < 5 ? `${hours} ago` : `${hours} ${m} min ago`;
  }

  /* ---------- internals ---------- */

  _tick() {
    if (!this.playing) return;
    const next = this.index + 1;
    if (next >= this.frames.length) {
      // pause on "now", then loop back to the oldest frame
      this.timer = setTimeout(() => { if (this.playing) { this._show(0); this._schedule(); } }, this.cfg.endPauseMs);
      return;
    }
    this._show(next);
    this._schedule();
  }

  _schedule() {
    const delay = this.index === this.frames.length - 1 ? 0 : this.cfg.frameMs;
    this.timer = setTimeout(() => this._tick(), delay);
  }

  _show(i) {
    const prev = this.frames[this.index];
    const cur = this.frames[i];
    if (prev && prev !== cur) prev.layer.setOpacity(0);
    if (cur) cur.layer.setOpacity(this.cfg.radarOpacity);
    this.index = i;
    if (cur) this.onFrame(i, this.frames.length, cur.time, RadarEngine.ageLabel(cur.time));
  }

  _clearLayers() {
    this.frames.forEach((f) => this.map.removeLayer(f.layer));
    this.frames = [];
  }

  _usaFrames() {
    const s = this.cfg.sources.usa;
    // IEM's /cache/ endpoint caches 5 min; the "-mXXm" layer names are relative, so bust on 5-min buckets.
    const bucket = Math.floor(Date.now() / 300000);
    const now = Date.now();
    return s.minutesBack.map((m) => {
      const name = m === 0 ? s.layer : `${s.layer}-m${String(m).padStart(2, "0")}m`;
      return {
        time: now - m * 60000,
        url: `${s.tileBase}${name}/{z}/{x}/{y}.png?_=${bucket}`
      };
    });
  }

  async _worldFrames() {
    const s = this.cfg.sources.world;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    let data;
    try {
      const res = await fetch(s.api, { signal: ctrl.signal, cache: "no-store" });
      if (!res.ok) throw new Error("RainViewer HTTP " + res.status);
      data = await res.json();
    } finally {
      clearTimeout(t);
    }
    const past = (data && data.radar && data.radar.past) || [];
    if (!past.length) throw new Error("RainViewer returned no frames");
    // frame.path is a hash since Mar 2026 - always use it as given, never build from timestamps
    return past.slice(-s.maxFrames).map((f) => ({
      time: f.time * 1000,
      url: `${data.host}${f.path}/${s.tileSize}/{z}/{x}/{y}/${s.color}/${s.options}.png`
    }));
  }
};
