const { rateLimit } = require('express-rate-limit');

const buildLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
      error: message,
    },
  });

// Strict limit for login, registration, and OTP/password recovery endpoints
const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
});

// Protect Gemini free-tier quota
const aiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: 'AI assistant limit reached. Please wait a few minutes before trying again.',
});

// Prevent spam on user-generated reports and experiences
const writeLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15,
  message: 'Submission limit reached. Please try again later.',
});

// Baseline API protection
const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: 'Too many requests from this IP. Please slow down.',
});

module.exports = {
  authLimiter,
  aiLimiter,
  writeLimiter,
  apiLimiter,
};
