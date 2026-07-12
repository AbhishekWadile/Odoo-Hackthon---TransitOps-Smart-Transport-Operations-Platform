const TripModel = require('../models/trip.model');
const VehicleModel = require('../models/vehicle.model');
const DriverModel = require('../models/driver.model');

const TripController = {
  async getAllTrips(req, res, next) {
    try {
      const { status, vehicle_id, driver_id } = req.query;
      const trips = await TripModel.findAll({ status, vehicle_id, driver_id });
      res.json(trips);
    } catch (error) {
      next(error);
    }
  },

  async getTripById(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const trip = await TripModel.findById(id);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found.' });
      }
      res.json(trip);
    } catch (error) {
      next(error);
    }
  },

  async createTrip(req, res, next) {
    try {
      const { source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue } = req.body;
      if (!source || !destination || !vehicle_id || !driver_id || cargo_weight === undefined || planned_distance === undefined) {
        return res.status(400).json({ error: 'source, destination, vehicle_id, driver_id, cargo_weight, and planned_distance are required.' });
      }

      const vehicle = await VehicleModel.findById(vehicle_id);
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found.' });
      }
      if (vehicle.status === 'Retired' || vehicle.status === 'In Shop') {
        return res.status(400).json({ error: 'Retired or In Shop vehicles must never be assigned to trips.' });
      }
      if (vehicle.status === 'On Trip') {
        return res.status(400).json({ error: 'Vehicles already marked On Trip cannot be assigned to another trip.' });
      }
      if (parseFloat(cargo_weight) > parseFloat(vehicle.max_load_capacity)) {
        return res.status(400).json({ error: `Cargo weight (${cargo_weight} kg) must not exceed the vehicle's maximum load capacity (${vehicle.max_load_capacity} kg).` });
      }

      const driver = await DriverModel.findById(driver_id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found.' });
      }
      if (driver.status === 'Suspended') {
        return res.status(400).json({ error: 'Suspended drivers cannot be assigned to trips.' });
      }
      if (driver.status === 'On Trip') {
        return res.status(400).json({ error: 'Drivers already marked On Trip cannot be assigned to another trip.' });
      }
      if (new Date(driver.license_expiry_date) < new Date()) {
        return res.status(400).json({ error: 'Drivers with expired licenses cannot be assigned to trips.' });
      }

      const tripId = await TripModel.create({
        source,
        destination,
        vehicle_id,
        driver_id,
        cargo_weight,
        planned_distance,
        revenue,
        status: 'Draft'
      });

      const newTrip = await TripModel.findById(tripId);
      res.status(201).json(newTrip);
    } catch (error) {
      next(error);
    }
  },

  async dispatchTrip(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      await TripModel.dispatch(id);
      res.json({ message: 'Trip successfully dispatched.' });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  },

  async completeTrip(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const { final_odometer, fuel_consumed } = req.body;
      if (final_odometer === undefined || fuel_consumed === undefined) {
        return res.status(400).json({ error: 'final_odometer and fuel_consumed are required to complete a trip.' });
      }

      await TripModel.complete(id, final_odometer, fuel_consumed);
      res.json({ message: 'Trip successfully completed.' });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  },

  async cancelTrip(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      await TripModel.cancel(id);
      res.json({ message: 'Trip successfully cancelled.' });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  }
};

module.exports = TripController;
