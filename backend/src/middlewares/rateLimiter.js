// Simple in-memory rate limiter (no external dependencies)
const rateLimit = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,  // 15 minutes
    max = 100,                   // max requests per window
    message = 'Trop de requêtes, veuillez réessayer plus tard.',
  } = options;

  const hits = new Map();

  // Cleanup old entries every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now - entry.start > windowMs) hits.delete(key);
    }
  }, 5 * 60 * 1000).unref();

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now - entry.start > windowMs) {
      entry = { count: 0, start: now };
      hits.set(key, entry);
    }

    entry.count++;

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - entry.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil((entry.start + windowMs) / 1000));

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        error: { status: 429, message },
      });
    }

    next();
  };
};

// Pre-configured limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.',
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Trop de requêtes API. Réessayez plus tard.',
});

module.exports = { rateLimit, authLimiter, apiLimiter };
