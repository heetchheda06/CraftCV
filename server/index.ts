import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectToDatabase, getLastDatabaseError, isDatabaseReady } from './db.js';
import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resumes.js';
import aiRoutes from './routes/ai.js';

const app = express();
const port = Number(process.env.PORT) || 5000;

const allowedOrigins = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.get('/', (_req, res) => {
  res.json({ service: 'FolioCV API', status: 'running', health: '/api/health' });
});

app.get('/api/health', async (_req, res) => {
  if (!isDatabaseReady()) {
    await connectToDatabase();
  }
  const aiKey = process.env.AI_API_KEY?.trim();
  const aiConfigured = Boolean(aiKey && aiKey !== 'your-ai-api-key-here');
  res.json({
    ok: true,
    databaseConnected: isDatabaseReady(),
    databaseError: isDatabaseReady() ? null : getLastDatabaseError(),
    aiConfigured,
    aiProvider: process.env.AI_PROVIDER?.trim() || (aiKey?.startsWith('sk-') ? 'openai' : 'gemini'),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/ai', aiRoutes);

async function start() {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`[FolioCV Server] Listening on http://localhost:${port}`);
  });
}

start();
