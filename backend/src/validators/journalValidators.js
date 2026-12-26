const { body, param } = require('express-validator');

const createJournalValidator = [
  body('date')
    .notEmpty()
    .withMessage('Journal date is required')
    .isISO8601()
    .withMessage('Journal date must be a valid ISO date'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('setup')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Setup cannot exceed 1000 characters'),
  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 4000 })
    .withMessage('Notes cannot exceed 4000 characters'),
  body('emotions')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Emotions must be an array with at most 10 tags'),
  body('emotions.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each emotion tag must be 1 to 30 characters'),
  body('mistakes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Mistakes cannot exceed 2000 characters'),
  body('lessonsLearned')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Lessons learned cannot exceed 2000 characters'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('linkedTrades')
    .optional()
    .isArray({ max: 30 })
    .withMessage('Linked trades must be an array'),
  body('linkedTrades.*')
    .optional()
    .isMongoId()
    .withMessage('Each linked trade must be a valid trade ID'),
];

const updateJournalValidator = [
  param('id').isMongoId().withMessage('Invalid journal entry ID'),
  body('date').optional().isISO8601().withMessage('Journal date must be a valid ISO date'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('setup')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Setup cannot exceed 1000 characters'),
  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 4000 })
    .withMessage('Notes cannot exceed 4000 characters'),
  body('emotions')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Emotions must be an array with at most 10 tags'),
  body('emotions.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each emotion tag must be 1 to 30 characters'),
  body('mistakes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Mistakes cannot exceed 2000 characters'),
  body('lessonsLearned')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Lessons learned cannot exceed 2000 characters'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('linkedTrades')
    .optional()
    .isArray({ max: 30 })
    .withMessage('Linked trades must be an array'),
  body('linkedTrades.*')
    .optional()
    .isMongoId()
    .withMessage('Each linked trade must be a valid trade ID'),
];

const journalIdValidator = [param('id').isMongoId().withMessage('Invalid journal entry ID')];

module.exports = { createJournalValidator, updateJournalValidator, journalIdValidator };
