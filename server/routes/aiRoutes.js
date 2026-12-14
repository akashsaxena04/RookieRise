const express = require('express');
const router = express.Router();
const { draftPitch, chatAssistant } = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');
const { aiLimiter } = require('../middlewares/rateLimitMiddleware');

router.post('/draft-pitch', aiLimiter, protect, draftPitch);
router.post('/chat', aiLimiter, chatAssistant);

module.exports = router;
