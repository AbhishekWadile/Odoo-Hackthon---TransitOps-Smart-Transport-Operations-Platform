const pool = require('../config/database');

const DriverModel = {
  async findAll(filters = {}) {
    let sql = 'SELECT * FROM drivers WHERE 1=1';
    const params = [];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.search) {
      sql += ' AND (name LIKE ? OR license_number LIKE ? OR contact_number LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }

    if (filters.expiring) {
      // license expired or expiring in the next 30 days
      sql += ' AND license_expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)';
    }

    sql += ' ORDER BY id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM drivers WHERE id = ?', [id]);
    return rows[0];
  },

  async findByLicenseNumber(licNum) {
    const [rows] = await pool.query('SELECT * FROM drivers WHERE license_number = ?', [licNum]);
    return rows[0];
  },

  async create(data) {
    const { name, license_number, license_category, license_expiry_date, contact_number, safety_score, status } = data;
    const [result] = await pool.query(
      `INSERT INTO drivers 
       (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, license_number, license_category, license_expiry_date, contact_number, safety_score || 100.0, status || 'Available']
    );
    return result.insertId;
  },

  async update(id, data) {
    const fields = [];
    const params = [];

    Object.keys(data).forEach(key => {
      if (['name', 'license_number', 'license_category', 'license_expiry_date', 'contact_number', 'safety_score', 'status'].includes(key)) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    });

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await pool.query(`UPDATE drivers SET ${fields.join(', ')} WHERE id = ?`, params);
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM drivers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = DriverModel;
