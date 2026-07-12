const express = require('express');
const TripController = require('../controllers/trip.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, TripController.getAllTrips);
router.get('/:id', authenticate, TripController.getTripById);
router.post('/', authenticate, authorize(['Dispatcher']), TripController.createTrip);
router.post('/:id/dispatch', authenticate, authorize(['Dispatcher']), TripController.dispatchTrip);
router.post('/:id/complete', authenticate, authorize(['Dispatcher']), TripController.completeTrip);
router.post('/:id/cancel', authenticate, authorize(['Dispatcher']), TripController.cancelTrip);

module.exports = router;
