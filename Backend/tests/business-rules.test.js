const request = require('supertest');
const assert = require('assert');
const app = require('../src/app');
const pool = require('../src/config/database');

describe('TransitOps Business Rules Integration Tests', () => {
  let managerToken = '';
  let vanId = null;
  let driverId = null;
  let tripId = null;
  let maintenanceId = null;

  before(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@transitops.com', password: 'password', role: 'Fleet Manager' });
    
    managerToken = res.body.token;
    assert.ok(managerToken, 'Should successfully authenticate and retrieve JWT token');

    const connection = await pool.getConnection();
    try {
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      await connection.query('DELETE FROM trips WHERE source LIKE "%Test%"');
      await connection.query('DELETE FROM drivers WHERE name LIKE "%Test%"');
      await connection.query('DELETE FROM vehicles WHERE registration_number LIKE "%Test%"');
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    } finally {
      connection.release();
    }
  });

  it('Step 1: Register vehicle "Van-05-Test" with capacity of 500 kg. Status = Available', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        registration_number: 'Van-05-Test',
        name: 'Ford Transit Test',
        type: 'Van',
        max_load_capacity: 500.00,
        odometer: 12000.00,
        acquisition_cost: 25000.00,
        status: 'Available',
        region: 'East'
      });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.registration_number, 'Van-05-Test');
    assert.strictEqual(res.body.status, 'Available');
    vanId = res.body.id;
  });

  it('Step 2: Register driver "Alex-Test" with a valid driving license', async () => {
    const res = await request(app)
      .post('/api/drivers')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        name: 'Alex-Test',
        license_number: 'DL-ALEX-TEST',
        license_category: 'Category B',
        license_expiry_date: '2028-12-31',
        contact_number: '+15559999',
        safety_score: 95.0,
        status: 'Available'
      });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.name, 'Alex-Test');
    assert.strictEqual(res.body.status, 'Available');
    driverId = res.body.id;
  });

  it('Step 3: Create a trip with Cargo Weight = 450 kg', async () => {
    const res = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        source: 'Warehouse Test Source',
        destination: 'Retail Test Destination',
        vehicle_id: vanId,
        driver_id: driverId,
        cargo_weight: 450.00,
        planned_distance: 150.00,
        revenue: 1200.00
      });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.status, 'Draft');
    assert.strictEqual(parseFloat(res.body.cargo_weight), 450.00);
    tripId = res.body.id;
  });

  it('Business Rule: Cargo Weight must not exceed the vehicle\'s maximum load capacity', async () => {
    const res = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        source: 'Warehouse Test Source',
        destination: 'Retail Test Destination',
        vehicle_id: vanId,
        driver_id: driverId,
        cargo_weight: 550.00, // Exceeds 500kg capacity
        planned_distance: 150.00
      });

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.error.includes('exceed') || res.body.error.includes('capacity'));
  });

  it('Step 4 & 5: System allows dispatch and transitions vehicle/driver to "On Trip"', async () => {
    const res = await request(app)
      .post(`/api/trips/${tripId}/dispatch`)
      .set('Authorization', `Bearer ${managerToken}`);

    assert.strictEqual(res.statusCode, 200);

    const vehRes = await request(app)
      .get(`/api/vehicles/${vanId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    assert.strictEqual(vehRes.body.status, 'On Trip');

    const drvRes = await request(app)
      .get(`/api/drivers/${driverId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    assert.strictEqual(drvRes.body.status, 'On Trip');
  });

  it('Business Rule: A driver or vehicle already On Trip cannot be assigned to another trip', async () => {
    const res = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        source: 'Warehouse Test Source 2',
        destination: 'Retail Test Destination 2',
        vehicle_id: vanId,
        driver_id: driverId,
        cargo_weight: 100.00,
        planned_distance: 50.00
      });

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.error.includes('On Trip') || res.body.error.includes('assigned'));
  });

  it('Step 6 & 7: Complete trip by entering final odometer and fuel consumed, resetting statuses to Available', async () => {
    const res = await request(app)
      .post(`/api/trips/${tripId}/complete`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        final_odometer: 12150.00, // 12000.00 + 150 km planned
        fuel_consumed: 15.00
      });

    assert.strictEqual(res.statusCode, 200);

    const vehRes = await request(app)
      .get(`/api/vehicles/${vanId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    assert.strictEqual(vehRes.body.status, 'Available');
    assert.strictEqual(parseFloat(vehRes.body.odometer), 12150.00);

    const drvRes = await request(app)
      .get(`/api/drivers/${driverId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    assert.strictEqual(drvRes.body.status, 'Available');
  });

  it('Step 8: Create a maintenance record. Vehicle becomes In Shop and is hidden from dispatch selection pool', async () => {
    const res = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        vehicle_id: vanId,
        description: 'Oil Change',
        cost: 120.00,
        start_date: new Date().toISOString().split('T')[0]
      });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.status, 'Active');
    maintenanceId = res.body.id;

    const vehRes = await request(app)
      .get(`/api/vehicles/${vanId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    assert.strictEqual(vehRes.body.status, 'In Shop');

    const tripRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        source: 'Warehouse Test Source 3',
        destination: 'Retail Test Destination 3',
        vehicle_id: vanId,
        driver_id: driverId,
        cargo_weight: 100.00,
        planned_distance: 10.00
      });

    assert.strictEqual(tripRes.statusCode, 400);
    assert.ok(tripRes.body.error.includes('In Shop') || tripRes.body.error.includes('never be assigned'));
  });

  it('Step 9: Reports update operational cost and fuel efficiency based on latest logs', async () => {
    await request(app)
      .post(`/api/maintenance/${maintenanceId}/close`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ cost: 120.00 });

    const analyticsRes = await request(app)
      .get('/api/reports/analytics')
      .set('Authorization', `Bearer ${managerToken}`);
    
    const vanReport = analyticsRes.body.find(item => item.id === vanId);
    
    assert.ok(vanReport, 'Van-05-Test should be present in reports');
    assert.strictEqual(parseFloat(vanReport.total_maintenance_cost), 120.00);
    assert.strictEqual(parseFloat(vanReport.total_fuel_cost), 22.50); // 15L * 1.50/L = 22.50
    assert.strictEqual(parseFloat(vanReport.total_operational_cost), 142.50); // 120 + 22.50
    assert.strictEqual(vanReport.fuel_efficiency, 10.00); // 150 km / 15 L = 10 km/L
  });

  after(async () => {
    const connection = await pool.getConnection();
    try {
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      await connection.query('DELETE FROM trips WHERE source LIKE "%Test%"');
      await connection.query('DELETE FROM drivers WHERE name LIKE "%Test%"');
      await connection.query('DELETE FROM vehicles WHERE registration_number LIKE "%Test%"');
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    } finally {
      connection.release();
    }
  });
});
