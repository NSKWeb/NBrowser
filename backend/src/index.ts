import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { userRouter } from './routes/user.js';
import { profileRouter } from './routes/profiles.js';
import { automationRouter } from './routes/automations.js';
import { testRunRouter } from './routes/testRuns.js';
import { puppeteerRouter } from './routes/puppeteer.js';
import { analyticsRouter } from './routes/analytics.js';
import { logger } from './services/logger.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [
    process.env.CORS_ORIGIN || 'http://localhost:3000',
    'http://localhost:5173', // Vite dev server
    'http://localhost:3001', // Alternative web port
  ],
  credentials: true,
}));

// Request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined', {
  stream: { write: (message: string) => logger.info(message.trim()) },
}));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/profiles', profileRouter);
app.use('/api/automations', automationRouter);
app.use('/api/test-runs', testRunRouter);
app.use('/api/puppeteer', puppeteerRouter);
app.use('/api/analytics', analyticsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', message: `Route ${req.method} ${req.path} not found` });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 Nika Backend running on http://localhost:${PORT}`);
  logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
