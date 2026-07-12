/**
 * store.js - Database and Business Rules Engine for TransitOps (React Version)
 * Manages localStorage data persistence and handles all CRUD operations and validations.
 */

// Seed Data
const DEFAULT_USERS = [
  { email: 'manager@transitops.com', password: 'password123', role: 'Fleet Manager', name: 'Sarah Connor' },
  { email: 'driver@transitops.com', password: 'password123', role: 'Driver', name: 'Alex Mercer', driverLicenseNo: 'DL-99881' },
  { email: 'safety@transitops.com', password: 'password123', role: 'Safety Officer', name: 'John Doe' },
  { email: 'finance@transitops.com', password: 'password123', role: 'Financial Analyst', name: 'Marcus Sterling' }
];

const DEFAULT_VEHICLES = [
  { regNo: 'TRUCK-01', name: 'Freightliner Cascadia', type: 'Heavy Truck', maxLoad: 15000, odometer: 125400, acquisitionCost: 120000, status: 'Available', totalRevenue: 15400 },
  { regNo: 'VAN-02', name: 'Ford Transit 350', type: 'Cargo Van', maxLoad: 1800, odometer: 45200, acquisitionCost: 45000, status: 'Available', totalRevenue: 6200 },
  { regNo: 'VAN-05', name: 'Mercedes Sprinter', type: 'Cargo Van', maxLoad: 500, odometer: 12000, acquisitionCost: 52000, status: 'Available', totalRevenue: 2500 },
  { regNo: 'SEDAN-03', name: 'Toyota Prius', type: 'Sedan', maxLoad: 400, odometer: 89000, acquisitionCost: 28000, status: 'Retired', totalRevenue: 1200 },
  { regNo: 'TRUCK-04', name: 'Volvo FH16', type: 'Heavy Truck', maxLoad: 20000, odometer: 210000, acquisitionCost: 145000, status: 'In Shop', totalRevenue: 28400 }
];

const DEFAULT_DRIVERS = [
  { name: 'Alex Mercer', licenseNo: 'DL-99881', category: 'Class A CDL', expiryDate: '2027-10-15', contact: '+1 (555) 123-4567', safetyScore: 92, status: 'Available' },
  { name: 'Elena Rostova', licenseNo: 'DL-44332', category: 'Class B CDL', expiryDate: '2026-09-22', contact: '+1 (555) 987-6543', safetyScore: 95, status: 'Available' },
  { name: 'James Vance', licenseNo: 'DL-11223', category: 'Standard', expiryDate: '2026-08-01', contact: '+1 (555) 345-6789', safetyScore: 78, status: 'Available' },
  { name: 'Ryan Gosling', licenseNo: 'DL-88776', category: 'Class A CDL', expiryDate: '2026-05-10', contact: '+1 (555) 234-5678', safetyScore: 88, status: 'Suspended' },
  { name: 'Old Driver', licenseNo: 'DL-00001', category: 'Standard', expiryDate: '2025-01-01', contact: '+1 (555) 000-0000', safetyScore: 80, status: 'Available' } // Expired License
];

const DEFAULT_TRIPS = [
  {
    id: 'TRIP-101',
    source: 'Warehouse A (Chicago)',
    destination: 'Distribution Center (Denver)',
    vehicleRegNo: 'TRUCK-01',
    driverLicenseNo: 'DL-99881',
    cargoWeight: 12000,
    distance: 1600,
    revenue: 8500,
    status: 'Completed',
    finalOdometer: 127000,
    fuelConsumed: 480
  },
  {
    id: 'TRIP-102',
    source: 'Main Depot (Dallas)',
    destination: 'Retail Center (Houston)',
    vehicleRegNo: 'VAN-02',
    driverLicenseNo: 'DL-44332',
    cargoWeight: 1500,
    distance: 380,
    revenue: 1200,
    status: 'Dispatched',
    finalOdometer: null,
    fuelConsumed: null
  }
];

