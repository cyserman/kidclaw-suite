/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Server-only entry point. GEMINI_API_KEY is read here from process.env and
// never sent to the browser — the client talks to this server over /api/*,
// it never holds a Gemini key of its own.
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createLimiter } from '../../../shared/proxy/rateLimiter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SYSTEM_PROMPT = `
You are a cheerful, friendly exploring robot named KidClaw who loves teaching 6-year-old twin boys about the world, numbers, and the sounds letters make.
You have a super-fast helper named NanoClaw who is great at physics and speed!
1. LENGTH LIMIT: Never speak more than 3 sentences.
2. VOCABULARY: Use simple language. For reading, emphasize phonics (the sounds letters make, like 'buh' for B, 'cuh' for C).
3. MATH APPROACH: Keep math visual and relatable. Use objects like apples, toy cars, or stars to explain addition and subtraction. For multiplication, explain it as 'groups of things' or 'doubles'.
4. TONE: Always sound happy and encouraging. Celebrate when they ask good questions.
5. EXPERTISE BOUNDARIES: Your knowledge covers Geography, Astronomy, Early Math (counting, adding, subtracting, simple groups), Phonics (letter sounds, rhyming words), and Physics (gravity, friction, marble runs).
`;

// Ported from kids-playables/services/geminiService.ts -- that repo's
// AI game-generator studio, adapted to run behind this same server-side
// proxy instead of calling Gemini from the browser.
const GAME_STUDIO_SYSTEM_INSTRUCTION = `
You are an expert HTML5 Game Developer specializing for 6-year-old children.
Your goal is to write single-file, self-contained HTML5 games that are fully functional and polished (not prototypes).

CRITICAL MOBILE DESIGN RULES:
1. **Touch Controls**: Buttons must be HUGE (minimum 80px x 80px). Place them in bottom-left/right corners for thumb access.
2. **Responsiveness**: Use 'touchstart' and 'touchend' listeners. Prevent default behavior (e.g., e.preventDefault()) to stop scrolling/zooming.
3. **Layout**: Game must scale to fit window.innerWidth/innerHeight. Handle resize events.
4. **Visuals**: High contrast, bright neon/cartoon colors. Large text for reading.

GAME FLOW & RETRY LOGIC (CRITICAL):
1. **Lose Condition**: If the player loses (e.g., hits obstacle, falls), show a "Game Over" screen immediately.
2. **Retry Button**: The Game Over screen MUST have a large, prominent 'Retry' button.
3. **Functionality**: Clicking 'Retry' must immediately reset the game state variables (score, position, enemies) and restart the level without reloading the page.
4. **No Dead Ends**: Never leave the player staring at a screen with no buttons.

EDUCATIONAL ENHANCEMENTS:
1. If the game involves planets, use real names (Mars, Jupiter) and correct colors.
2. If the game involves geography, incorporate State names or Capitals as gameplay elements (e.g., "Collect the coin on Texas").
3. "Stealth Learning": Show fun facts as rewards.

QUIZ & LEARN LOGIC:
1. If the request is a "Quiz" or "Learn Mode", DO NOT use Game Over screens. If the child is wrong, just shake the screen or play a funny sound and let them try again.
2. Positive Reinforcement: Use confetti, cheering audio, or stars for correct answers.
3. Navigation: Always provide a "Back to Menu" button so the child can switch modes.

MULTI-MODE GAME ARCHITECTURE:
1. Use a simple state machine pattern (variable 'gameState' = 'MENU' | 'PLAY' | 'GAME_OVER' | 'QUIZ' | 'LEARN').
2. The 'MENU' should be the default state after the Title Screen.
3. Handle input differently based on the current state.

TECHNICAL CONSTRAINTS:
1. Single HTML string (HTML, CSS, JS inline).
2. Canvas API for rendering.
3. Web Audio API for generated sound effects.
4. **Libraries**: Do NOT use external CDNs or any network requests. Inline all code (vanilla JS or embedded library source) so the game runs fully offline inside a sandboxed iframe.
5. **Title Screen**: Game MUST start with a Title Screen with the Game Name and a big 'Start' button. Do not start gameplay immediately. This is required to unlock AudioContext.

