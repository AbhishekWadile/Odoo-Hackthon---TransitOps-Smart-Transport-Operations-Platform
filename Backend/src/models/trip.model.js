const pool = require('../config/database');

const TripModel = {
  async findAll(filters = {}) {
    let sql = `
      SELECT t.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg, d.name AS driver_name 
      FROM trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      JOIN drivers d ON t.driver_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      sql += ' AND t.status = ?';
      params.push(filters.status);
    }

    if (filters.vehicle_id) {
      sql += ' AND t.vehicle_id = ?';
      params.push(filters.vehicle_id);
    }

    if (filters.driver_id) {
      sql += ' AND t.driver_id = ?';
      params.push(filters.driver_id);
    }

    sql += ' ORDER BY t.id DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(`
      SELECT t.*, v.name AS vehicle_name, v.registration_number AS vehicle_reg, v.max_load_capacity, v.odometer AS vehicle_odometer, d.name AS driver_name, d.status AS driver_status, d.license_expiry_date
      FROM trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      JOIN drivers d ON t.driver_id = d.id
      WHERE t.id = ?
    `, [id]);
    return rows[0];
  },

  async create(data) {
    const { source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status } = data;
    const [result] = await pool.query(
      `INSERT INTO trips 
       (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue || 0.0, status || 'Draft']
    );
    return result.insertId;
  },

  async update(id, data) {
    const fields = [];
    const params = [];

    Object.keys(data).forEach(key => {
      if (['source', 'destination', 'vehicle_id', 'driver_id', 'cargo_weight', 'planned_distance', 'revenue', 'status', 'final_odometer', 'fuel_consumed'].includes(key)) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    });

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await pool.query(`UPDATE trips SET ${fields.join(', ')} WHERE id = ?`, params);
    return result.affectedRows > 0;
  },

  async dispatch(id) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [trips] = await connection.query('SELECT vehicle_id, driver_id, status, cargo_weight FROM trips WHERE id = ?', [id]);
      const trip = trips[0];
      if (!trip) throw new Error('Trip not found');
      if (trip.status !== 'Draft') throw new Error('Only Draft trips can be dispatched');

      const [drivers] = await connection.query('SELECT status, license_expiry_date FROM drivers WHERE id = ?', [trip.driver_id]);
      const driver = drivers[0];
      if (!driver) throw new Error('Driver not found');
      if (driver.status !== 'Available') throw new Error(`Driver is not available (Status: ${driver.status})`);
      if (new Date(driver.license_expiry_date) < new Date()) throw new Error('Driver license has expired');

      const [vehicles] = await connection.query('SELECT status, max_load_capacity FROM vehicles WHERE id = ?', [trip.vehicle_id]);
      const vehicle = vehicles[0];
      if (!vehicle) throw new Error('Vehicle not found');
      if (vehicle.status !== 'Available') throw new Error(`Vehicle is not available (Status: ${vehicle.status})`);
      if (parseFloat(trip.cargo_weight) > parseFloat(vehicle.max_load_capacity)) {
        throw new Error(`Cargo weight (${trip.cargo_weight} kg) exceeds vehicle's max capacity (${vehicle.max_load_capacity} kg)`);
      }

      await connection.query('UPDATE trips SET status = "Dispatched" WHERE id = ?', [id]);
      await connection.query('UPDATE vehicles SET status = "On Trip" WHERE id = ?', [trip.vehicle_id]);
      await connection.query('UPDATE drivers SET status = "On Trip" WHERE id = ?', [trip.driver_id]);

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async complete(id, finalOdometer, fuelConsumed) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [trips] = await connection.query('SELECT vehicle_id, driver_id, status FROM trips WHERE id = ?', [id]);
      const trip = trips[0];
      if (!trip) throw new Error('Trip not found');
      if (trip.status !== 'Dispatched') throw new Error('Only Dispatched trips can be completed');

      const [vehicles] = await connection.query('SELECT odometer, status FROM vehicles WHERE id = ?', [trip.vehicle_id]);
      const vehicle = vehicles[0];
      if (!vehicle) throw new Error('Vehicle not found');
      if (parseFloat(finalOdometer) < parseFloat(vehicle.odometer)) {
        throw new Error(`Final odometer (${finalOdometer} km) cannot be less than vehicle's current odometer (${vehicle.odometer} km)`);
      }

      await connection.query(
        'UPDATE trips SET status = "Completed", final_odometer = ?, fuel_consumed = ? WHERE id = ?',
        [finalOdometer, fuelConsumed, id]
      );
      await connection.query('UPDATE vehicles SET status = "Available", odometer = ? WHERE id = ?', [finalOdometer, trip.vehicle_id]);
      await connection.query('UPDATE drivers SET status = "Available" WHERE id = ?', [trip.driver_id]);

      if (fuelConsumed > 0) {
        const estimatedFuelCost = fuelConsumed * 1.50; // Assume $1.50 per liter
        await connection.query(
          'INSERT INTO fuel_logs (vehicle_id, liters, cost, date) VALUES (?, ?, ?, CURDATE())',
          [trip.vehicle_id, fuelConsumed, estimatedFuelCost]
        );
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async cancel(id) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [trips] = await connection.query('SELECT vehicle_id, driver_id, status FROM trips WHERE id = ?', [id]);
      const trip = trips[0];
      if (!trip) throw new Error('Trip not found');

      await connection.query('UPDATE trips SET status = "Cancelled" WHERE id = ?', [id]);
      
      if (trip.status === 'Dispatched') {
        await connection.query('UPDATE vehicles SET status = "Available" WHERE id = ?', [trip.vehicle_id]);
        await connection.query('UPDATE drivers SET status = "Available" WHERE id = ?', [trip.driver_id]);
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

module.exports = TripModel;
