/**
 * store.js - Database and Business Rules Engine for TransitOps (API Adapter Version)
 * Maps frontend models to Node.js/MySQL API endpoints and handles field translation.
 */

// Helper to check for active sessions
function getToken() {
  return localStorage.getItem('transitops_token') || sessionStorage.getItem('transitops_token') || '';
}

// Unified API Caller
async function apiCall(endpoint, method = 'GET', body = null) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(endpoint, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API Request failed');
  }

  return data;
}

class TransitOpsDB {
  constructor() {
    this.cachedVehicles = [];
    this.cachedDrivers = [];
    
    // Maintain mock storage for documents and email logs (simulated local bonus features)
    this.loadMockTable('documents', []);
    this.loadMockTable('emailLogs', [
      { id: 'EMAIL-601', driverName: 'Old Driver', driverEmail: 'old.driver@transitops.com', licenseNo: 'DL-00001', dateSent: '2026-07-10', subject: 'Urgent: Your Driving License is EXPIRED' }
    ]);
  }

  loadMockTable(key, defaultData) {
    const data = localStorage.getItem(`transitops_${key}`);
    if (!data) {
      localStorage.setItem(`transitops_${key}`, JSON.stringify(defaultData));
      this[key] = defaultData;
    } else {
      try {
        this[key] = JSON.parse(data);
      } catch (e) {
        this[key] = defaultData;
      }
    }
  }

  saveMockTable(key) {
    localStorage.setItem(`transitops_${key}`, JSON.stringify(this[key]));
  }

  // FIELD MAPPER HELPERS
  mapVehicleFromDb(v) {
    return {
      id: v.id,
      regNo: v.registration_number,
      name: v.name,
      type: v.type,
      maxLoad: parseFloat(v.max_load_capacity),
      odometer: parseFloat(v.odometer),
      acquisitionCost: parseFloat(v.acquisition_cost),
      status: v.status,
      region: v.region
    };
  }

  mapDriverFromDb(d) {
    return {
      id: d.id,
      name: d.name,
      licenseNo: d.license_number,
      category: d.license_category,
      expiryDate: d.license_expiry_date.split('T')[0],
      contact: d.contact_number,
      safetyScore: parseFloat(d.safety_score),
      status: d.status
    };
  }

  mapTripFromDb(t, vehicles, drivers) {
    const veh = vehicles.find(v => v.id === t.vehicle_id);
    const drv = drivers.find(d => d.id === t.driver_id);
    return {
      id: t.id,
      source: t.source,
      destination: t.destination,
      vehicleRegNo: veh ? veh.regNo : `ID-${t.vehicle_id}`,
      driverLicenseNo: drv ? drv.licenseNo : `ID-${t.driver_id}`,
      driverName: drv ? drv.name : '—',
      vehicleName: veh ? veh.name : '—',
      vehicle_id: t.vehicle_id,
      driver_id: t.driver_id,
      cargoWeight: parseFloat(t.cargo_weight),
      distance: parseFloat(t.planned_distance),
      revenue: parseFloat(t.revenue),
      status: t.status,
      finalOdometer: t.final_odometer ? parseFloat(t.final_odometer) : null,
      fuelConsumed: t.fuel_consumed ? parseFloat(t.fuel_consumed) : null
    };
  }

  mapMaintenanceFromDb(m, vehicles) {
    const veh = vehicles.find(v => v.id === m.vehicle_id);
    return {
      id: m.id,
      vehicleRegNo: veh ? veh.regNo : `ID-${m.vehicle_id}`,
      vehicle_id: m.vehicle_id,
      description: m.description,
      cost: parseFloat(m.cost),
      date: m.start_date.split('T')[0],
      endDate: m.end_date ? m.end_date.split('T')[0] : null,
      status: m.status === 'Active' ? 'Open' : 'Closed'
    };
  }

  mapFuelLogFromDb(f, vehicles) {
    const veh = vehicles.find(v => v.id === f.vehicle_id);
    return {
      id: f.id,
      vehicleRegNo: veh ? veh.regNo : `ID-${f.vehicle_id}`,
      liters: parseFloat(f.liters),
      cost: parseFloat(f.cost),
      date: f.date.split('T')[0]
    };
  }

