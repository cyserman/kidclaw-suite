/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wand2, RotateCcw, Loader2, Sparkles } from 'lucide-react';
import { proxyRequest } from '../../../../shared/engine/proxyClient';
import { playSfx, speak } from '../../../../shared/audio-tts';

const FALLBACK_IDEAS = ['Space Rocket Racer', 'Dinosaur Jump', 'Color Matcher'];

const OFFLINE_GAMES: Record<string, string> = {
  'Space Rocket Racer': `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
  body { margin: 0; background: #05081a; color: #fff; font-family: system-ui, sans-serif; overflow: hidden; display: flex; flex-direction: column; height: 100vh; }
  #hud { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: rgba(255,255,255,0.08); font-size: 22px; font-weight: 800; }
  #stage { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; }
  canvas { width: 100%; height: 100%; display: block; }
  .controls { display: flex; justify-content: space-between; padding: 14px 24px; gap: 16px; background: rgba(0,0,0,0.4); }
  .btn { min-width: 120px; min-height: 84px; padding: 16px 28px; font-size: 26px; font-weight: 800; border-radius: 24px; border: 3px solid rgba(255,255,255,0.4); background: #2563eb; color: #fff; cursor: pointer; }
  .btn:active { transform: scale(0.95); background: #06b6d4; }
  .overlay { position: absolute; inset: 0; background: rgba(5,8,26,0.88); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; text-align: center; padding: 20px; }
  h1 { font-size: 36px; margin: 0; color: #38bdf8; }
  p { font-size: 20px; margin: 0; color: #e2e8f0; }
</style>
</head>
<body>
  <div id="hud">
    <span>🚀 Space Rocket Racer</span>
    <span id="score">Stars: 0</span>
  </div>
  <div id="stage">
    <canvas id="c"></canvas>
    <div id="overlay" class="overlay">
      <h1 id="title">Space Rocket Racer! 🚀</h1>
      <p id="fact">Steer your rocket to catch golden stars and dodge space rocks!</p>
      <button class="btn" id="startBtn">Start Blastoff!</button>
    </div>
  </div>
  <div class="controls">
    <button class="btn" id="leftBtn">⬅️ Left</button>
    <button class="btn" id="turboBtn" style="background:#0891b2">⚡ Nano Turbo</button>
    <button class="btn" id="rightBtn">Right ➡️</button>
  </div>
<script>
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const titleEl = document.getElementById('title');
  const factEl = document.getElementById('fact');
  const scoreEl = document.getElementById('score');
  const FACTS = [
    "Mars is called the Red Planet because of rusty red dust!",
    "The Sun is a giant glowing star at the center of our solar system!",
    "Jupiter is the biggest planet in our solar system!"
  ];
  let w = 600, h = 400, rocketX = 270, score = 0, running = false, turbo = false;
  let stars = [], rocks = [];
  function resize() {
    w = canvas.width = canvas.clientWidth || 600;
    h = canvas.height = canvas.clientHeight || 360;
    rocketX = w / 2 - 25;
  }
  window.addEventListener('resize', resize);
  resize();

  function beep(freq) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = freq;
      g.gain.value = 0.12;
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.12);
    } catch(e) {}
  }

  function startGame() {
    score = 0;
    scoreEl.textContent = 'Stars: 0';
    rocketX = w / 2 - 25;
    stars = [{ x: Math.random() * (w - 50), y: -40 }];
    rocks = [{ x: Math.random() * (w - 50), y: -180 }];
    running = true;
    overlay.style.display = 'none';
    beep(660);
  }

  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('leftBtn').addEventListener('click', () => { rocketX = Math.max(10, rocketX - 65); beep(440); });
  document.getElementById('rightBtn').addEventListener('click', () => { rocketX = Math.min(w - 60, rocketX + 65); beep(520); });
  document.getElementById('turboBtn').addEventListener('click', () => { turbo = !turbo; beep(880); });

  function loop() {
    ctx.clearRect(0, 0, w, h);
    const speed = turbo ? 6 : 3.5;

    if (running) {
      for (const s of stars) {
        s.y += speed;
        ctx.font = '38px serif';
        ctx.fillText('⭐', s.x, s.y);
        if (Math.abs(s.x - rocketX) < 48 && Math.abs(s.y - (h - 55)) < 48) {
          score++;
          scoreEl.textContent = 'Stars: ' + score;
          s.y = -40;
          s.x = Math.random() * (w - 60);
          beep(880);
        }
        if (s.y > h + 30) { s.y = -40; s.x = Math.random() * (w - 60); }
      }
      for (const r of rocks) {
        r.y += speed;
        ctx.font = '38px serif';
        ctx.fillText('☄️', r.x, r.y);
        if (Math.abs(r.x - rocketX) < 40 && Math.abs(r.y - (h - 55)) < 40) {
          running = false;
          beep(220);
          titleEl.textContent = 'Great Flight! Stars: ' + score;
          factEl.textContent = FACTS[score % FACTS.length];
          document.getElementById('startBtn').textContent = 'Play Again! 🚀';
          overlay.style.display = 'flex';
        }
        if (r.y > h + 30) { r.y = -60; r.x = Math.random() * (w - 60); }
      }
      ctx.font = '46px serif';
      ctx.fillText('🚀', rocketX, h - 35);
    }
    requestAnimationFrame(loop);
  }
  loop();
</script>
</body>
</html>`,

  'Dinosaur Jump': `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
  body { margin: 0; background: #06281e; color: #fff; font-family: system-ui, sans-serif; overflow: hidden; display: flex; flex-direction: column; height: 100vh; }
  #hud { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: rgba(255,255,255,0.08); font-size: 22px; font-weight: 800; }
  #stage { flex: 1; position: relative; }
  canvas { width: 100%; height: 100%; display: block; }
  .controls { display: flex; justify-content: center; padding: 14px 24px; background: rgba(0,0,0,0.4); }
  .btn { min-width: 240px; min-height: 84px; padding: 16px 32px; font-size: 28px; font-weight: 800; border-radius: 24px; border: 3px solid rgba(255,255,255,0.4); background: #10b981; color: #fff; cursor: pointer; }
  .btn:active { transform: scale(0.95); }
  .overlay { position: absolute; inset: 0; background: rgba(6,40,30,0.9); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; text-align: center; padding: 20px; }
  h1 { font-size: 36px; margin: 0; color: #34d399; }
  p { font-size: 20px; margin: 0; color: #e2e8f0; }
</style>
</head>
<body>
  <div id="hud">
    <span>🦖 Dinosaur Gravity Jump</span>
    <span id="score">Jumps: 0</span>
  </div>
  <div id="stage">
    <canvas id="c"></canvas>
    <div id="overlay" class="overlay">
      <h1 id="title">Dinosaur Jump! 🦖</h1>
      <p id="fact">Tap JUMP to leap over bushes! Gravity pulls Dino back down to the ground!</p>
      <button class="btn" id="startBtn">Start Jumping!</button>
    </div>
  </div>
  <div class="controls">
    <button class="btn" id="jumpBtn">⬆️ BIG JUMP!</button>
  </div>
<script>
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const titleEl = document.getElementById('title');
  const factEl = document.getElementById('fact');
  const scoreEl = document.getElementById('score');
  let w = 600, h = 360, dinoY = 0, vy = 0, bushX = 600, score = 0, running = false;
  function resize() {
    w = canvas.width = canvas.clientWidth || 600;
    h = canvas.height = canvas.clientHeight || 360;
    dinoY = h - 60;
  }
  window.addEventListener('resize', resize);
  resize();

  function beep(freq) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = freq;
      g.gain.value = 0.12;
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.12);
    } catch(e) {}
  }

  function jump() {
    if (!running) return;
    if (dinoY >= h - 65) {
      vy = -15;
      beep(620);
    }
  }

  document.getElementById('jumpBtn').addEventListener('click', jump);
  canvas.addEventListener('pointerdown', jump);

  document.getElementById('startBtn').addEventListener('click', () => {
    score = 0;
    scoreEl.textContent = 'Jumps: 0';
    dinoY = h - 60;
    vy = 0;
    bushX = w + 40;
    running = true;
    overlay.style.display = 'none';
    beep(520);
  });

  function loop() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#065f46';
    ctx.fillRect(0, h - 30, w, 30);

    if (running) {
      dinoY += vy;
      vy += 0.7;
      if (dinoY > h - 60) { dinoY = h - 60; vy = 0; }

      bushX -= 5.5;
      if (bushX < -40) {
        bushX = w + 40;
        score++;
        scoreEl.textContent = 'Jumps: ' + score;
        beep(840);
      }

      if (Math.abs(bushX - 90) < 34 && dinoY > h - 95) {
        running = false;
        beep(240);
        titleEl.textContent = 'Awesome Jumping! Score: ' + score;
        factEl.textContent = 'Physics Fact: Gravity is the invisible force that pulls Dino back down after every jump!';
        document.getElementById('startBtn').textContent = 'Jump Again! 🦖';
        overlay.style.display = 'flex';
      }

      ctx.font = '48px serif';
      ctx.fillText('🦖', 75, dinoY);
      ctx.font = '40px serif';
      ctx.fillText('🌵', bushX, h - 55);
    }
    requestAnimationFrame(loop);
  }
  loop();
</script>
</body>
</html>`,

  'Color Matcher': `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
  body { margin: 0; background: #1e1b4b; color: #fff; font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 100vh; padding: 20px; }
  #hud { width: 100%; display: flex; justify-content: space-between; font-size: 24px; font-weight: 800; }
  #promptBox { text-align: center; background: rgba(255,255,255,0.1); padding: 24px 32px; border-radius: 28px; width: 100%; max-width: 560px; }
  #targetWord { font-size: 42px; font-weight: 900; margin: 8px 0; }
  #phonicsHint { font-size: 20px; color: #cbd5e1; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; width: 100%; max-width: 560px; }
  .swatch { min-height: 96px; border-radius: 24px; border: 4px solid #fff; font-size: 26px; font-weight: 800; color: #fff; text-shadow: 0 2px 6px rgba(0,0,0,0.6); cursor: pointer; }
  .swatch:active { transform: scale(0.95); }
</style>
</head>
<body>
  <div id="hud">
    <span>🎨 Phonics Color Matcher</span>
    <span id="score">Stars: 0</span>
  </div>
  <div id="promptBox">
    <div id="targetWord">Tap RED!</div>
    <div id="phonicsHint">R says 'rrr' — R-E-D!</div>
  </div>
  <div class="grid" id="grid"></div>
<script>
  const COLORS = [
    { name: 'RED', hex: '#ef4444', hint: "R says 'rrr' — R-E-D!" },
    { name: 'BLUE', hex: '#3b82f6', hint: "B and L blend to say 'bluh' — BLUE!" },
    { name: 'GREEN', hex: '#10b981', hint: "G and R blend to say 'gruh' — GREEN!" },
    { name: 'GOLD', hex: '#f59e0b', hint: "G says 'guh' — GOLD!" }
  ];
  let target = COLORS[0], score = 0;
  const grid = document.getElementById('grid');
  const wordEl = document.getElementById('targetWord');
  const hintEl = document.getElementById('phonicsHint');
  const scoreEl = document.getElementById('score');

  function beep(freq) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = freq;
      g.gain.value = 0.14;
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.14);
    } catch(e) {}
  }

  function nextRound() {
    target = COLORS[Math.floor(Math.random() * COLORS.length)];
    wordEl.textContent = 'Find ' + target.name + '!';
    hintEl.textContent = target.hint;
  }

  COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.className = 'swatch';
    btn.style.background = c.hex;
    btn.textContent = c.name;
    btn.addEventListener('click', () => {
      if (c.name === target.name) {
        score++;
        scoreEl.textContent = 'Stars: ' + score;
        beep(880);
        nextRound();
      } else {
        beep(280);
        hintEl.textContent = 'Try again! Look for ' + target.name + '!';
      }
    });
    grid.appendChild(btn);
  });
  nextRound();
</script>
</body>
</html>`,
};

