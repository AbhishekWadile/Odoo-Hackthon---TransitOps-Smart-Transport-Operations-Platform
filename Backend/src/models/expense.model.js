const pool = require('../config/database');

const ExpenseModel = {
  async findAllFuel(filters = {}) {
    let sql = `
      SELECT fl.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg 
      FROM fuel_logs fl
      JOIN vehicles v ON fl.vehicle_id = v.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
      sql += ' AND fl.vehicle_id = ?';
      params.push(filters.vehicle_id);
    }

    sql += ' ORDER BY fl.date DESC, fl.id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async createFuel(data) {
    const { vehicle_id, liters, cost, date } = data;
    const [result] = await pool.query(
      `INSERT INTO fuel_logs (vehicle_id, liters, cost, date) VALUES (?, ?, ?, ?)`,
      [vehicle_id, liters, cost, date || new Date().toISOString().split('T')[0]]
    );
    return result.insertId;
  },

  async findAllExpenses(filters = {}) {
    let sql = `
      SELECT e.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg, t.source AS trip_source, t.destination AS trip_dest
      FROM expenses e
      JOIN vehicles v ON e.vehicle_id = v.id
      LEFT JOIN trips t ON e.trip_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
      sql += ' AND e.vehicle_id = ?';
      params.push(filters.vehicle_id);
    }

    if (filters.type) {
      sql += ' AND e.type = ?';
      params.push(filters.type);
    }

    sql += ' ORDER BY e.date DESC, e.id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async createExpense(data) {
    const { vehicle_id, trip_id, type, amount, date, description } = data;
    const [result] = await pool.query(
      `INSERT INTO expenses (vehicle_id, trip_id, type, amount, date, description) VALUES (?, ?, ?, ?, ?, ?)`,
      [vehicle_id, trip_id || null, type || 'Other', amount, date || new Date().toISOString().split('T')[0], description || '']
    );
    return result.insertId;
  }
};

module.exports = ExpenseModel;
