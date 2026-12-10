/* audio-fx.js - every sound is synthesized with Web Audio. No audio files, works offline, tiny APK.
 * Reusable anywhere: KR.audio.play("thunder" | "rain" | "wind" | "ping" | "pop" | "whoosh")
 */
window.KR = window.KR || {};

KR.audio = (() => {
  let ctx = null;
  let master = null;
  let noise = null;
  let muted = false;
  const active = new Set();

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    // 2 seconds of white noise, reused by every noisy sound
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  // Browsers only allow audio after a tap. Call this from the first pointerdown.
  function unlock() {
    const c = ensure();
    if (c && c.state === "suspended") c.resume();
  }

  function track(node, stopAt) {
    active.add(node);
    node.onended = () => active.delete(node);
    node.stop(stopAt);
    return node;
  }

  function noiseSource(loop = true) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = loop;
    return src;
  }

  function env(gainNode, t, attack, peak, decay) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(peak, t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  const sounds = {
    thunder() {
      const t = ctx.currentTime;
      // crack
      const crack = noiseSource();
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1200;
      const cg = ctx.createGain(); env(cg, t, 0.005, 0.9, 0.25);
      crack.connect(hp).connect(cg).connect(master);
      crack.start(t); track(crack, t + 0.4);
      // rumble
      const rum = noiseSource();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(600, t);
      lp.frequency.exponentialRampToValueAtTime(90, t + 3);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.0001, t);
      rg.gain.exponentialRampToValueAtTime(1.0, t + 0.12);
      // a few rolling bumps
      for (let i = 1; i <= 4; i++) {
        const bt = t + 0.3 + i * 0.45 + Math.random() * 0.2;
        rg.gain.exponentialRampToValueAtTime(0.35 + Math.random() * 0.4, bt);
      }
      rg.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      rum.connect(lp).connect(rg).connect(master);
      rum.start(t); track(rum, t + 3.5);
      // sub boom
      const sub = ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(60, t); sub.frequency.exponentialRampToValueAtTime(32, t + 1.5);
      const sg = ctx.createGain(); env(sg, t, 0.05, 0.6, 1.6);
      sub.connect(sg).connect(master);
      sub.start(t); track(sub, t + 1.8);
    },

    rain() {
      const t = ctx.currentTime, dur = 3.2;
      const hiss = noiseSource();
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2800; bp.Q.value = 0.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.5);
      g.gain.setValueAtTime(0.35, t + dur - 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      hiss.connect(bp).connect(g).connect(master);
      hiss.start(t); track(hiss, t + dur);
      // drips
      for (let i = 0; i < 28; i++) {
        const at = t + 0.2 + Math.random() * (dur - 0.6);
        const o = ctx.createOscillator(); o.type = "sine";
        const f = 1800 + Math.random() * 2400;
        o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.05);
        const og = ctx.createGain(); env(og, at, 0.002, 0.12, 0.06);
        o.connect(og).connect(master);
        o.start(at); track(o, at + 0.1);
      }
    },

    wind() {
      const t = ctx.currentTime, dur = 3.5;
      const src = noiseSource();
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.5;
      bp.frequency.setValueAtTime(300, t);
      bp.frequency.linearRampToValueAtTime(950, t + 1.2);
      bp.frequency.linearRampToValueAtTime(450, t + 2.2);
      bp.frequency.linearRampToValueAtTime(800, t + 2.9);
      bp.frequency.linearRampToValueAtTime(250, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9, t + 1.0);
      g.gain.exponentialRampToValueAtTime(0.4, t + 2.2);
      g.gain.exponentialRampToValueAtTime(0.8, t + 2.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp).connect(g).connect(master);
      src.start(t); track(src, t + dur);
    },

    ping() {
      const t = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.8);
      const g = ctx.createGain(); env(g, t, 0.01, 0.5, 0.9);
      const delay = ctx.createDelay(1.0); delay.delayTime.value = 0.28;
      const fb = ctx.createGain(); fb.gain.value = 0.35;
      o.connect(g); g.connect(master); g.connect(delay); delay.connect(fb).connect(delay); delay.connect(master);
      o.start(t); track(o, t + 1.0);
    },

    pop() {
      const t = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = "triangle";
      o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.07);
      const g = ctx.createGain(); env(g, t, 0.004, 0.5, 0.12);
      o.connect(g).connect(master);
      o.start(t); track(o, t + 0.2);
    },

    whoosh() {
      const t = ctx.currentTime;
      const src = noiseSource();
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(2500, t + 0.35);
      const g = ctx.createGain(); env(g, t, 0.05, 0.4, 0.35);
      src.connect(bp).connect(g).connect(master);
      src.start(t); track(src, t + 0.5);
    }
  };

  function stopAll() {
    active.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } });
    active.clear();
  }

  function play(name, { exclusive = false } = {}) {
    if (muted || !sounds[name]) return;
    if (!ensure()) return;
    if (ctx.state === "suspended") ctx.resume();
    if (exclusive) stopAll();
    try { sounds[name](); } catch (e) { console.warn("sound failed", name, e); }
  }

  return {
    play,
    stopAll,
    unlock,
    get muted() { return muted; },
    setMuted(v) { muted = !!v; if (muted) stopAll(); }
  };
})();
