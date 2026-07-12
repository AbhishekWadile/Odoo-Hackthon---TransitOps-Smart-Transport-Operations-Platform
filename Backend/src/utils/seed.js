const bcrypt = require('bcryptjs');
const pool = require('../config/database');

async function seedDatabase() {
  console.log("Seeding database...");
  const connection = await pool.getConnection();

  try {
    // Disable foreign key checks to allow truncating
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE expenses');
    await connection.query('TRUNCATE TABLE fuel_logs');
    await connection.query('TRUNCATE TABLE maintenance_logs');
    await connection.query('TRUNCATE TABLE trips');
    await connection.query('TRUNCATE TABLE drivers');
    await connection.query('TRUNCATE TABLE vehicles');
    await connection.query('TRUNCATE TABLE users');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log("Tables truncated.");

    // Adjust enum on existing table
    await connection.query("ALTER TABLE users MODIFY COLUMN role ENUM('Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst') NOT NULL");

    // 1. Seed Users
    const passwordHash = await bcrypt.hash('password', 10);
    const users = [
      ['Fleet Manager', 'manager@transitops.com', passwordHash, 'Fleet Manager'],
      ['Dispatcher User', 'driver@transitops.com', passwordHash, 'Dispatcher'],
      ['Safety Officer', 'safety@transitops.com', passwordHash, 'Safety Officer'],
      ['Financial Analyst', 'finance@transitops.com', passwordHash, 'Financial Analyst']
    ];
    await connection.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ?',
      [users]
    );
    console.log("Users seeded.");

    // 2. Seed Vehicles
    // Fields: registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status, region
    const vehicles = [
      ['Van-05', 'Ford Transit', 'Van', 500.00, 12000.00, 25000.00, 'Available', 'East'],
      ['Truck-01', 'Volvo FH16', 'Truck', 5000.00, 45000.00, 65000.00, 'Available', 'West'],
      ['Semi-02', 'Peterbilt 389', 'Semi', 18000.00, 95000.00, 120000.00, 'On Trip', 'Midwest'],
      ['Van-03', 'Mercedes Sprinter', 'Van', 800.00, 80000.00, 28000.00, 'In Shop', 'North'],
      ['Truck-04', 'Isuzu NPR', 'Truck', 3000.00, 250000.00, 40000.00, 'Retired', 'South']
    ];
    await connection.query(
      'INSERT INTO vehicles (registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status, region) VALUES ?',
      [vehicles]
    );
    console.log("Vehicles seeded.");

    // Retrieve inserted vehicle IDs
    const [vehicleRows] = await connection.query('SELECT id, registration_number FROM vehicles');
    const vehicleMap = {};
    vehicleRows.forEach(row => {
      vehicleMap[row.registration_number] = row.id;
    });

    // 3. Seed Drivers
    // Fields: name, license_number, license_category, license_expiry_date, contact_number, safety_score, status
    const drivers = [
      ['Alex', 'DL-998877', 'Category C', '2028-06-15', '+15550199', 98.50, 'Available'],
      ['Bob', 'DL-112233', 'Category CE', '2028-09-20', '+15550244', 95.00, 'On Trip'],
      ['Charlie', 'DL-445566', 'Category B', '2027-12-05', '+15550388', 92.00, 'Off Duty'],
      ['David', 'DL-778899', 'Category C', '2025-03-10', '+15550477', 72.00, 'Suspended']
    ];
    await connection.query(
      'INSERT INTO drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) VALUES ?',
      [drivers]
    );
    console.log("Drivers seeded.");

    // Retrieve inserted driver IDs
    const [driverRows] = await connection.query('SELECT id, name FROM drivers');
    const driverMap = {};
    driverRows.forEach(row => {
      driverMap[row.name] = row.id;
    });

    // 4. Seed Trips
    // Fields: source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status, final_odometer, fuel_consumed
    const todayStr = new Date().toISOString().split('T')[0];
    const tenDaysAgoStr = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const trips = [
      [
        'Warehouse A', 'Retail Store 1',
        vehicleMap['Semi-02'], driverMap['Bob'],
        15000.00, 350.00, 2500.00, 'Completed', 95350.00, 120.00
      ],
      [
        'Port Terminal', 'Distribution Center',
        vehicleMap['Truck-01'], driverMap['Alex'],
        4000.00, 120.00, 800.00, 'Draft', null, null
      ]
    ];
    
    for (const trip of trips) {
      await connection.query(
        `INSERT INTO trips 
         (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status, final_odometer, fuel_consumed) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        trip
      );
    }
    console.log("Trips seeded.");

    // Retrieve trip ID for expense association
    const [tripRows] = await connection.query('SELECT id FROM trips WHERE status = "Completed" LIMIT 1');
    const completedTripId = tripRows[0] ? tripRows[0].id : null;

    // 5. Seed Maintenance Logs
    // Fields: vehicle_id, description, cost, start_date, end_date, status
    const maintenanceLogs = [
      [vehicleMap['Van-03'], 'Engine diagnostic & spark plug replacement', 450.00, todayStr, null, 'Active'],
      [vehicleMap['Truck-01'], 'Brake pad replacement', 300.00, tenDaysAgoStr, tenDaysAgoStr, 'Closed']
    ];
    await connection.query(
      'INSERT INTO maintenance_logs (vehicle_id, description, cost, start_date, end_date, status) VALUES ?',
      [maintenanceLogs]
    );
    console.log("Maintenance logs seeded.");

    // 6. Seed Fuel Logs
    // Fields: vehicle_id, liters, cost, date
    const fuelLogs = [
      [vehicleMap['Semi-02'], 120.00, 180.00, tenDaysAgoStr],
      [vehicleMap['Van-03'], 45.00, 68.00, tenDaysAgoStr]
    ];
    await connection.query(
      'INSERT INTO fuel_logs (vehicle_id, liters, cost, date) VALUES ?',
      [fuelLogs]
    );
    console.log("Fuel logs seeded.");

    // 7. Seed General Expenses
    // Fields: vehicle_id, trip_id, type, amount, date, description
    const expenses = [
      [vehicleMap['Semi-02'], completedTripId, 'Toll', 45.00, tenDaysAgoStr, 'Highway 101 toll fees'],
      [vehicleMap['Truck-01'], null, 'Other', 150.00, tenDaysAgoStr, 'Annual vehicle inspection permit']
    ];
    await connection.query(
      'INSERT INTO expenses (vehicle_id, trip_id, type, amount, date, description) VALUES ?',
      [expenses]
    );
    console.log("Expenses seeded.");

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Database seeding failed:", error);
    process.exit(1);
  } finally {
    connection.release();
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}

module.exports = seedDatabase;
