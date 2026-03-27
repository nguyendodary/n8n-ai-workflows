/**
 * AI Automation Backend - Main Server
 * Express API with logging, rate limiting, caching
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const { logger } = require('./utils/logger');
const { cacheMiddleware, getCache } = require('./middleware/cache');
const aiRoutes = require('./routes/ai');
const workflowRoutes = require('./routes/workflows');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Security & Parsing ---
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));

// --- Rate Limiting ---
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', { ip: req.ip, path: req.path });
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: Math.ceil((parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000) / 1000)
    });
  }
});
app.use('/api/', limiter);

// --- Request Logging ---
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  next();
});

// --- API Key Auth ---
app.use('/api', (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const validKey = process.env.BACKEND_API_KEY;

  if (!validKey) return next();

  if (!apiKey || apiKey !== validKey) {
    logger.warn('Unauthorized API access attempt', { ip: req.ip, path: req.path });
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }
  next();
});

// --- Routes ---
app.use('/health', healthRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/workflows', workflowRoutes);

// --- Dashboard Endpoint ---
app.get('/api/dashboard', cacheMiddleware(60), async (req, res) => {
  try {
    const cache = getCache();
    const stats = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cacheStats: cache.getStats(),
      timestamp: new Date().toISOString()
    };
    res.json(stats);
  } catch (error) {
    logger.error('Dashboard error', { error: error.message });
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

// --- Error Handler ---
app.use((err, req, res, _next) => {
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    path: req.path
  });
  res.status(500).json({
    error: 'Internal server error',
    requestId: req.headers['x-request-id'] || 'unknown'
  });
});

// --- Start Server ---
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`AI Automation Backend running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
