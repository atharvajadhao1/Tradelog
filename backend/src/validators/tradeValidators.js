const { body, param } = require('express-validator');
const { MARKET_TYPES, DIRECTIONS, STATUSES } = require('../models/Trade');

const optionalPositiveFloat = (field, label) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ gt: 0 })
    .withMessage(`${label} must be greater than zero`);

const optionalNonNegativeFloat = (field, label) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage(`${label} cannot be negative`);

const createTradeValidator = [
  body('instrument')
    .trim()
    .notEmpty()
    .withMessage('Instrument name is required')
    .isLength({ max: 30 })
    .withMessage('Instrument cannot exceed 30 characters'),
  body('marketType').optional().isIn(MARKET_TYPES).withMessage('Invalid market type'),
  body('direction').isIn(DIRECTIONS).withMessage('Direction must be Buy or Sell'),
  body('entryPrice')
    .notEmpty()
    .withMessage('Entry price is required')
    .isFloat({ gt: 0 })
    .withMessage('Entry price must be greater than zero'),
  optionalPositiveFloat('exitPrice', 'Exit price'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isFloat({ gt: 0 })
    .withMessage('Quantity must be greater than zero'),
  body('entryDate')
    .notEmpty()
    .withMessage('Entry date is required')
    .isISO8601()
    .withMessage('Entry date must be a valid ISO date'),
  body('exitDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Exit date must be a valid ISO date'),
  optionalNonNegativeFloat('stopLoss', 'Stop loss'),
  optionalNonNegativeFloat('targetPrice', 'Target price'),
  body('strategy')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Strategy cannot exceed 60 characters'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open or Closed'),
  optionalNonNegativeFloat('fees', 'Fees'),
  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
];

const updateTradeValidator = [
  param('id').isMongoId().withMessage('Invalid trade ID'),
  body('instrument')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Instrument cannot be empty')
    .isLength({ max: 30 })
    .withMessage('Instrument cannot exceed 30 characters'),
  body('marketType').optional().isIn(MARKET_TYPES).withMessage('Invalid market type'),
  body('direction').optional().isIn(DIRECTIONS).withMessage('Direction must be Buy or Sell'),
  body('entryPrice')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Entry price must be greater than zero'),
  optionalPositiveFloat('exitPrice', 'Exit price'),
  body('quantity')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Quantity must be greater than zero'),
  body('entryDate').optional().isISO8601().withMessage('Entry date must be a valid ISO date'),
  body('exitDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Exit date must be a valid ISO date'),
  optionalNonNegativeFloat('stopLoss', 'Stop loss'),
  optionalNonNegativeFloat('targetPrice', 'Target price'),
  body('strategy')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Strategy cannot exceed 60 characters'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open or Closed'),
  optionalNonNegativeFloat('fees', 'Fees'),
  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
];

const tradeIdValidator = [param('id').isMongoId().withMessage('Invalid trade ID')];

module.exports = { createTradeValidator, updateTradeValidator, tradeIdValidator };
