const ExpenseModel = require('../models/expense.model');

const ExpenseController = {
  async getFuelLogs(req, res, next) {
    try {
      const { vehicle_id } = req.query;
      const logs = await ExpenseModel.findAllFuel({ vehicle_id });
      res.json(logs);
    } catch (error) {
      next(error);
    }
  },

  async logFuel(req, res, next) {
    try {
      const { vehicle_id, liters, cost, date } = req.body;
      if (!vehicle_id || liters === undefined || cost === undefined) {
        return res.status(400).json({ error: 'vehicle_id, liters, and cost are required.' });
      }

      const logId = await ExpenseModel.createFuel({ vehicle_id, liters, cost, date });
      res.status(201).json({ message: 'Fuel log recorded successfully.', logId });
    } catch (error) {
      next(error);
    }
  },

  async getExpenses(req, res, next) {
    try {
      const { vehicle_id, type } = req.query;
      const expenses = await ExpenseModel.findAllExpenses({ vehicle_id, type });
      res.json(expenses);
    } catch (error) {
      next(error);
    }
  },

  async logExpense(req, res, next) {
    try {
      const { vehicle_id, trip_id, type, amount, date, description } = req.body;
      if (!vehicle_id || !type || amount === undefined) {
        return res.status(400).json({ error: 'vehicle_id, type, and amount are required.' });
      }

      const expenseId = await ExpenseModel.createExpense({ vehicle_id, trip_id, type, amount, date, description });
      res.status(201).json({ message: 'Expense recorded successfully.', expenseId });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = ExpenseController;
