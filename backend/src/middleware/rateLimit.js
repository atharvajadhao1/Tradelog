const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const authLimiter = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  max: env.isTest ? 1000 : env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

const apiLimiter = rateLimit({
  windowMs: env.apiRateLimitWindowMs,
  max: env.isTest ? 5000 : env.apiRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
  },
});

module.exports = { authLimiter, apiLimiter };