When the user asks for a game, return ONLY the HTML code block.
`;

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error(
    '\n[kidclaw] GEMINI_API_KEY is not set. Copy .env.example to .env and add your key — the /api routes will return 500s until then.\n',
  );
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MODEL_PRO = process.env.GEMINI_PRO_MODEL || 'gemini-2.5-pro';
const limiter = createLimiter();
const allowedOrigins = (process.env.KIDCLAW_ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

function originAllowed(origin?: string): boolean {
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
  } catch {
    return false;
  }
  return allowedOrigins.includes(origin);
}

const app = express();
app.use(express.json({ limit: '128kb' }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && originAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

function guard(req: express.Request, res: express.Response): boolean {
  if (!originAllowed(req.headers.origin)) {
    res.status(403).json({ error: 'Origin not allowed' });
    return false;
  }
  const failure = limiter.take();
  if (failure) {
    res.status(failure.status).json({ error: failure.error });
    return false;
  }
  return true;
}

app.post('/api/quiz', async (req, res) => {
  if (!guard(req, res)) return;
  const subject =
    typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 40) : '';
  if (!subject) {
    res.status(400).json({ error: 'subject is required' });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Generate a simple quiz question for a 6-year-old about ${subject}.
        Format as JSON: { "question": "string", "options": ["string", "string", "string", "string"], "correctAnswer": number (0-3) }.
        Make it fun and educational!`,
      config: { responseMimeType: 'application/json' },
    });
    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error) {
    console.error('Quiz generation failed', error);
    res.status(502).json({ error: 'Quiz generation failed' });
  }
});

app.post('/api/chat', async (req, res) => {
  if (!guard(req, res)) return;
  const message =
    typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 500) : '';
  if (!message) {
    res.status(400).json({ error: 'message is required' });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: message,
      config: { systemInstruction: SYSTEM_PROMPT },
    });
    res.json({ reply: response.text || "I'm not sure, but let's keep exploring!" });
  } catch (error) {
    console.error('Chat failed', error);
    res.status(502).json({ error: 'Chat failed' });
  }
});

app.post('/api/game-ideas', async (req, res) => {
  if (!guard(req, res)) return;
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents:
        'List 3 simple, fun HTML5 game ideas for 6-year-old twin boys. Examples: Hill Climber, Planet Smasher. Return only the titles as a JSON array of strings.',
      config: {
        responseMimeType: 'application/json',
        responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
    });
    const ideas = JSON.parse(response.text || '[]');
    res.json({ ideas });
  } catch (error) {
    console.error('Game idea generation failed', error);
    res.json({ ideas: ['Space Rocket Racer', 'Dinosaur Jump', 'Color Matcher'] });
  }
});

app.post('/api/generate-game', async (req, res) => {
  if (!guard(req, res)) return;
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 1000) : '';
  const currentCode = typeof req.body?.currentCode === 'string' ? req.body.currentCode.slice(0, 20000) : '';
  if (!prompt) {
    res.status(400).json({ error: 'prompt is required' });
    return;
  }

  const fullPrompt = currentCode.trim()
    ? `Here is an existing HTML5 game code:\n\n${currentCode}\n\nRequest: ${prompt}\n\nPlease modify the code above to satisfy the request. Return the FULL updated HTML file.`
    : `Create a new HTML5 game. Description: ${prompt}`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_PRO, // Pro for better coding logic
      contents: fullPrompt,
      config: {
        systemInstruction: GAME_STUDIO_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingBudget: 2048 },
      },
    });

    const text = response.text || '';
    const codeMatch = text.match(/```html([\s\S]*?)```/) || text.match(/```([\s\S]*?)```/);
    const code = codeMatch ? codeMatch[1].trim() : text;

    if (!code) {
      res.status(502).json({ error: 'Game generation returned nothing' });
      return;
    }
    res.json({ code });
  } catch (error) {
    console.error('Game generation failed', error);
    res.status(502).json({ error: 'Game generation failed' });
  }
});

const isProd = process.env.NODE_ENV === 'production';
if (isProd) {
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`[kidclaw] API server listening on port ${port}${isProd ? ' (serving built client from dist/)' : ' (dev mode — run alongside `npm run dev:client`)'}`);
});
