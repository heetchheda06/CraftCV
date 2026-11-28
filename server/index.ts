import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectToDatabase, isDatabaseReady } from './db.js';
import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resumes.js';
import aiRoutes from './routes/ai.js';

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  const aiKey = process.env.AI_API_KEY?.trim();
  const aiConfigured = Boolean(aiKey && aiKey !== 'your-ai-api-key-here');
  res.json({
    ok: true,
    databaseConnected: isDatabaseReady(),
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
