const express = require('express');
const router = express.Router();
const {
  getExperiences,
  createExperience,
  replyToExperience,
} = require('../controllers/experienceController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', getExperiences);
router.post('/', protect, createExperience);
router.patch('/:id/reply', protect, replyToExperience);

module.exports = router;
