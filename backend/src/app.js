const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { env } = require('./config/env');
const routes = require('./routes');
const ApiError = require('./utils/ApiError');
const { sanitizeInput } = require('./utils/sanitize');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // Strict CORS allow-list
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server, curl, and Postman (no Origin header)
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (env.corsOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new ApiError(403, `Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsing with size cap
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Sanitize incoming JSON payloads against Mongo operator injection
  app.use(sanitizeInput);

  if (!env.isTest) {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  // General API rate limit
  app.use('/api', apiLimiter);

  // Root info endpoint
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      name: 'TradeLog API',
      version: '1.0.0',
      health: '/api/v1/health',
    });
  });

  // Versioned REST API
  app.use('/api/v1', routes);

  // 404 and centralized error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
