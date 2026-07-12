const DriverModel = require('../models/driver.model');

const DriverController = {
  async getAllDrivers(req, res, next) {
    try {
      const { status, search, expiring } = req.query;
      const drivers = await DriverModel.findAll({ status, search, expiring: expiring === 'true' });
      res.json(drivers);
    } catch (error) {
      next(error);
    }
  },

  async getDriverById(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const driver = await DriverModel.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found.' });
      }
      res.json(driver);
    } catch (error) {
      next(error);
    }
  },

  async createDriver(req, res, next) {
    try {
      const { name, license_number, license_category, license_expiry_date, contact_number, safety_score, status } = req.body;
      if (!name || !license_number || !license_category || !license_expiry_date || !contact_number) {
        return res.status(400).json({ error: 'name, license_number, license_category, license_expiry_date, and contact_number are required.' });
      }

      const existingDriver = await DriverModel.findByLicenseNumber(license_number);
      if (existingDriver) {
        return res.status(409).json({ error: 'License number already registered.' });
      }

      const driverId = await DriverModel.create({
        name,
        license_number,
        license_category,
        license_expiry_date,
        contact_number,
        safety_score,
        status
      });

      const newDriver = await DriverModel.findById(driverId);
      res.status(201).json(newDriver);
    } catch (error) {
      next(error);
    }
  },

  async updateDriver(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const driver = await DriverModel.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found.' });
      }

      if (req.body.license_number && req.body.license_number !== driver.license_number) {
        const existingDriver = await DriverModel.findByLicenseNumber(req.body.license_number);
        if (existingDriver) {
          return res.status(409).json({ error: 'License number already registered by another driver.' });
        }
      }

      await DriverModel.update(id, req.body);
      const updatedDriver = await DriverModel.findById(id);
      res.json(updatedDriver);
    } catch (error) {
      next(error);
    }
  },

  async deleteDriver(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const driver = await DriverModel.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found.' });
      }

      await DriverModel.delete(id);
      res.json({ message: 'Driver record deleted successfully.' });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = DriverController;
