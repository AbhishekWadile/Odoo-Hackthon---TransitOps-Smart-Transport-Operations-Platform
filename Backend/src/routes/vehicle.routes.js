const express = require('express');
const VehicleController = require('../controllers/vehicle.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, VehicleController.getAllVehicles);
router.get('/:id', authenticate, VehicleController.getVehicleById);
router.post('/', authenticate, authorize(['Fleet Manager']), VehicleController.createVehicle);
router.put('/:id', authenticate, authorize(['Fleet Manager']), VehicleController.updateVehicle);
router.delete('/:id', authenticate, authorize(['Fleet Manager']), VehicleController.deleteVehicle);

module.exports = router;