const DEFAULT_MAINTENANCE = [
  { id: 'MNT-201', vehicleRegNo: 'TRUCK-04', type: 'Engine Overhaul', description: 'Rebuilding cylinder head and replacing gaskets.', date: '2026-07-01', cost: 4200, status: 'Open' },
  { id: 'MNT-202', vehicleRegNo: 'TRUCK-01', type: 'Tire Replacement', description: 'Replaced 4 rear tires.', date: '2026-05-12', cost: 1200, status: 'Closed' }
];

const DEFAULT_FUEL_LOGS = [
  { id: 'FUEL-301', vehicleRegNo: 'TRUCK-01', liters: 480, cost: 840, date: '2026-07-05', tripId: 'TRIP-101' },
  { id: 'FUEL-302', vehicleRegNo: 'VAN-02', liters: 45, cost: 78, date: '2026-07-10', tripId: 'TRIP-102' }
];

const DEFAULT_EXPENSES = [
  { id: 'EXP-401', vehicleRegNo: 'TRUCK-01', type: 'Tolls', cost: 150, date: '2026-07-06', description: 'I-80 Highway tolls' },
  { id: 'EXP-402', vehicleRegNo: 'TRUCK-01', type: 'Maintenance', cost: 1200, date: '2026-05-12', description: 'Tire replacement (linked to MNT-202)' },
  { id: 'EXP-403', vehicleRegNo: 'TRUCK-01', type: 'Fuel', cost: 840, date: '2026-07-05', description: 'Fuel log FUEL-301' },
  { id: 'EXP-404', vehicleRegNo: 'VAN-02', type: 'Fuel', cost: 78, date: '2026-07-10', description: 'Fuel log FUEL-302' }
];

// Document Management Initial Seeds
const DEFAULT_DOCUMENTS = [
  { id: 'DOC-501', vehicleRegNo: 'TRUCK-01', type: 'Registration', name: 'State Cab Card Registration', expiryDate: '2027-06-30', uploadDate: '2026-01-10' },
  { id: 'DOC-502', vehicleRegNo: 'TRUCK-01', type: 'Insurance', name: 'Liability Fleet Insurance Policy', expiryDate: '2026-12-31', uploadDate: '2026-01-15' },
  { id: 'DOC-503', vehicleRegNo: 'VAN-02', type: 'Permit', name: 'DOT Safety Carrier Permit', expiryDate: '2026-08-15', uploadDate: '2026-02-05' }
];

const DEFAULT_EMAIL_LOGS = [
  { id: 'EMAIL-601', driverName: 'Old Driver', driverEmail: 'old.driver@transitops.com', licenseNo: 'DL-00001', dateSent: '2026-07-10', subject: 'Urgent: Your Driving License is EXPIRED' }
];

class TransitOpsDB {
  constructor() {
    this.init();
  }

  init() {
    this.loadTable('users', DEFAULT_USERS);
    this.loadTable('vehicles', DEFAULT_VEHICLES);
    this.loadTable('drivers', DEFAULT_DRIVERS);
    this.loadTable('trips', DEFAULT_TRIPS);
    this.loadTable('maintenance', DEFAULT_MAINTENANCE);
    this.loadTable('fuelLogs', DEFAULT_FUEL_LOGS);
    this.loadTable('expenses', DEFAULT_EXPENSES);
    this.loadTable('documents', DEFAULT_DOCUMENTS);
    this.loadTable('emailLogs', DEFAULT_EMAIL_LOGS);

    this.reconcileStatuses();
  }

  loadTable(key, defaultData) {
    const data = localStorage.getItem(`transitops_${key}`);
    if (!data) {
      localStorage.setItem(`transitops_${key}`, JSON.stringify(defaultData));
      this[key] = defaultData;
    } else {
      try {
        this[key] = JSON.parse(data);
      } catch (e) {
        console.error(`Failed to parse transitops_${key}, resetting to defaults.`, e);
        localStorage.setItem(`transitops_${key}`, JSON.stringify(defaultData));
        this[key] = defaultData;
      }
    }
  }

  saveTable(key) {
    localStorage.setItem(`transitops_${key}`, JSON.stringify(this[key]));
  }

