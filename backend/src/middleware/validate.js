const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    throw new ApiError(400, formatted[0].message, formatted);
  }
  next();
}

module.exports = { validateRequest };
