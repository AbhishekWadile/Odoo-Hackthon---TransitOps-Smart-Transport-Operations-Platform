const express = require('express');
const DriverController = require('../controllers/driver.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, DriverController.getAllDrivers);
router.get('/:id', authenticate, DriverController.getDriverById);
router.post('/', authenticate, authorize(['Safety Officer', 'Fleet Manager']), DriverController.createDriver);
router.put('/:id', authenticate, authorize(['Safety Officer', 'Fleet Manager']), DriverController.updateDriver);
router.delete('/:id', authenticate, authorize(['Safety Officer', 'Fleet Manager']), DriverController.deleteDriver);

module.exports = router;
