const { body } = require('express-validator');

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  body('currency')
    .optional()
    .isIn(['USD', 'INR', 'EUR', 'GBP'])
    .withMessage('Unsupported currency'),
  body('startingCapital')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Starting capital must be a non-negative number'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('currency')
    .optional()
    .isIn(['USD', 'INR', 'EUR', 'GBP'])
    .withMessage('Unsupported currency'),
  body('startingCapital')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Starting capital must be a non-negative number'),
  body('defaultRiskPercent')
    .optional()
    .isFloat({ min: 0.1, max: 100 })
    .withMessage('Default risk percent must be between 0.1 and 100'),
  body('themePreference')
    .optional()
    .isIn(['dark', 'light'])
    .withMessage('Theme must be dark or light'),
  body('timezone')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Timezone is too long'),
];

const updatePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('New password must contain at least one letter and one number'),
];

module.exports = {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  updatePasswordValidator,
};
