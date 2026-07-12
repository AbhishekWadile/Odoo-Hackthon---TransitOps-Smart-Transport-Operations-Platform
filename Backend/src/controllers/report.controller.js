const pool = require('../config/database');

const ReportController = {
  async getDashboardKPIs(req, res, next) {
    try {
      const { type, status, region } = req.query;

      // Build Vehicle filter
      let vehicleWhere = "status != 'Retired'";
      const vehicleParams = [];
      if (type) {
        vehicleWhere += " AND type = ?";
        vehicleParams.push(type);
      }
      if (region) {
        vehicleWhere += " AND region = ?";
        vehicleParams.push(region);
      }
      if (status) {
        vehicleWhere += " AND status = ?";
        vehicleParams.push(status);
      }

      // Query vehicles counts
      const [vehicleRows] = await pool.query(
        `SELECT status, COUNT(*) as count FROM vehicles WHERE ${vehicleWhere} GROUP BY status`,
        vehicleParams
      );

      let activeVehicles = 0;
      let availableVehicles = 0;
      let inShopVehicles = 0;

      vehicleRows.forEach(row => {
        if (row.status === 'On Trip') activeVehicles = row.count;
        else if (row.status === 'Available') availableVehicles = row.count;
        else if (row.status === 'In Shop') inShopVehicles = row.count;
      });

      const totalVehicles = activeVehicles + availableVehicles + inShopVehicles;
      const fleetUtilization = totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0;

      // Build Trip filter (joining vehicles to filter by type/region)
      let tripWhere = "1=1";
      const tripParams = [];
      if (type) {
        tripWhere += " AND v.type = ?";
        tripParams.push(type);
      }
      if (region) {
        tripWhere += " AND v.region = ?";
        tripParams.push(region);
      }

      const [tripRows] = await pool.query(
        `SELECT t.status, COUNT(*) as count 
         FROM trips t 
         JOIN vehicles v ON t.vehicle_id = v.id 
         WHERE ${tripWhere} 
         GROUP BY t.status`,
        tripParams
      );

      let activeTrips = 0;
      let pendingTrips = 0;

      tripRows.forEach(row => {
        if (row.status === 'Dispatched') activeTrips = row.count;
        else if (row.status === 'Draft') pendingTrips = row.count;
      });

      // Drivers On Duty (status = 'Available' or 'On Trip')
      let driverWhere = "d.status IN ('Available', 'On Trip')";
      const driverParams = [];
      let driverJoin = "";
      
      if (type || region) {
        driverJoin = `
          LEFT JOIN trips t ON t.driver_id = d.id AND t.status = 'Dispatched'
          LEFT JOIN vehicles v ON t.vehicle_id = v.id
        `;
        if (type) {
          driverWhere += " AND v.type = ?";
          driverParams.push(type);
        }
        if (region) {
          driverWhere += " AND v.region = ?";
          driverParams.push(region);
        }
      }

      const [driverRows] = await pool.query(
        `SELECT COUNT(DISTINCT d.id) as count 
         FROM drivers d 
         ${driverJoin}
         WHERE ${driverWhere}`,
        driverParams
      );
      const driversOnDuty = driverRows[0] ? driverRows[0].count : 0;

      res.json({
        activeVehicles,
        availableVehicles,
        inShopVehicles,
        activeTrips,
        pendingTrips,
        driversOnDuty,
        fleetUtilization
      });
    } catch (error) {
      next(error);
    }
  },

  async getAnalytics(req, res, next) {
    try {
      const query = `
        SELECT 
          v.id,
          v.registration_number,
          v.name,
          v.type,
          v.region,
          v.acquisition_cost,
          v.odometer,
          v.status,
          COALESCE((SELECT SUM(revenue) FROM trips WHERE vehicle_id = v.id AND status = 'Completed'), 0) as total_revenue,
          COALESCE((SELECT SUM(planned_distance) FROM trips WHERE vehicle_id = v.id AND status = 'Completed'), 0) as total_distance_completed,
          COALESCE((SELECT SUM(fuel_consumed) FROM trips WHERE vehicle_id = v.id AND status = 'Completed'), 0) as total_fuel_consumed,
          (
            SELECT COALESCE(SUM(cost), 0) 
            FROM fuel_logs 
            WHERE vehicle_id = v.id
          ) as total_fuel_cost,
          (
            SELECT COALESCE(SUM(cost), 0) 
            FROM maintenance_logs 
            WHERE vehicle_id = v.id
          ) as total_maintenance_cost,
          (
            SELECT COALESCE(SUM(amount), 0) 
            FROM expenses 
            WHERE vehicle_id = v.id AND type NOT IN ('Fuel', 'Maintenance')
          ) as total_other_expenses
        FROM vehicles v
        WHERE v.status != 'Retired'
        GROUP BY v.id
      `;

      const [rows] = await pool.query(query);

      const analytics = rows.map(row => {
        const acquisition = parseFloat(row.acquisition_cost);
        const fuelCost = parseFloat(row.total_fuel_cost);
        const maintCost = parseFloat(row.total_maintenance_cost);
        const otherCost = parseFloat(row.total_other_expenses);
        const revenue = parseFloat(row.total_revenue);
        const distance = parseFloat(row.total_distance_completed);
        const fuelLiters = parseFloat(row.total_fuel_consumed);

        const totalOperationalCost = fuelCost + maintCost + otherCost;
        
        let fuelEfficiency = 0;
        if (fuelLiters > 0) {
          fuelEfficiency = distance / fuelLiters;
        }

        let roi = 0;
        if (acquisition > 0) {
          roi = (revenue - (maintCost + fuelCost)) / acquisition;
        }

        return {
          id: row.id,
          registration_number: row.registration_number,
          name: row.name,
          type: row.type,
          region: row.region,
          acquisition_cost: acquisition,
          odometer: parseFloat(row.odometer),
          status: row.status,
          total_revenue: revenue,
          total_fuel_cost: fuelCost,
          total_maintenance_cost: maintCost,
          total_other_expenses: otherCost,
          total_operational_cost: totalOperationalCost,
          fuel_efficiency: parseFloat(fuelEfficiency.toFixed(2)),
          roi: parseFloat(roi.toFixed(4))
        };
      });

      res.json(analytics);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = ReportController;