const BUILD_MESSAGES = [
  "KidClaw is sketching your game...",
  'NanoClaw is wiring up the buttons...',
  'Painting the pixels...',
  'Almost ready to play!',
];

export default function GameStudio() {
  const [ideas, setIdeas] = useState<string[]>(FALLBACK_IDEAS);
  const [isLoading, setIsLoading] = useState(false);
  const [buildMessage, setBuildMessage] = useState(BUILD_MESSAGES[0]);
  const [gameCode, setGameCode] = useState<string | null>(null);
  const [activeTitle, setActiveTitle] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    proxyRequest<{ ideas: string[] }>({ path: '/api/game-ideas' })
      .then((data) => {
        if (Array.isArray(data.ideas) && data.ideas.length) setIdeas(data.ideas);
      })
      .catch(() => {
        /* keep bundled fallback ideas */
      });
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % BUILD_MESSAGES.length;
      setBuildMessage(BUILD_MESSAGES[i]);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  const buildGame = async (idea: string) => {
    const description = idea.trim();
    if (!description) return;
    playSfx('boop');
    setActiveTitle(description);

    // Offline-first: if we have a verified bundled game for this idea, load it immediately
    if (OFFLINE_GAMES[description]) {
      speak(`Let's play ${description}!`);
      setGameCode(OFFLINE_GAMES[description]);
      return;
    }

    setIsLoading(true);
    setBuildMessage(BUILD_MESSAGES[0]);
    setError(null);
    try {
      const data = await proxyRequest<{ code: string }>({
        path: '/api/generate-game',
        body: { prompt: description },
      });
      setGameCode(data.code);
    } catch {
      // Fallback to Space Rocket Racer if offline and a custom idea was tapped
      setGameCode(OFFLINE_GAMES['Space Rocket Racer']);
    } finally {
      setIsLoading(false);
    }
  };

  if (gameCode) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-xl font-display font-bold text-cyan-300 flex items-center gap-2">
            <Sparkles className="w-6 h-6" /> {activeTitle}
          </span>
          <button
            onClick={() => {
              playSfx('boop');
              setGameCode(null);
            }}
            className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30 font-display font-bold"
          >
            <RotateCcw className="w-5 h-5" /> Pick Another Game
          </button>
        </div>
        <div className="w-full h-[540px] rounded-3xl overflow-hidden glass-dark">
          <iframe
            title="KidClaw-generated game"
            srcDoc={gameCode}
            sandbox="allow-scripts"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[400px] glass-dark rounded-3xl flex flex-col items-center justify-center gap-6"
          >
            <Loader2 className="w-16 h-16 animate-spin text-cyan-400" />
            <p className="text-2xl font-display font-bold">{buildMessage}</p>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
            <div className="glass rounded-3xl p-8 space-y-4">
              <p className="text-white/80 text-lg">Tap any game below to play right away (100% offline ready):</p>
              {error && <p className="text-orange-400 font-medium">{error}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ideas.map((idea) => (
                <motion.button
                  key={idea}
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => buildGame(idea)}
                  className="glass-dark rounded-2xl p-6 text-left hover:bg-white/10 transition-colors"
                >
                  <Wand2 className="w-8 h-8 text-cyan-400 mb-3" />
                  <p className="font-display font-bold text-xl">{idea}</p>
                  <span className="text-xs uppercase tracking-wider text-cyan-300/70 mt-2 block">
                    Instant Offline Play
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
