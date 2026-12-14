const express = require('express');
const router = express.Router();
const {
  getExperiences,
  createExperience,
  replyToExperience,
} = require('../controllers/experienceController');
const { protect } = require('../middlewares/authMiddleware');
const { writeLimiter } = require('../middlewares/rateLimitMiddleware');

router.get('/', getExperiences);
router.post('/', writeLimiter, protect, createExperience);
router.patch('/:id/reply', writeLimiter, protect, replyToExperience);

module.exports = router;
