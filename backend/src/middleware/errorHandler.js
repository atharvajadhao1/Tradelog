const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    details = null;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = errors[0]?.message || 'Validation failed';
    details = errors;
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `A record with that ${field} already exists.`;
    details = null;
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload.';
    details = null;
  }

  if (statusCode >= 500 && !env.isTest) {
    console.error('[Error]', err);
  }

  const payload = {
    success: false,
    message: statusCode >= 500 && env.isProduction ? 'Internal server error' : message,
  };

  if (details) {
    payload.errors = details;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