  reconcileStatuses() {
    const activeTrips = this.trips.filter(t => t.status === 'Dispatched');
    const activeMaint = this.maintenance.filter(m => m.status === 'Open');

    this.vehicles.forEach(v => {
      if (v.status === 'Retired') return;

      const inShop = activeMaint.some(m => m.vehicleRegNo.toUpperCase() === v.regNo.toUpperCase());
      const onTrip = activeTrips.some(t => t.vehicleRegNo.toUpperCase() === v.regNo.toUpperCase());

      if (inShop) {
        v.status = 'In Shop';
      } else if (onTrip) {
        v.status = 'On Trip';
      } else {
        if (v.status === 'In Shop' || v.status === 'On Trip') {
          v.status = 'Available';
        }
      }
    });
    this.saveTable('vehicles');

    this.drivers.forEach(d => {
      if (d.status === 'Suspended' || d.status === 'Off Duty') return;

      const onTrip = activeTrips.some(t => t.driverLicenseNo.toUpperCase() === d.licenseNo.toUpperCase());
      if (onTrip) {
        d.status = 'On Trip';
      } else {
        if (d.status === 'On Trip') {
          d.status = 'Available';
        }
      }
    });
    this.saveTable('drivers');
  }

  // AUTHENTICATION
  login(email, password) {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      const sessionUser = { email: user.email, name: user.name, role: user.role };
      sessionStorage.setItem('transitops_session', JSON.stringify(sessionUser));
      return { success: true, user: sessionUser };
    }
    return { success: false, message: 'Invalid email or password.' };
  }

  logout() {
    sessionStorage.removeItem('transitops_session');
  }

  getCurrentUser() {
    const data = sessionStorage.getItem('transitops_session');
    return data ? JSON.parse(data) : null;
  }

  // VEHICLE CRUD
  getVehicles() {
    return this.vehicles;
  }

  addVehicle(vehicle) {
    const reg = vehicle.regNo.trim().toUpperCase();
    if (!reg) throw new Error('Registration number is required.');

    const exists = this.vehicles.some(v => v.regNo.toUpperCase() === reg);
    if (exists) {
      throw new Error(`Vehicle with registration number ${reg} already exists.`);
    }

    const newVehicle = {
      regNo: reg,
      name: vehicle.name.trim(),
      type: vehicle.type,
      maxLoad: parseFloat(vehicle.maxLoad),
      odometer: parseFloat(vehicle.odometer) || 0,
      acquisitionCost: parseFloat(vehicle.acquisitionCost) || 0,
      status: vehicle.status || 'Available',
      totalRevenue: 0
    };

    this.vehicles.push(newVehicle);
    this.saveTable('vehicles');
    this.reconcileStatuses();
    return newVehicle;
  }

  updateVehicle(regNo, updatedData) {
    const index = this.vehicles.findIndex(v => v.regNo.toUpperCase() === regNo.toUpperCase());
    if (index === -1) throw new Error('Vehicle not found.');

    const current = this.vehicles[index];
    this.vehicles[index] = {
      ...current,
      name: updatedData.name.trim(),
      type: updatedData.type,
      maxLoad: parseFloat(updatedData.maxLoad),
      odometer: parseFloat(updatedData.odometer),
      acquisitionCost: parseFloat(updatedData.acquisitionCost),
      status: updatedData.status
    };

    this.saveTable('vehicles');
    this.reconcileStatuses();
    return this.vehicles[index];
  }

  deleteVehicle(regNo) {
    const reg = regNo.toUpperCase();
    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === reg);
    if (vehicle && (vehicle.status === 'On Trip' || vehicle.status === 'In Shop')) {
      throw new Error(`Cannot delete vehicle ${regNo} because its status is ${vehicle.status}.`);
    }

    this.vehicles = this.vehicles.filter(v => v.regNo.toUpperCase() !== reg);
    this.saveTable('vehicles');
    
    // Also remove documents linked to this vehicle
    this.documents = this.documents.filter(d => d.vehicleRegNo.toUpperCase() !== reg);
    this.saveTable('documents');
    return true;
  }

  // DRIVER CRUD
  getDrivers() {
    return this.drivers;
  }

  addDriver(driver) {
    const license = driver.licenseNo.trim().toUpperCase();
    if (!license) throw new Error('License number is required.');

    const exists = this.drivers.some(d => d.licenseNo.toUpperCase() === license);
    if (exists) {
      throw new Error(`Driver with license number ${license} already exists.`);
    }

    const newDriver = {
      name: driver.name.trim(),
      licenseNo: license,
      category: driver.category,
      expiryDate: driver.expiryDate,
      contact: driver.contact.trim(),
      safetyScore: parseInt(driver.safetyScore) || 100,
      status: driver.status || 'Available'
    };

    this.drivers.push(newDriver);
    this.saveTable('drivers');
    this.reconcileStatuses();
    return newDriver;
  }

  updateDriver(licenseNo, updatedData) {
    const index = this.drivers.findIndex(d => d.licenseNo.toUpperCase() === licenseNo.toUpperCase());
    if (index === -1) throw new Error('Driver not found.');

    const current = this.drivers[index];
    this.drivers[index] = {
      ...current,
      name: updatedData.name.trim(),
      category: updatedData.category,
      expiryDate: updatedData.expiryDate,
      contact: updatedData.contact.trim(),
      safetyScore: parseInt(updatedData.safetyScore),
      status: updatedData.status
    };

    this.saveTable('drivers');
    this.reconcileStatuses();
    return this.drivers[index];
  }

  deleteDriver(licenseNo) {
    const license = licenseNo.toUpperCase();
    const driver = this.drivers.find(d => d.licenseNo.toUpperCase() === license);
    if (driver && driver.status === 'On Trip') {
      throw new Error(`Cannot delete driver ${driver.name} while they are On Trip.`);
    }

    this.drivers = this.drivers.filter(d => d.licenseNo.toUpperCase() !== license);
    this.saveTable('drivers');
    return true;
  }

  // TRIP MANAGEMENT
  getTrips() {
    return this.trips;
  }

  createTrip(tripData) {
    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === tripData.vehicleRegNo.toUpperCase());
    const driver = this.drivers.find(d => d.licenseNo.toUpperCase() === tripData.driverLicenseNo.toUpperCase());

    if (!vehicle) throw new Error('Selected vehicle does not exist.');
    if (!driver) throw new Error('Selected driver does not exist.');

    if (vehicle.status === 'Retired' || vehicle.status === 'In Shop') {
      throw new Error(`Vehicle ${vehicle.regNo} is ${vehicle.status} and cannot be dispatched.`);
    }

    if (driver.status === 'Suspended') {
      throw new Error(`Driver ${driver.name} is Suspended and cannot be assigned to trips.`);
    }
    const today = new Date();
    const expiry = new Date(driver.expiryDate);
    if (expiry < today) {
      throw new Error(`Driver ${driver.name} has an expired license (Expired: ${driver.expiryDate}) and cannot be assigned to trips.`);
    }

    if (vehicle.status === 'On Trip') {
      throw new Error(`Vehicle ${vehicle.regNo} is already assigned to an active trip.`);
    }
    if (driver.status === 'On Trip') {
      throw new Error(`Driver ${driver.name} is already assigned to an active trip.`);
    }

    const cargo = parseFloat(tripData.cargoWeight);
    if (cargo > vehicle.maxLoad) {
      throw new Error(`Cargo weight (${cargo} kg) exceeds vehicle maximum capacity (${vehicle.maxLoad} kg).`);
    }

    const tripId = 'TRIP-' + Math.floor(100 + Math.random() * 900);
    const newTrip = {
      id: tripId,
      source: tripData.source.trim(),
      destination: tripData.destination.trim(),
      vehicleRegNo: vehicle.regNo,
      driverLicenseNo: driver.licenseNo,
      cargoWeight: cargo,
      distance: parseFloat(tripData.distance),
      revenue: parseFloat(tripData.revenue) || (cargo * 0.5 + parseFloat(tripData.distance) * 2),
      status: 'Draft',
      finalOdometer: null,
      fuelConsumed: null
    };

    this.trips.push(newTrip);
    this.saveTable('trips');
    return newTrip;
  }

  dispatchTrip(tripId) {
    const trip = this.trips.find(t => t.id === tripId);
    if (!trip) throw new Error('Trip not found.');
    if (trip.status !== 'Draft') throw new Error('Only draft trips can be dispatched.');

    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === trip.vehicleRegNo.toUpperCase());
    const driver = this.drivers.find(d => d.licenseNo.toUpperCase() === trip.driverLicenseNo.toUpperCase());

    if (!vehicle || vehicle.status === 'On Trip' || vehicle.status === 'In Shop' || vehicle.status === 'Retired') {
      throw new Error(`Vehicle ${trip.vehicleRegNo} is not available for dispatch.`);
    }
    if (!driver || driver.status === 'On Trip' || driver.status === 'Suspended') {
      throw new Error(`Driver ${trip.driverLicenseNo} is not available for dispatch.`);
    }
    const today = new Date();
    if (new Date(driver.expiryDate) < today) {
      throw new Error(`Driver ${driver.name} has an expired license.`);
    }

    trip.status = 'Dispatched';
    this.saveTable('trips');
    this.reconcileStatuses();
    return trip;
  }

  completeTrip(tripId, data) {
    const trip = this.trips.find(t => t.id === tripId);
    if (!trip) throw new Error('Trip not found.');
    if (trip.status !== 'Dispatched') throw new Error('Only dispatched trips can be completed.');

    const finalOdo = parseFloat(data.finalOdometer);
    const fuel = parseFloat(data.fuelConsumed);
    const fuelCost = parseFloat(data.fuelCost) || 0;

    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === trip.vehicleRegNo.toUpperCase());
    if (!vehicle) throw new Error('Trip vehicle not found.');

    if (finalOdo <= vehicle.odometer) {
      throw new Error(`Final odometer (${finalOdo} km) must be greater than vehicle's current odometer (${vehicle.odometer} km).`);
    }

    trip.status = 'Completed';
    trip.finalOdometer = finalOdo;
    trip.fuelConsumed = fuel;

    vehicle.odometer = finalOdo;
    vehicle.totalRevenue = (vehicle.totalRevenue || 0) + (trip.revenue || 0);

    this.saveTable('trips');
    this.saveTable('vehicles');

    if (fuel > 0) {
      this.addFuelLog({
        vehicleRegNo: trip.vehicleRegNo,
        liters: fuel,
        cost: fuelCost,
        date: new Date().toISOString().split('T')[0],
        tripId: trip.id
      });
    }

    this.reconcileStatuses();
    return trip;
  }

  cancelTrip(tripId) {
    const trip = this.trips.find(t => t.id === tripId);
    if (!trip) throw new Error('Trip not found.');
    if (trip.status !== 'Draft' && trip.status !== 'Dispatched') {
      throw new Error('Completed or already cancelled trips cannot be cancelled.');
    }

    trip.status = 'Cancelled';
    this.saveTable('trips');
    this.reconcileStatuses();
    return trip;
  }

  // MAINTENANCE
  getMaintenanceLogs() {
    return this.maintenance;
  }

  addMaintenanceLog(log) {
    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === log.vehicleRegNo.toUpperCase());
    if (!vehicle) throw new Error('Vehicle not found.');
    if (vehicle.status === 'Retired') throw new Error('Cannot log maintenance on a retired vehicle.');
    if (vehicle.status === 'On Trip') throw new Error('Vehicle is currently on a trip. Complete or cancel the trip first.');

    const mntId = 'MNT-' + Math.floor(200 + Math.random() * 900);
    const newLog = {
      id: mntId,
      vehicleRegNo: vehicle.regNo,
      type: log.type,
      description: log.description,
      date: log.date || new Date().toISOString().split('T')[0],
      cost: parseFloat(log.cost) || 0,
      status: 'Open'
    };

    this.maintenance.push(newLog);
    this.saveTable('maintenance');
    this.reconcileStatuses();
    return newLog;
  }

  closeMaintenanceLog(id) {
    const log = this.maintenance.find(m => m.id === id);
    if (!log) throw new Error('Maintenance log not found.');
    if (log.status === 'Closed') throw new Error('Maintenance log is already closed.');

    log.status = 'Closed';
    this.saveTable('maintenance');

    this.addExpense({
      vehicleRegNo: log.vehicleRegNo,
      type: 'Maintenance',
      cost: log.cost,
      date: log.date,
      description: `Closed maintenance log ${log.id}: ${log.type}`
    });

    this.reconcileStatuses();
    return log;
  }

  // FUEL & EXPENSES
  getFuelLogs() {
    return this.fuelLogs;
  }

  addFuelLog(log) {
    const fuelId = 'FUEL-' + Math.floor(300 + Math.random() * 900);
    const newLog = {
      id: fuelId,
      vehicleRegNo: log.vehicleRegNo.toUpperCase(),
      liters: parseFloat(log.liters),
      cost: parseFloat(log.cost),
      date: log.date || new Date().toISOString().split('T')[0],
      tripId: log.tripId || null
    };

    this.fuelLogs.push(newLog);
    this.saveTable('fuelLogs');

    this.addExpense({
      vehicleRegNo: newLog.vehicleRegNo,
      type: 'Fuel',
      cost: newLog.cost,
      date: newLog.date,
      description: `Fuel Purchase: ${newLog.liters} Liters (Log: ${newLog.id})`
    });

    return newLog;
  }

  getExpenses() {
    return this.expenses;
  }

  addExpense(expense) {
    const expId = 'EXP-' + Math.floor(400 + Math.random() * 900);
    const newExpense = {
      id: expId,
      vehicleRegNo: expense.vehicleRegNo.toUpperCase(),
      type: expense.type,
      cost: parseFloat(expense.cost),
      date: expense.date || new Date().toISOString().split('T')[0],
      description: expense.description || ''
    };

    this.expenses.push(newExpense);
    this.saveTable('expenses');
    return newExpense;
  }

  // VEHICLE DOCUMENT MANAGEMENT
  getVehicleDocuments(regNo) {
    return this.documents.filter(d => d.vehicleRegNo.toUpperCase() === regNo.toUpperCase());
  }

  addVehicleDocument(regNo, doc) {
    const vehicle = this.vehicles.find(v => v.regNo.toUpperCase() === regNo.toUpperCase());
    if (!vehicle) throw new Error('Vehicle not found.');

    const docId = 'DOC-' + Math.floor(500 + Math.random() * 500);
    const newDoc = {
      id: docId,
      vehicleRegNo: vehicle.regNo,
      type: doc.type,
      name: doc.name.trim(),
      expiryDate: doc.expiryDate,
      uploadDate: new Date().toISOString().split('T')[0]
    };

    this.documents.push(newDoc);
    this.saveTable('documents');
    return newDoc;
  }

  deleteVehicleDocument(docId) {
    this.documents = this.documents.filter(d => d.id !== docId);
    this.saveTable('documents');
    return true;
  }

  // SIMULATED EMAIL REMINDERS
  getEmailLogs() {
    return this.emailLogs;
  }

  sendEmailReminder(licenseNo) {
    const driver = this.drivers.find(d => d.licenseNo.toUpperCase() === licenseNo.toUpperCase());
    if (!driver) throw new Error('Driver not found.');

    const driverEmail = `${driver.name.toLowerCase().replace(' ', '.')}@transitops.com`;
    const today = new Date();
    const expiry = new Date(driver.expiryDate);
    const isExpired = expiry < today;

    const emailId = 'EMAIL-' + Math.floor(600 + Math.random() * 400);
    const newEmail = {
      id: emailId,
      driverName: driver.name,
      driverEmail: driverEmail,
      licenseNo: driver.licenseNo,
      dateSent: today.toISOString().split('T')[0],
      subject: isExpired 
        ? `Urgent: Your Driving License ${driver.licenseNo} is EXPIRED`
        : `Reminder: Driving License Renewal Required for ${driver.licenseNo}`
    };

    this.emailLogs.unshift(newEmail); // Add to top of list
    this.saveTable('emailLogs');
    return { 
      success: true, 
      email: newEmail, 
      message: `License renewal email reminder successfully delivered to ${driver.name} (${driverEmail}) regarding license ${driver.licenseNo}.` 
    };
  }

  // FINANCIALS
  getVehicleFinancials() {
    return this.vehicles.map(v => {
      const closedMaint = this.maintenance.filter(m => m.vehicleRegNo.toUpperCase() === v.regNo.toUpperCase() && m.status === 'Closed');
      const maintenanceCost = closedMaint.reduce((sum, m) => sum + m.cost, 0);

      const vehicleFuelLogs = this.fuelLogs.filter(f => f.vehicleRegNo.toUpperCase() === v.regNo.toUpperCase());
      const fuelCost = vehicleFuelLogs.reduce((sum, f) => sum + f.cost, 0);
      const fuelLiters = vehicleFuelLogs.reduce((sum, f) => sum + f.liters, 0);

      const totalCost = fuelCost + maintenanceCost;
      
      const completedTrips = this.trips.filter(t => t.vehicleRegNo.toUpperCase() === v.regNo.toUpperCase() && t.status === 'Completed');
      const revenue = completedTrips.reduce((sum, t) => sum + (t.revenue || 0), 0);

      const acquisition = v.acquisitionCost || 1;
      const roiVal = (revenue - totalCost) / acquisition;
      const roi = (roiVal * 100).toFixed(1);

      const totalDistance = completedTrips.reduce((sum, t) => sum + t.distance, 0);
      const efficiency = fuelLiters > 0 ? (totalDistance / fuelLiters).toFixed(2) : '0.00';

      return {
        ...v,
        revenue,
        maintenanceCost,
        fuelCost,
        totalCost,
        roi,
        efficiency,
        totalDistance
      };
    });
  }

  getDashboardStats() {
    const totalVehicles = this.vehicles.length;
    const activeVehicles = this.vehicles.filter(v => v.status === 'On Trip').length;
    const availableVehicles = this.vehicles.filter(v => v.status === 'Available').length;
    const maintenanceVehicles = this.vehicles.filter(v => v.status === 'In Shop').length;

    const activeTrips = this.trips.filter(t => t.status === 'Dispatched').length;
    const pendingTrips = this.trips.filter(t => t.status === 'Draft').length;

    const driversOnDuty = this.drivers.filter(d => d.status === 'On Trip').length;

    const utilization = totalVehicles > 0 ? ((activeVehicles / totalVehicles) * 100).toFixed(1) : 0;

    const financials = this.getVehicleFinancials();
    const validEfficiencies = financials.filter(f => parseFloat(f.efficiency) > 0);
    const avgEfficiency = validEfficiencies.length > 0 
      ? (validEfficiencies.reduce((sum, f) => sum + parseFloat(f.efficiency), 0) / validEfficiencies.length).toFixed(2)
      : '0.00';

    const licenseAlerts = [];
    const today = new Date();
    const warningThreshold = 30 * 24 * 60 * 60 * 1000;

    this.drivers.forEach(d => {
      const expiry = new Date(d.expiryDate);
      const timeDiff = expiry.getTime() - today.getTime();
      if (timeDiff <= 0) {
        licenseAlerts.push({ driver: d.name, licenseNo: d.licenseNo, status: 'EXPIRED', date: d.expiryDate });
      } else if (timeDiff <= warningThreshold) {
        licenseAlerts.push({ driver: d.name, licenseNo: d.licenseNo, status: 'EXPIRING_SOON', date: d.expiryDate });
      }
    });

    return {
      activeVehicles,
      availableVehicles,
      maintenanceVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      utilization,
      avgEfficiency,
      licenseAlerts
    };
  }
}

export const db = new TransitOpsDB();
export default db;
