const express = require('express');
const router = express.Router();
const { createReport, getReportsForJob } = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');
const { writeLimiter } = require('../middlewares/rateLimitMiddleware');

router.post('/', writeLimiter, protect, createReport);
router.get('/job/:jobId', getReportsForJob);

module.exports = router;
