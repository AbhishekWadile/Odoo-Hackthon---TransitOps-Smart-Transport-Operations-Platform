const pool = require('../config/database');

const VehicleModel = {
  async findAll(filters = {}) {
    let sql = 'SELECT * FROM vehicles WHERE 1=1';
    const params = [];

    if (filters.type) {
      sql += ' AND type = ?';
      params.push(filters.type);
    }

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.search) {
      sql += ' AND (name LIKE ? OR registration_number LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    sql += ' ORDER BY id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [id]);
    return rows[0];
  },

  async findByRegistrationNumber(regNum) {
    const [rows] = await pool.query('SELECT * FROM vehicles WHERE registration_number = ?', [regNum]);
    return rows[0];
  },

  async create(data) {
    const { registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status } = data;
    const [result] = await pool.query(
      `INSERT INTO vehicles 
       (registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [registration_number, name, type, max_load_capacity, odometer || 0.0, acquisition_cost || 0.0, status || 'Available']
    );
    return result.insertId;
  },

  async update(id, data) {
    const fields = [];
    const params = [];

    Object.keys(data).forEach(key => {
      if (['registration_number', 'name', 'type', 'max_load_capacity', 'odometer', 'acquisition_cost', 'status'].includes(key)) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    });

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await pool.query(`UPDATE vehicles SET ${fields.join(', ')} WHERE id = ?`, params);
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM vehicles WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async getOperationalMetrics(id) {
    const [fuelRows] = await pool.query('SELECT COALESCE(SUM(cost), 0) AS total_fuel FROM fuel_logs WHERE vehicle_id = ?', [id]);
    const [maintRows] = await pool.query('SELECT COALESCE(SUM(cost), 0) AS total_maint FROM maintenance_logs WHERE vehicle_id = ?', [id]);
    const [expenseRows] = await pool.query('SELECT COALESCE(SUM(amount), 0) AS total_other FROM expenses WHERE vehicle_id = ? AND type NOT IN ("Fuel", "Maintenance")', [id]);
    const [revenueRows] = await pool.query('SELECT COALESCE(SUM(revenue), 0) AS total_revenue FROM trips WHERE vehicle_id = ? AND status = "Completed"', [id]);
    
    const [vehicle] = await pool.query('SELECT acquisition_cost FROM vehicles WHERE id = ?', [id]);
    
    const fuel = parseFloat(fuelRows[0].total_fuel);
    const maintenance = parseFloat(maintRows[0].total_maint);
    const other = parseFloat(expenseRows[0].total_other);
    const revenue = parseFloat(revenueRows[0].total_revenue);
    const acquisition = vehicle[0] ? parseFloat(vehicle[0].acquisition_cost) : 0.0;

    const totalOperationalCost = fuel + maintenance + other;
    
    let roi = 0;
    if (acquisition > 0) {
      roi = (revenue - (maintenance + fuel)) / acquisition;
    }

    return {
      total_fuel: fuel,
      total_maintenance: maintenance,
      total_other: other,
      total_revenue: revenue,
      total_operational_cost: totalOperationalCost,
      roi: roi
    };
  }
};

module.exports = VehicleModel;
