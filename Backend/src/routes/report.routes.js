const express = require('express');
const ReportController = require('../controllers/report.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/dashboard', authenticate, ReportController.getDashboardKPIs);
router.get('/analytics', authenticate, ReportController.getAnalytics);

module.exports = router;
