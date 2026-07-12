const MaintenanceModel = require('../models/maintenance.model');

const MaintenanceController = {
  async getAllLogs(req, res, next) {
    try {
      const { status, vehicle_id } = req.query;
      const logs = await MaintenanceModel.findAll({ status, vehicle_id });
      res.json(logs);
    } catch (error) {
      next(error);
    }
  },

  async createLog(req, res, next) {
    try {
      const { vehicle_id, description, cost, start_date } = req.body;
      if (!vehicle_id || !description) {
        return res.status(400).json({ error: 'vehicle_id and description are required.' });
      }

      const logId = await MaintenanceModel.create({
        vehicle_id,
        description,
        cost,
        start_date
      });

      const newLog = await MaintenanceModel.findById(logId);
      res.status(201).json(newLog);
    } catch (error) {
      error.status = 400;
      next(error);
    }
  },

  async closeLog(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const { cost } = req.body;
      if (cost === undefined) {
        return res.status(400).json({ error: 'cost is required to close a maintenance log.' });
      }

      await MaintenanceModel.close(id, cost);
      res.json({ message: 'Maintenance record successfully closed.' });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  }
};

module.exports = MaintenanceController;
