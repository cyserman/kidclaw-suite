import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(express.json({ limit: '32kb' }));

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.error('[kidclaw-proxy] GEMINI_API_KEY is not set');

const ai = new GoogleGenAI({ apiKey: apiKey || '' });
const dailyCap = Number(process.env.KIDCLAW_PROXY_DAILY_CAP || 100);
let requestCount = 0;
let lastRequestAt = 0;
let countDay = new Date().toISOString().slice(0, 10);

app.use((_req, _res, next) => {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== countDay) {
    countDay = today;
    requestCount = 0;
  }
  next();
});

function acceptRequest(res: express.Response): boolean {
  if (requestCount >= dailyCap) {
    res.status(429).json({ error: 'Daily KidClaw AI cap reached' });
    return false;
  }
  const minimumInterval = Number(process.env.KIDCLAW_PROXY_REQUEST_MIN_INTERVAL_MS || 1000);
  const now = Date.now();
  if (now - lastRequestAt < minimumInterval) {
    res.status(429).json({ error: 'Please wait before asking again' });
    return false;
  }
  lastRequestAt = now;
  requestCount += 1;
  return true;
}

app.post('/api/chat', async (req, res) => {
  if (!acceptRequest(res)) return;
  const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, 500) : '';
  if (!message) return res.status(400).json({ error: 'message is required' });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: message,
  });
  res.json({ reply: response.text || "I'm not sure, but let's keep exploring!" });
});

app.post('/api/quiz', async (req, res) => {
  if (!acceptRequest(res)) return;
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.slice(0, 40) : '';
  if (!subject) return res.status(400).json({ error: 'subject is required' });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a simple quiz question for a 6-year-old about ${subject}.`,
  });
  res.json({ text: response.text || '' });
});

app.post('/api/game-ideas', async (_req, res) => {
  if (!acceptRequest(res)) return;
  res.json({ ideas: ['Space Rocket Racer', 'Dinosaur Jump', 'Color Matcher'] });
});

app.post('/api/generate-game', async (_req, res) => {
  if (!acceptRequest(res)) return;
  res.status(503).json({ error: 'Game generation proxy is not deployed yet' });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`[kidclaw-proxy] listening on ${port}`));
