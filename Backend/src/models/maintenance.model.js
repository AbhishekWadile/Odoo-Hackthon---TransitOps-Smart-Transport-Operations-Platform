const pool = require('../config/database');

const MaintenanceModel = {
  async findAll(filters = {}) {
    let sql = `
      SELECT m.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg 
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      sql += ' AND m.status = ?';
      params.push(filters.status);
    }

    if (filters.vehicle_id) {
      sql += ' AND m.vehicle_id = ?';
      params.push(filters.vehicle_id);
    }

    sql += ' ORDER BY m.id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(`
      SELECT m.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg, v.status AS vehicle_status
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      WHERE m.id = ?
    `, [id]);
    return rows[0];
  },

  async create(data) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const { vehicle_id, description, cost, start_date } = data;

      const [vehicles] = await connection.query('SELECT status FROM vehicles WHERE id = ?', [vehicle_id]);
      const vehicle = vehicles[0];
      if (!vehicle) throw new Error('Vehicle not found');
      if (vehicle.status === 'Retired') throw new Error('Retired vehicles cannot enter maintenance');
      if (vehicle.status === 'On Trip') throw new Error('Vehicles currently on trip cannot enter maintenance');

      const [result] = await connection.query(
        `INSERT INTO maintenance_logs (vehicle_id, description, cost, start_date, status) 
         VALUES (?, ?, ?, ?, 'Active')`,
        [vehicle_id, description, cost || 0.0, start_date || new Date().toISOString().split('T')[0]]
      );
      
      await connection.query('UPDATE vehicles SET status = "In Shop" WHERE id = ?', [vehicle_id]);

      await connection.commit();
      return result.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async close(id, finalCost) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [logs] = await connection.query('SELECT vehicle_id, status FROM maintenance_logs WHERE id = ?', [id]);
      const log = logs[0];
      if (!log) throw new Error('Maintenance log not found');
      if (log.status !== 'Active') throw new Error('Maintenance log is already closed');

      const [vehicles] = await connection.query('SELECT status FROM vehicles WHERE id = ?', [log.vehicle_id]);
      const vehicle = vehicles[0];
      if (!vehicle) throw new Error('Vehicle not found');

      const todayStr = new Date().toISOString().split('T')[0];
      await connection.query(
        'UPDATE maintenance_logs SET status = "Closed", cost = ?, end_date = ? WHERE id = ?',
        [finalCost, todayStr, id]
      );

      if (vehicle.status !== 'Retired') {
        await connection.query('UPDATE vehicles SET status = "Available" WHERE id = ?', [log.vehicle_id]);
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

module.exports = MaintenanceModel;
