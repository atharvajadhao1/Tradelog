const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const { validateRequest } = require('../middleware/validate');
const {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  updatePasswordValidator,
} = require('../validators/authValidators');

const router = express.Router();

router.post('/register', authLimiter, registerValidator, validateRequest, authController.register);
router.post('/login', authLimiter, loginValidator, validateRequest, authController.login);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, updateProfileValidator, validateRequest, authController.updateProfile);
router.put(
  '/password',
  protect,
  authLimiter,
  updatePasswordValidator,
  validateRequest,
  authController.updatePassword
);

module.exports = router;
