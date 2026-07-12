const express = require('express');
const TripController = require('../controllers/trip.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, TripController.getAllTrips);
router.get('/:id', authenticate, TripController.getTripById);
router.post('/', authenticate, authorize(['Fleet Manager', 'Dispatcher']), TripController.createTrip);
router.post('/:id/dispatch', authenticate, authorize(['Fleet Manager', 'Dispatcher']), TripController.dispatchTrip);
router.post('/:id/complete', authenticate, authorize(['Fleet Manager', 'Dispatcher']), TripController.completeTrip);
router.post('/:id/cancel', authenticate, authorize(['Fleet Manager', 'Dispatcher']), TripController.cancelTrip);

module.exports = router;