  mapExpenseFromDb(e, vehicles) {
    const veh = vehicles.find(v => v.id === e.vehicle_id);
    return {
      id: e.id,
      vehicleRegNo: veh ? veh.regNo : `ID-${e.vehicle_id}`,
      type: e.type,
      cost: parseFloat(e.amount),
      date: e.date.split('T')[0],
      description: e.description
    };
  }

  // UTILITY LOOKUPS
  async getDbVehicleId(regNo) {
    if (!this.cachedVehicles.length) {
      await this.getVehicles();
    }
    const veh = this.cachedVehicles.find(v => v.regNo.toUpperCase() === regNo.toUpperCase());
    if (!veh) throw new Error(`Vehicle ${regNo} not found in database.`);
    return veh.id;
  }

  async getDbDriverId(licenseNo) {
    if (!this.cachedDrivers.length) {
      await this.getDrivers();
    }
    const drv = this.cachedDrivers.find(d => d.licenseNo.toUpperCase() === licenseNo.toUpperCase());
    if (!drv) throw new Error(`Driver ${licenseNo} not found in database.`);
    return drv.id;
  }

  // AUTHENTICATION
  async login(email, password, role) {
    try {
      const data = await apiCall('/api/auth/login', 'POST', { email, password, role });
      
      // Save Token and Session info
      localStorage.setItem('transitops_token', data.token);
      sessionStorage.setItem('transitops_token', data.token);
      
      const sessionUser = {
        email: data.user.email,
        name: data.user.name,
        role: data.user.role
      };
      sessionStorage.setItem('transitops_session', JSON.stringify(sessionUser));
      
      return { success: true, user: sessionUser };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async register(name, email, password, role) {
    try {
      await apiCall('/api/auth/register', 'POST', { name, email, password, role });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }


  logout() {
    localStorage.removeItem('transitops_token');
    sessionStorage.removeItem('transitops_token');
    sessionStorage.removeItem('transitops_session');
  }

  getCurrentUser() {
    const data = sessionStorage.getItem('transitops_session');
    return data ? JSON.parse(data) : null;
  }

  // VEHICLE CRUD
  async getVehicles() {
    const list = await apiCall('/api/vehicles');
    this.cachedVehicles = list.map(this.mapVehicleFromDb);
    return this.cachedVehicles;
  }

  async addVehicle(vehicle) {
    const body = {
      registration_number: vehicle.regNo.trim().toUpperCase(),
      name: vehicle.name.trim(),
      type: vehicle.type,
      max_load_capacity: parseFloat(vehicle.maxLoad),
      odometer: parseFloat(vehicle.odometer) || 0,
      acquisition_cost: parseFloat(vehicle.acquisitionCost) || 0,
      status: vehicle.status || 'Available',
      region: vehicle.region || 'Midwest'
    };
    const created = await apiCall('/api/vehicles', 'POST', body);
    return this.mapVehicleFromDb(created);
  }

  async updateVehicle(regNo, updatedData) {
    const id = await this.getDbVehicleId(regNo);
    const body = {
      registration_number: updatedData.regNo.trim().toUpperCase(),
      name: updatedData.name.trim(),
      type: updatedData.type,
      max_load_capacity: parseFloat(updatedData.maxLoad),
      odometer: parseFloat(updatedData.odometer),
      acquisition_cost: parseFloat(updatedData.acquisitionCost),
      status: updatedData.status,
      region: updatedData.region
    };
    const updated = await apiCall(`/api/vehicles/${id}`, 'PUT', body);
    return this.mapVehicleFromDb(updated);
  }

  async deleteVehicle(regNo) {
    const id = await this.getDbVehicleId(regNo);
    await apiCall(`/api/vehicles/${id}`, 'DELETE');
    
    // Remove local mock documents linked to it
    this.documents = this.documents.filter(d => d.vehicleRegNo.toUpperCase() !== regNo.toUpperCase());
    this.saveMockTable('documents');
    return true;
  }

  // DRIVER CRUD
  async getDrivers() {
    const list = await apiCall('/api/drivers');
    this.cachedDrivers = list.map(this.mapDriverFromDb);
    return this.cachedDrivers;
  }

  async addDriver(driver) {
    const body = {
      name: driver.name.trim(),
      license_number: driver.licenseNo.trim().toUpperCase(),
      license_category: driver.category,
      license_expiry_date: driver.expiryDate,
      contact_number: driver.contact.trim(),
      safety_score: parseFloat(driver.safetyScore) || 100,
      status: driver.status || 'Available'
    };
    const created = await apiCall('/api/drivers', 'POST', body);
    return this.mapDriverFromDb(created);
  }

  async updateDriver(licenseNo, updatedData) {
    const id = await this.getDbDriverId(licenseNo);
    const body = {
      name: updatedData.name.trim(),
      license_number: updatedData.licenseNo.trim().toUpperCase(),
      license_category: updatedData.category,
      license_expiry_date: updatedData.expiryDate,
      contact_number: updatedData.contact.trim(),
      safety_score: parseFloat(updatedData.safetyScore),
      status: updatedData.status
    };
    const updated = await apiCall(`/api/drivers/${id}`, 'PUT', body);
    return this.mapDriverFromDb(updated);
  }

  async deleteDriver(licenseNo) {
    const id = await this.getDbDriverId(licenseNo);
    await apiCall(`/api/drivers/${id}`, 'DELETE');
    return true;
  }

  // TRIP MANAGEMENT
  async getTrips() {
    const list = await apiCall('/api/trips');
    
    // Ensure we have resolved caches for names mapping
    if (!this.cachedVehicles.length) await this.getVehicles();
    if (!this.cachedDrivers.length) await this.getDrivers();

    return list.map(t => this.mapTripFromDb(t, this.cachedVehicles, this.cachedDrivers));
  }

  async createTrip(tripData) {
    const vehicleId = await this.getDbVehicleId(tripData.vehicleRegNo);
    const driverId = await this.getDbDriverId(tripData.driverLicenseNo);

    const body = {
      source: tripData.source.trim(),
      destination: tripData.destination.trim(),
      vehicle_id: vehicleId,
      driver_id: driverId,
      cargo_weight: parseFloat(tripData.cargoWeight),
      planned_distance: parseFloat(tripData.distance),
      revenue: parseFloat(tripData.revenue) || 0
    };

    const created = await apiCall('/api/trips', 'POST', body);
    return this.mapTripFromDb(created, this.cachedVehicles, this.cachedDrivers);
  }

  async dispatchTrip(tripId) {
    await apiCall(`/api/trips/${tripId}/dispatch`, 'POST');
    return true;
  }

  async completeTrip(tripId, data) {
    const body = {
      final_odometer: parseFloat(data.finalOdometer),
      fuel_consumed: parseFloat(data.fuelConsumed)
    };
    await apiCall(`/api/trips/${tripId}/complete`, 'POST', body);
    return true;
  }

  async cancelTrip(tripId) {
    await apiCall(`/api/trips/${tripId}/cancel`, 'POST');
    return true;
  }

  // MAINTENANCE
  async getMaintenanceLogs() {
    const list = await apiCall('/api/maintenance');
    if (!this.cachedVehicles.length) await this.getVehicles();
    return list.map(m => this.mapMaintenanceFromDb(m, this.cachedVehicles));
  }

  async addMaintenanceLog(log) {
    const vehicleId = await this.getDbVehicleId(log.vehicleRegNo);
    const body = {
      vehicle_id: vehicleId,
      description: log.description,
      cost: parseFloat(log.cost) || 0,
      start_date: log.date
    };
    const created = await apiCall('/api/maintenance', 'POST', body);
    return this.mapMaintenanceFromDb(created, this.cachedVehicles);
  }

  async closeMaintenanceLog(id) {
    // Fetch maintenance log cost to close it with backend cost parameter
    const list = await apiCall('/api/maintenance');
    const item = list.find(m => m.id === id);
    const cost = item ? parseFloat(item.cost) : 0;
    
    await apiCall(`/api/maintenance/${id}/close`, 'POST', { cost });
    return true;
  }

  // FUEL & EXPENSES
  async getFuelLogs() {
    const list = await apiCall('/api/expenses/fuel');
    if (!this.cachedVehicles.length) await this.getVehicles();
    return list.map(f => this.mapFuelLogFromDb(f, this.cachedVehicles));
  }

  async addFuelLog(log) {
    const vehicleId = await this.getDbVehicleId(log.vehicleRegNo);
    const body = {
      vehicle_id: vehicleId,
      liters: parseFloat(log.liters),
      cost: parseFloat(log.cost),
      date: log.date
    };
    await apiCall('/api/expenses/fuel', 'POST', body);
    return true;
  }

  async getExpenses() {
    const list = await apiCall('/api/expenses/other');
    if (!this.cachedVehicles.length) await this.getVehicles();
    return list.map(e => this.mapExpenseFromDb(e, this.cachedVehicles));
  }

  async addExpense(expense) {
    const vehicleId = await this.getDbVehicleId(expense.vehicleRegNo);
    const body = {
      vehicle_id: vehicleId,
      type: expense.type,
      amount: parseFloat(expense.cost),
      date: expense.date,
      description: expense.description
    };
    await apiCall('/api/expenses/other', 'POST', body);
    return true;
  }

  // VEHICLE DOCUMENT MANAGEMENT (Mock localStorage)
  getVehicleDocuments(regNo) {
    return this.documents.filter(d => d.vehicleRegNo.toUpperCase() === regNo.toUpperCase());
  }

  addVehicleDocument(regNo, doc) {
    const docId = 'DOC-' + Math.floor(500 + Math.random() * 500);
    const newDoc = {
      id: docId,
      vehicleRegNo: regNo.toUpperCase(),
      type: doc.type,
      name: doc.name.trim(),
      expiryDate: doc.expiryDate,
      uploadDate: new Date().toISOString().split('T')[0]
    };
    this.documents.push(newDoc);
    this.saveMockTable('documents');
    return newDoc;
  }

  deleteVehicleDocument(docId) {
    this.documents = this.documents.filter(d => d.id !== docId);
    this.saveMockTable('documents');
    return true;
  }

  // SIMULATED EMAIL REMINDERS (Mock localStorage)
  getEmailLogs() {
    return this.emailLogs;
  }

  sendEmailReminder(licenseNo) {
    const driver = this.cachedDrivers.find(d => d.licenseNo.toUpperCase() === licenseNo.toUpperCase());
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

    this.emailLogs.unshift(newEmail);
    this.saveMockTable('emailLogs');
    return { 
      success: true, 
      email: newEmail, 
      message: `License renewal email reminder successfully delivered to ${driver.name} (${driverEmail}) regarding license ${driver.licenseNo}.` 
    };
  }

  // FINANCIALS
  async getVehicleFinancials() {
    const list = await apiCall('/api/reports/analytics');
    return list.map(v => {
      const roiPercent = (v.roi * 100).toFixed(1);
      return {
        regNo: v.registration_number,
        name: v.name,
        type: v.type,
        odometer: parseFloat(v.odometer),
        acquisitionCost: parseFloat(v.acquisition_cost),
        status: v.status,
        revenue: parseFloat(v.total_revenue),
        maintenanceCost: parseFloat(v.total_maintenance_cost),
        fuelCost: parseFloat(v.total_fuel_cost),
        totalCost: parseFloat(v.total_operational_cost),
        roi: roiPercent,
        efficiency: parseFloat(v.fuel_efficiency).toFixed(2),
        totalDistance: parseFloat(v.total_distance_completed)
      };
    });
  }

  async getDashboardStats() {
    const kpis = await apiCall('/api/reports/dashboard');
    const analytics = await apiCall('/api/reports/analytics');
    
    // Average efficiency computation
    const validEfficiencies = analytics.filter(f => parseFloat(f.fuel_efficiency) > 0);
    const avgEfficiency = validEfficiencies.length > 0 
      ? (validEfficiencies.reduce((sum, f) => sum + parseFloat(f.fuel_efficiency), 0) / validEfficiencies.length).toFixed(2)
      : '0.00';

    // License alerts mapping from expiring drivers
    const expiring = await apiCall('/api/drivers?expiring=true');
    const licenseAlerts = expiring.map(d => {
      const today = new Date();
      const expiry = new Date(d.license_expiry_date);
      const isExpired = expiry < today;
      return {
        driver: d.name,
        licenseNo: d.license_number,
        status: isExpired ? 'EXPIRED' : 'EXPIRING_SOON',
        date: d.license_expiry_date.split('T')[0]
      };
    });

    return {
      activeVehicles: kpis.activeVehicles,
      availableVehicles: kpis.availableVehicles,
      maintenanceVehicles: kpis.inShopVehicles,
      activeTrips: kpis.activeTrips,
      pendingTrips: kpis.pendingTrips,
      driversOnDuty: kpis.driversOnDuty,
      utilization: parseFloat(kpis.fleetUtilization).toFixed(1),
      avgEfficiency,
      licenseAlerts
    };
  }
}

export const db = new TransitOpsDB();
export default db;
