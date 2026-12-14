const express = require('express');
const router = express.Router();
const { draftPitch, chatAssistant } = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/draft-pitch', protect, draftPitch);
router.post('/chat', chatAssistant);

module.exports = router;
