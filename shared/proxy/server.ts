import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createLimiter } from './rateLimiter';

const app = express();
app.use(express.json({ limit: '32kb' }));

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.error('[kidclaw-proxy] GEMINI_API_KEY is not set');

const ai = new GoogleGenAI({ apiKey: apiKey || '' });
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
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

app.post('/api/chat', async (req, res) => {
  if (!guard(req, res)) return;
  const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, 500) : '';
  if (!message) {
    res.status(400).json({ error: 'message is required' });
    return;
  }
  try {
    const response = await ai.models.generateContent({ model: MODEL, contents: message });
    res.json({ reply: response.text || "I'm not sure, but let's keep exploring!" });
  } catch (error) {
    console.error('[kidclaw-proxy] chat failed', (error as Error)?.message);
    res.status(502).json({ error: 'Chat failed' });
  }
});

app.post('/api/quiz', async (req, res) => {
  if (!guard(req, res)) return;
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.slice(0, 40) : '';
  if (!subject) {
    res.status(400).json({ error: 'subject is required' });
    return;
  }
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Generate a simple quiz question for a 6-year-old about ${subject}.`,
    });
    res.json({ text: response.text || '' });
  } catch (error) {
    console.error('[kidclaw-proxy] quiz failed', (error as Error)?.message);
    res.status(502).json({ error: 'Quiz failed' });
  }
});

app.post('/api/game-ideas', async (req, res) => {
  if (!guard(req, res)) return;
  res.json({ ideas: ['Space Rocket Racer', 'Dinosaur Jump', 'Color Matcher'] });
});

app.post('/api/generate-game', async (req, res) => {
  if (!guard(req, res)) return;
  res.status(503).json({ error: 'Game generation proxy is not deployed yet' });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`[kidclaw-proxy] listening on ${port}`));
