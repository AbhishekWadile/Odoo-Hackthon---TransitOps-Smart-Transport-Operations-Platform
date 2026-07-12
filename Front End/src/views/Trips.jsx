import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Play, CheckCircle2, X } from 'lucide-react';

export const Trips = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Sorting State
  const [sortKey, setSortKey] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Creation Modal state
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');
  const [driverLicense, setDriverLicense] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [distance, setDistance] = useState('');
  const [revenue, setRevenue] = useState('');
  
  // Selection options
  const [availVehicles, setAvailVehicles] = useState([]);
  const [validDrivers, setValidDrivers] = useState([]);
  const [driversList, setDriversList] = useState([]);
  const [error, setError] = useState('');

  // Completion Modal state
  const [completionTrip, setCompletionTrip] = useState(null);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [odoError, setOdoError] = useState('');

  const loadTrips = async () => {
    try {
      setTrips(await db.getTrips());
      setDriversList(await db.getDrivers());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleOpenCreationModal = async () => {
    setError('');
    setSource('');
    setDestination('');
    setVehicleReg('');
    setDriverLicense('');
    setCargoWeight('');
    setDistance('');
    setRevenue('');

    try {
      const vehicles = (await db.getVehicles()).filter(v => v.status === 'Available');
      setAvailVehicles(vehicles);

      const today = new Date();
      const drivers = (await db.getDrivers()).filter(d => {
        const isAvailable = d.status === 'Available';
        const licenseValid = new Date(d.expiryDate) >= today;
        return isAvailable && licenseValid;
      });
      setValidDrivers(drivers);

      setIsOpen(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = {
      source,
      destination,
      vehicleRegNo: vehicleReg,
      driverLicenseNo: driverLicense,
      cargoWeight,
      distance,
      revenue
    };

    try {
      await db.createTrip(data);
      setIsOpen(false);
      await loadTrips();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDispatch = async (id) => {
    try {
      await db.dispatchTrip(id);
      await loadTrips();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleOpenCompleteModal = async (trip) => {
    try {
      const vehiclesList = await db.getVehicles();
      const v = vehiclesList.find(item => item.regNo.toUpperCase() === trip.vehicleRegNo.toUpperCase());
      setCompletionTrip({
        ...trip,
        currentOdometer: v ? v.odometer : 0
      });
      setFinalOdo('');
      setFuelConsumed('');
      setFuelCost('');
      setOdoError('');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    setOdoError('');

    if (parseFloat(finalOdo) <= completionTrip.currentOdometer) {
      setOdoError(`Final odometer must exceed vehicle's current odometer (${completionTrip.currentOdometer} km).`);
      return;
    }

    try {
      await db.completeTrip(completionTrip.id, {
        finalOdometer: finalOdo,
        fuelConsumed: fuelConsumed,
        fuelCost: fuelCost
      });
      setCompletionTrip(null);
      await loadTrips();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCancel = async (id) => {
    if (confirm('Are you sure you want to cancel this trip?')) {
      try {
        await db.cancelTrip(id);
        await loadTrips();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Filter list
  const filteredTrips = trips.filter(t => {
    const matchesSearch = t.source.toLowerCase().includes(search.toLowerCase()) || 
                          t.destination.toLowerCase().includes(search.toLowerCase()) || 
                          t.vehicleRegNo.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus ? t.status === filterStatus : true;
    return matchesSearch && matchesStatus;
  });

  // Sort list
  const sortedTrips = [...filteredTrips].sort((a, b) => {
    let valA = a[sortKey];
    let valB = b[sortKey];

    if (typeof valA === 'string') {
      return sortOrder === 'asc' 
        ? valA.localeCompare(valB) 
        : valB.localeCompare(valA);
    } else {
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    }
  });

  const canManage = user && (user.role === 'Fleet Manager' || user.role === 'Driver');

  const renderSortIndicator = (key) => {
    if (sortKey !== key) return null;
    return sortOrder === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <div className="space-y-6">
      
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search Route, Vehicle, Destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white text-xs placeholder:text-slate-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-600 dark:text-slate-300 focus:border-blue-500 outline-none transition-all cursor-pointer font-medium"
          >
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Action Button */}
        {canManage && (
          <button
            onClick={handleOpenCreationModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Trip
          </button>
        )}
      </div>

      {/* Grid Table */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('id')}>Trip ID {renderSortIndicator('id')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500">Route</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('vehicleRegNo')}>Vehicle {renderSortIndicator('vehicleRegNo')}</th>
                <th className="px-6 py-4">Driver</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500 text-right" onClick={() => handleSort('cargoWeight')}>Cargo Weight {renderSortIndicator('cargoWeight')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500 text-right" onClick={() => handleSort('distance')}>Distance {renderSortIndicator('distance')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500 text-right" onClick={() => handleSort('revenue')}>Revenue {renderSortIndicator('revenue')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('status')}>Status {renderSortIndicator('status')}</th>
                <th className="px-6 py-4 text-right">Dispatch Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {sortedTrips.map(t => {
                const driverObj = driversList.find(d => d.licenseNo === t.driverLicenseNo);
                return (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                    <td className="px-6 py-4 font-bold">{t.id}</td>
                    <td className="px-6 py-4">{t.source} → {t.destination}</td>
                    <td className="px-6 py-4 font-semibold text-cyan-500 dark:text-cyan-400">{t.vehicleRegNo}</td>
                    <td className="px-6 py-4">{driverObj ? driverObj.name : t.driverLicenseNo}</td>
                    <td className="px-6 py-4 text-slate-505 dark:text-slate-400 text-right">{t.cargoWeight.toLocaleString()} kg</td>
                    <td className="px-6 py-4 text-slate-505 dark:text-slate-400 text-right">{t.distance.toLocaleString()} km</td>
                    <td className="px-6 py-4 text-emerald-500 dark:text-emerald-400 font-semibold text-right">${t.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full ${
                        t.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' :
                        t.status === 'Dispatched' ? 'bg-cyan-500/10 text-cyan-400' :
                        t.status === 'Draft' ? 'bg-purple-500/10 text-purple-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canManage ? (
                        <div className="flex items-center justify-end gap-2">
                          {t.status === 'Draft' && (
                            <>
                              <button
                                onClick={() => handleDispatch(t.id)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow"
                                title="Dispatch"
                              >
                                <Play className="w-3 h-3" /> Dispatch
                              </button>
                              <button
                                onClick={() => handleCancel(t.id)}
                                className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-all cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {t.status === 'Dispatched' && (
                            <>
                              <button
                                onClick={() => handleOpenCompleteModal(t)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow"
                                title="Complete"
                              >
                                <CheckCircle2 className="w-3 h-3" /> Complete
                              </button>
                              <button
                                onClick={() => handleCancel(t.id)}
                                className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-all cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {(t.status === 'Completed' || t.status === 'Cancelled') && (
                            <span className="text-slate-500 text-xs">Archived</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">View Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {sortedTrips.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No dispatches logged.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Create Transport Dispatch Trip</h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-655 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-left">
              
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Source Location *</label>
                  <input 
                    type="text" 
                    required
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="e.g. Warehouse A (Chicago)"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Destination Location *</label>
                  <input 
                    type="text" 
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Depot B (Detroit)"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Assign Vehicle * (Available Only)</label>
                  <select 
                    required
                    value={vehicleReg}
                    onChange={(e) => setVehicleReg(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="">-- Select Available Vehicle --</option>
                    {availVehicles.map(v => (
                      <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.name} (Max: {v.maxLoad} kg)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Assign Driver * (Available & Valid Only)</label>
                  <select 
                    required
                    value={driverLicense}
                    onChange={(e) => setDriverLicense(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="">-- Select Available Driver --</option>
                    {validDrivers.map(d => (
                      <option key={d.licenseNo} value={d.licenseNo}>{d.name} ({d.category})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Cargo Weight (kg) *</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={cargoWeight}
                    onChange={(e) => setCargoWeight(e.target.value)}
                    placeholder="e.g. 450"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Planned Distance (km) *</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    placeholder="e.g. 280"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Estimated Revenue ($) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={revenue}
                    onChange={(e) => setRevenue(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Create Draft
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Completion Modal */}
      {completionTrip && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Complete Dispatch {completionTrip.id}</h3>
              <button 
                onClick={() => setCompletionTrip(null)}
                className="text-slate-400 hover:text-slate-655 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4 text-left">
              
              {odoError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
                  {odoError}
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-550 dark:text-slate-400 mb-1 font-medium">Assigned Vehicle</label>
                <input 
                  type="text" 
                  value={completionTrip.vehicleRegNo} 
                  disabled 
                  className="w-full px-3.5 py-2.5 bg-slate-200 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-lg text-slate-500 text-xs cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Current Odo (km)</label>
                  <input 
                    type="number" 
                    value={completionTrip.currentOdometer} 
                    disabled 
                    className="w-full px-3.5 py-2.5 bg-slate-200 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-lg text-slate-500 text-xs cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Final Odometer *</label>
                  <input 
                    type="number" 
                    required 
                    value={finalOdo}
                    onChange={(e) => setFinalOdo(e.target.value)}
                    placeholder="e.g. 125800"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Fuel Consumed (L) *</label>
                  <input 
                    type="number" 
                    required 
                    step="0.1"
                    value={fuelConsumed}
                    onChange={(e) => setFuelConsumed(e.target.value)}
                    placeholder="e.g. 45.2"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Fuel Cost ($) *</label>
                  <input 
                    type="number" 
                    required 
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    placeholder="e.g. 80"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setCompletionTrip(null)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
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
export default Trips;
