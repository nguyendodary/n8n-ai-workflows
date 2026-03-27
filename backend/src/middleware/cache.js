/**
 * Cache Middleware
 * In-memory caching with node-cache
 */

const NodeCache = require('node-cache');
const { logger } = require('../utils/logger');

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL_SECONDS) || 300,
  maxKeys: parseInt(process.env.CACHE_MAX_ITEMS) || 500,
  checkperiod: 60,
  useClones: false
});

// Cache event listeners
cache.on('expired', (key) => {
  logger.debug('Cache key expired', { key });
});

cache.on('del', (key) => {
  logger.debug('Cache key deleted', { key });
});

/**
 * Express middleware for response caching
 * @param {number} ttl - Time to live in seconds
 */
function cacheMiddleware(ttl = 300) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = `cache_${req.originalUrl}`;
    const cached = cache.get(key);

    if (cached) {
      logger.debug('Cache hit', { key });
      return res.json(cached);
    }

    // Override res.json to cache the response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, body, ttl);
      logger.debug('Cache set', { key, ttl });
      return originalJson(body);
    };

    next();
  };
}

function getCache() {
  return cache;
}

module.exports = { cacheMiddleware, getCache };
