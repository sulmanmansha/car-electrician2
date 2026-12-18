// Must be the first import: ESM evaluates all static imports before the module
// body, so the notification service needs .env values already loaded.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import authRouter from './routes/auth.js';
import appointmentsRouter from './routes/appointments.js';
import complaintsRouter from './routes/complaints.js';
import notificationsRouter from './routes/notifications.js';
import { ensureDatabase } from './config/db.js';

const app = express();
const adminEmail = process.env.ADMIN_EMAIL?.trim();
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminEmail || !adminPassword) {
  throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in the backend .env file.');
}

/* ----------------------------- Global middleware ---------------------------- */

// CORS - allow the frontend (and any configured origins) to call the API
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  ...(process.env.VERCEL === '1'
    ? ['https://car-electrician2-frontend.vercel.app']
    : ['http://localhost:5173']),
]);

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      const error = new Error('Not allowed by CORS');
      error.status = 403;
      return callback(error);
    },
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Basic rate limiter to protect the public form endpoints from spam
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
});
app.use('/api', limiter);

/* --------------------------------- Routes --------------------------------- */

app.use('/api/auth', authRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'VoltEdge Auto API is running.' });
});

// Resource routes
app.use('/api/appointments', ensureDatabase, appointmentsRouter);
app.use('/api/complaints', ensureDatabase, complaintsRouter);
app.use('/api/notifications', notificationsRouter);

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

// Global error handler (must be last)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

/* ----------------------------- Database & server ---------------------------- */

const PORT = process.env.PORT || 5000;

if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`✓ API server running on http://localhost:${PORT}`);
  });
}

export default app;