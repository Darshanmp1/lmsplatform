import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import requestLogger from './middleware/requestLogger';

import authRoutes from './modules/auth/routes';
import subjectRoutes from './modules/subjects/routes';
import videoRoutes from './modules/videos/routes';
import progressRoutes from './modules/progress/routes';
import healthRoutes from './modules/health/routes';
import adminRoutes from './modules/admin/routes';

const app = express();

// Middleware
app.use(cors({
  origin: env.CORS_ORIGIN.split(',').map(o => o.trim()),
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/admin', adminRoutes);

// Error handler
app.use(errorHandler);

export default app;
