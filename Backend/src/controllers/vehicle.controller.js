const VehicleModel = require('../models/vehicle.model');

const VehicleController = {
  async getAllVehicles(req, res, next) {
    try {
      const { type, status, search } = req.query;
      const vehicles = await VehicleModel.findAll({ type, status, search });
      res.json(vehicles);
    } catch (error) {
      next(error);
    }
  },

  async getVehicleById(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const vehicle = await VehicleModel.findById(id);
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found.' });
      }

      const metrics = await VehicleModel.getOperationalMetrics(id);
      res.json({
        ...vehicle,
        metrics
      });
    } catch (error) {
      next(error);
    }
  },

  async createVehicle(req, res, next) {
    try {
      const { registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status } = req.body;
      if (!registration_number || !name || !type || max_load_capacity === undefined) {
        return res.status(400).json({ error: 'registration_number, name, type, and max_load_capacity are required.' });
      }

      const existingVehicle = await VehicleModel.findByRegistrationNumber(registration_number);
      if (existingVehicle) {
        return res.status(409).json({ error: 'Registration number already registered.' });
      }

      const vehicleId = await VehicleModel.create({
        registration_number,
        name,
        type,
        max_load_capacity,
        odometer,
        acquisition_cost,
        status
      });

      const newVehicle = await VehicleModel.findById(vehicleId);
      res.status(201).json(newVehicle);
    } catch (error) {
      next(error);
    }
  },

  async updateVehicle(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const vehicle = await VehicleModel.findById(id);
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found.' });
      }

      if (req.body.registration_number && req.body.registration_number !== vehicle.registration_number) {
        const existingVehicle = await VehicleModel.findByRegistrationNumber(req.body.registration_number);
        if (existingVehicle) {
          return res.status(409).json({ error: 'Registration number already in use by another vehicle.' });
        }
      }

      await VehicleModel.update(id, req.body);
      const updatedVehicle = await VehicleModel.findById(id);
      res.json(updatedVehicle);
    } catch (error) {
      next(error);
    }
  },

  async deleteVehicle(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const vehicle = await VehicleModel.findById(id);
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found.' });
      }

      await VehicleModel.update(id, { status: 'Retired' });
      res.json({ message: 'Vehicle retired successfully.' });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = VehicleController;
