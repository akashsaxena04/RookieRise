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

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// OTP-based password reset (Gmail SMTP)
router.post('/forgot-password-otp', sendForgotPasswordOtp);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password-otp', resetPasswordWithOtp);

module.exports = router;
