const express = require('express');
const MaintenanceController = require('../controllers/maintenance.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, MaintenanceController.getAllLogs);
router.post('/', authenticate, authorize(['Fleet Manager']), MaintenanceController.createLog);
router.post('/:id/close', authenticate, authorize(['Fleet Manager']), MaintenanceController.closeLog);

module.exports = router;
