/**
 * Health Check Routes
 */

const express = require('express');
const router = express.Router();
const { logger } = require('../utils/logger');

router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: require('../../package.json').version
  });
});

router.get('/healthz', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: require('../../package.json').version
  });
});

router.get('/ready', async (req, res) => {
  try {
    const checks = {
      server: true,
      gemini: !!process.env.GEMINI_API_KEY
    };

    const allHealthy = Object.values(checks).every(Boolean);

    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'ready' : 'degraded',
      checks
    });
  } catch (error) {
    logger.error('Health check failed', { error: error.message });
    res.status(503).json({ status: 'unhealthy' });
  }
});

module.exports = router;
