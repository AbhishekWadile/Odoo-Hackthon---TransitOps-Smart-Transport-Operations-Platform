import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { 
  Truck, 
  CheckCircle2, 
  Wrench, 
  Route, 
  Clock, 
  Percent, 
  Users,
  Search,
  Filter
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  // Filters State
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterRegion, setFilterRegion] = useState('All');

  // Completion modal state
  const [completionTrip, setCompletionTrip] = useState(null);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [odoError, setOdoError] = useState('');

  const loadData = async () => {
    try {
      const statsData = await db.getDashboardStats();
      const tripsData = await db.getTrips();
      const vehiclesData = await db.getVehicles();
      const driversData = await db.getDrivers();

      setStats(statsData);
      setTrips(tripsData);
      setVehicles(vehiclesData);
      setDrivers(driversData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!stats) return <div className="text-slate-400">Loading metrics...</div>;

  // 1. Calculate stats dynamically based on database
  const totalVehicles = vehicles.length;
  const countAvailable = vehicles.filter(v => v.status === 'Available').length;
  const countOnTrip = vehicles.filter(v => v.status === 'On Trip').length;
  const countInShop = vehicles.filter(v => v.status === 'In Shop').length;
  const countRetired = vehicles.filter(v => v.status === 'Retired').length;

  const countActiveTrips = trips.filter(t => t.status === 'Dispatched' || t.status === 'On Trip').length;
  const countPendingTrips = trips.filter(t => t.status === 'Draft' || t.status === 'Pending').length;
  const countDriversOnDuty = drivers.filter(d => d.status !== 'Off Duty').length;

  const utilizationRate = totalVehicles > 0 ? Math.round(((countOnTrip + countInShop) / totalVehicles) * 100) : 81;

  // 2. Filter logic for recent trips table
  const filteredTrips = trips.filter(t => {
    // Filter by vehicle type
    if (filterType !== 'All') {
      const veh = vehicles.find(v => v.regNo === t.vehicleRegNo);
      if (!veh || !veh.type.toLowerCase().includes(filterType.toLowerCase())) {
        return false;
      }
    }
    // Filter by status
    if (filterStatus !== 'All') {
      if (filterStatus === 'Dispatched') {
        if (t.status !== 'Dispatched' && t.status !== 'On Trip') {
          return false;
        }
      } else if (t.status !== filterStatus) {
        return false;
      }
    }
    // Filter by region (matching source or destination depots)
    if (filterRegion !== 'All') {
      const regionLower = filterRegion.toLowerCase();
      const inSource = t.source && t.source.toLowerCase().includes(regionLower);
      const inDest = t.destination && t.destination.toLowerCase().includes(regionLower);
      if (!inSource && !inDest) {
        return false;
      }
    }
    return true;
  });

  // Mock ETAs to match mockup
  const getEtaForTrip = (tripId, status) => {
    if (status === 'On Trip' || status === 'Dispatched') {
      return tripId === 'TR-001' || tripId === 1 ? '45 min' : '1h 10m';
    }
    if (status === 'Completed') return '—';
    if (status === 'Draft') return 'Awaiting vehicle';
    return 'Pending';
  };

  // Progress percentages for Vehicle Status Chart
  const availPct = totalVehicles > 0 ? Math.round((countAvailable / totalVehicles) * 100) : 60;
  const tripPct = totalVehicles > 0 ? Math.round((countOnTrip / totalVehicles) * 100) : 25;
  const shopPct = totalVehicles > 0 ? Math.round((countInShop / totalVehicles) * 100) : 10;
  const retirePct = totalVehicles > 0 ? Math.round((countRetired / totalVehicles) * 100) : 5;

  const handleOpenCompletion = (trip) => {
    // Find matching database vehicle odometer
    const startOdo = trip.startingOdometer || 0;
    setCompletionTrip({
      id: trip.id,
      tripId: trip.tripId,
      vehicleRegNo: trip.vehicleRegNo,
      currentOdometer: startOdo,
      vehicleOdometer: startOdo
    });
    setFinalOdo('');
    setFuelConsumed('');
    setFuelCost('');
    setOdoError('');
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!completionTrip) return;
    
    const odoNum = parseFloat(finalOdo);
    const fuelNum = parseFloat(fuelConsumed);
    const costNum = parseFloat(fuelCost);
    
    if (odoNum <= completionTrip.currentOdometer) {
      setOdoError(`Final odometer must exceed starting odometer (${completionTrip.currentOdometer} km)`);
      return;
    }

    try {
      await db.completeTrip(completionTrip.id, {
        finalOdometer: odoNum,
        fuelConsumed: fuelNum,
        fuelCost: costNum
      });
      
      setCompletionTrip(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const canComplete = user && (user.role === 'Fleet Manager' || user.role === 'Dispatcher');

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. FILTERS AREA */}
      <div className="flex flex-col gap-2 p-1.5">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Filters</span>
        <div className="flex flex-wrap items-center gap-4">
          
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer pr-8 appearance-none font-semibold min-w-[160px]"
            >
              <option value="All">Vehicle Type: All</option>
              <option value="Van">Van</option>
              <option value="Truck">Truck</option>
              <option value="Mini">Mini</option>
            </select>
          </div>

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer pr-8 appearance-none font-semibold min-w-[140px]"
            >
              <option value="All">Status: All</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Completed">Completed</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

          <div className="relative">
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="px-4 py-2 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer pr-8 appearance-none font-semibold min-w-[140px]"
            >
              <option value="All">Region: All</option>
              <option value="Gandhinagar">Gandhinagar</option>
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Sanand">Sanand</option>
            </select>
          </div>

        </div>
      </div>

      {/* 2. 7-COLUMN KPI STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        
        {/* KPI: Active Vehicles */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-blue-500 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Active Vehicles</div>
          <div className="text-3xl font-extrabold text-white">{countOnTrip + countInShop}</div>
        </div>

        {/* KPI: Available Vehicles */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-emerald-500 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Available Vehicles</div>
          <div className="text-3xl font-extrabold text-white">{countAvailable}</div>
        </div>

        {/* KPI: Vehicles in Maintenance */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-[#92400e] shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Vehicles In Maint.</div>
          <div className="text-3xl font-extrabold text-white">
            {countInShop < 10 ? `0${countInShop}` : countInShop}
          </div>
        </div>

        {/* KPI: Active Trips */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-blue-400 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Active Trips</div>
          <div className="text-3xl font-extrabold text-white">{countActiveTrips}</div>
        </div>

        {/* KPI: Pending Trips */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-indigo-500 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Pending Trips</div>
          <div className="text-3xl font-extrabold text-white">
            {countPendingTrips < 10 ? `0${countPendingTrips}` : countPendingTrips}
          </div>
        </div>

        {/* KPI: Drivers on Duty */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-sky-500 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Drivers On Duty</div>
          <div className="text-3xl font-extrabold text-white">{countDriversOnDuty}</div>
        </div>

        {/* KPI: Fleet Utilization */}
        <div className="bg-[#141824] border border-slate-800 rounded-2xl p-5 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1.5 before:bg-emerald-400 shadow-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Fleet Utilization</div>
          <div className="text-3xl font-extrabold text-white">{utilizationRate}%</div>
        </div>

      </div>

      {/* 3. TWO COLUMN DETAILED SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent Trips Table */}
        <div className="lg:col-span-2 bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest">Recent Trips</h3>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="pb-3.5 pl-2">Trip</th>
                  <th className="pb-3.5">Vehicle</th>
                  <th className="pb-3.5">Driver</th>
                  <th className="pb-3.5">Status</th>
                  <th className="pb-3.5">ETA</th>
                  {canComplete && <th className="pb-3.5 text-right pr-2">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 text-xs font-bold text-slate-300">
                {filteredTrips.map((trip) => {
                  const displayId = trip.tripId || `TR00${trip.id}`;
                  const isCompleted = trip.status === 'Completed';
                  const isDispatched = trip.status === 'Dispatched' || trip.status === 'On Trip';
                  const isCancelled = trip.status === 'Cancelled';
                  
                  return (
                    <tr key={trip.id} className="hover:bg-slate-900/20 transition-all">
                      <td className="py-4 pl-2 text-white font-extrabold">{displayId}</td>
                      <td className="py-4 text-slate-400">{trip.vehicleRegNo || '—'}</td>
                      <td className="py-4 text-slate-400">{trip.driverName || '—'}</td>
                      <td className="py-4">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-extrabold tracking-wider inline-block text-center min-w-[90px] ${
                          isCompleted
                            ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20'
                            : isDispatched
                              ? 'bg-blue-950/30 text-blue-400 border border-blue-500/20'
                              : isCancelled
                                ? 'bg-red-950/30 text-red-400 border border-red-500/20'
                                : 'bg-slate-900/60 text-slate-400 border border-slate-700/30'
                        }`}>
                          {trip.status === 'Dispatched' ? 'On Trip' : trip.status}
                        </span>
                      </td>
                      <td className="py-4 text-slate-400 font-medium">
                        {getEtaForTrip(displayId, trip.status)}
                      </td>
                      {canComplete && (
                        <td className="py-2 text-right pr-2">
                          {isDispatched && (
                            <button
                              onClick={() => handleOpenCompletion(trip)}
                              className="px-3 py-1.5 bg-[#92400e]/20 hover:bg-[#92400e]/40 border border-[#92400e]/30 text-amber-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
                {filteredTrips.length === 0 && (
                  <tr>
                    <td colSpan={canComplete ? 6 : 5} className="py-8 text-center text-slate-500 font-medium">
                      No matching operational trips found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Vehicle Status Progress Bars */}
        <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-slate-800 pb-3">Vehicle Status</h3>
          
          <div className="space-y-5 font-bold text-xs text-slate-400">
            
            {/* Status: Available */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold">
                <span className="text-emerald-400">Available</span>
                <span className="text-white">{countAvailable} Vehicles</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex items-center border border-slate-800">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${availPct}%` }}></div>
              </div>
            </div>

            {/* Status: On Trip */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold">
                <span className="text-blue-400">On Trip</span>
                <span className="text-white">{countOnTrip} Vehicles</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex items-center border border-slate-800">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${tripPct}%` }}></div>
              </div>
            </div>

            {/* Status: In Shop */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold">
                <span className="text-amber-450 text-[#f59e0b]">In Shop</span>
                <span className="text-white">{countInShop} Vehicles</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex items-center border border-slate-800">
                <div className="bg-[#92400e] h-full rounded-full transition-all duration-500" style={{ width: `${shopPct}%` }}></div>
              </div>
            </div>

            {/* Status: Retired */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold">
                <span className="text-red-400">Retired</span>
                <span className="text-white">{countRetired} Vehicles</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex items-center border border-slate-800">
                <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${retirePct}%` }}></div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* 4. TRIP COMPLETION MODAL */}
      {completionTrip && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[90]">
          <div className="bg-[#141824] border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-zoom-in">
            <div className="px-6 py-4.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between">
              <span className="font-extrabold text-sm text-white uppercase tracking-wider">Complete Trip {completionTrip.tripId}</span>
              <button 
                onClick={() => setCompletionTrip(null)}
                className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4 text-left">
              
              {odoError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 font-bold">
                  {odoError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Assigned Vehicle</label>
                <input 
                  type="text" 
                  value={completionTrip.vehicleRegNo} 
                  disabled 
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-850 rounded-xl text-slate-550 text-xs cursor-not-allowed font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Starting Odo (km)</label>
                  <input 
                    type="number" 
                    value={completionTrip.currentOdometer} 
                    disabled 
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-850 rounded-xl text-slate-550 text-xs cursor-not-allowed font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Final Odometer *</label>
                  <input 
                    type="number" 
                    required 
                    value={finalOdo}
                    onChange={(e) => setFinalOdo(e.target.value)}
                    placeholder="e.g. 125800"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Fuel Consumed (L) *</label>
                  <input 
                    type="number" 
                    required 
                    step="0.1"
                    value={fuelConsumed}
                    onChange={(e) => setFuelConsumed(e.target.value)}
                    placeholder="e.g. 45.2"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Fuel Cost (₹) *</label>
                  <input 
                    type="number" 
                    required 
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    placeholder="e.g. 80"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setCompletionTrip(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-amber-900/10"
                >
                  Complete Trip
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
