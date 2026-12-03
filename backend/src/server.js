import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { connectDatabase, getDbStatus } from './config/db.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
import assistantRoutes from './routes/assistantRoutes.js';
import farmerOpsRoutes from './routes/farmerOpsRoutes.js';
import { ensureSeedData } from './seeds/seedDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: [env.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 350,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Please slow down and try again shortly.' },
  });
  app.use('/api', limiter);

  // Serve uploaded crop disease images and Soil Health Cards safely
  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'KrishiMitra API',
      db: getDbStatus(),
      integrations: {
        agmarknetLiveConfigured: Boolean(env.dataGovApiKey),
        enamLiveConfigured: Boolean(env.enamApiKey),
        imdLiveConfigured: Boolean(env.imdApiKey),
        bhuvanLiveConfigured: Boolean(env.bhuvanApiToken),
        llmLiveConfigured: Boolean(env.geminiApiKey || env.openaiApiKey),
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api', intelligenceRoutes);
  app.use('/api', marketRoutes);
  app.use('/api/assistant', assistantRoutes);
  app.use('/api', farmerOpsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  await connectDatabase();
  await ensureSeedData();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[KrishiMitra Backend] Running at http://localhost:${env.port}`);
  });
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer().catch((err) => {
    console.error('[KrishiMitra Backend] Startup failed:', err);
    process.exit(1);
  });
}
