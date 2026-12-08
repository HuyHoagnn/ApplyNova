import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { pool } from './config/db';
import routes from './routes';

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = env.frontendUrl
  .split(',')
  .map((u) => u.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.startsWith('http://localhost:')
      ) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'cv-marketplace-api', database: 'ok' });
  } catch (err) {
    console.error('Health check database error:', err);
    res.status(503).json({ status: 'error', service: 'cv-marketplace-api', database: 'unavailable' });
  }
});

app.use('/api', routes);

app.listen(env.port, () => {
  console.log(`Backend API running at http://localhost:${env.port}`);
});
