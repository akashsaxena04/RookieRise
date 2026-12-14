const express = require('express');
const router = express.Router();
const {
  register,
  login,
  forgotPassword,
  resetPassword,
  sendForgotPasswordOtp,
  verifyResetOtp,
  resetPasswordWithOtp,
} = require('../controllers/authController');
const { authLimiter } = require('../middlewares/rateLimitMiddleware');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

// OTP-based password reset (Gmail SMTP)
router.post('/forgot-password-otp', authLimiter, sendForgotPasswordOtp);
router.post('/verify-reset-otp', authLimiter, verifyResetOtp);
router.post('/reset-password-otp', authLimiter, resetPasswordWithOtp);

module.exports = router;
