import { ApiError } from '../utils/ApiError.js';

/**
 * Creates a lightweight sliding-window rate limiter middleware for sensitive endpoints.
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 50,
  message = 'Too many requests. Please try again later.',
} = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (hits.get(key) || []).filter((ts) => ts > windowStart);

    if (timestamps.length >= max) {
      const retryAfterSec = Math.ceil((timestamps[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(retryAfterSec, 1)));
      return next(new ApiError(429, message));
    }

    timestamps.push(now);
    hits.set(key, timestamps);

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(max - timestamps.length, 0)));

    if (hits.size > 5000) {
      for (const [ip, list] of hits.entries()) {
        if (list.every((ts) => ts <= windowStart)) hits.delete(ip);
      }
    }

    return next();
  };
};

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});
