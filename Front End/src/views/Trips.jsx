import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { 
  Play, 
  CheckCircle2, 
  X, 
  MapPin, 
  User, 
  Truck, 
  AlertTriangle 
} from 'lucide-react';

export const Trips = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [availVehicles, setAvailVehicles] = useState([]);
  const [validDrivers, setValidDrivers] = useState([]);
  const [error, setError] = useState('');

  // Form Fields
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');
  const [driverLicense, setDriverLicense] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [distance, setDistance] = useState('');
  const [revenue, setRevenue] = useState('');

  // Completion Modal state
  const [completionTrip, setCompletionTrip] = useState(null);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [odoError, setOdoError] = useState('');
  const [selectedTripId, setSelectedTripId] = useState(null);

  const loadData = async (shouldSelectNewId = null) => {
    try {
      const tripsList = await db.getTrips();
      setTrips(tripsList);
      if (shouldSelectNewId) {
        setSelectedTripId(shouldSelectNewId);
      } else if (tripsList.length && !selectedTripId) {
        setSelectedTripId(tripsList[0].id);
      }
      await loadAvailables();
    } catch (err) {
      console.error(err);
    }
  };

  const loadAvailables = async () => {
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
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Check capacity limit
  const selectedVehicleObj = availVehicles.find(v => v.regNo === vehicleReg);
  const cargoNum = parseFloat(cargoWeight) || 0;
  const capacityExceeded = selectedVehicleObj && cargoNum > selectedVehicleObj.maxLoad;
  const capacityOverAmount = selectedVehicleObj ? cargoNum - selectedVehicleObj.maxLoad : 0;

  const handleCreateSubmit = async (e, shouldDispatch = false) => {
    e.preventDefault();
    if (capacityExceeded) return;

    setError('');
    const data = {
      source,
      destination,
      vehicleRegNo: vehicleReg,
      driverLicenseNo: driverLicense,
      cargoWeight: parseFloat(cargoWeight),
      distance: parseFloat(distance),
      revenue: parseFloat(revenue || 1500)
    };

    try {
      const newTrip = await db.createTrip(data);
      if (shouldDispatch) {
        await db.dispatchTrip(newTrip.id);
      }
      
      // Reset form
      setSource('');
      setDestination('');
      setVehicleReg('');
      setDriverLicense('');
      setCargoWeight('');
      setDistance('');
      setRevenue('');
      setError('');
      
      await loadData(newTrip.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDispatchDraft = async (e, id) => {
    e.stopPropagation();
    try {
      await db.dispatchTrip(id);
      await loadData(id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleOpenComplete = (trip) => {
    setCompletionTrip({
      id: trip.id,
      tripId: trip.tripId,
      vehicleRegNo: trip.vehicleRegNo,
      currentOdometer: trip.startingOdometer || 0
    });
    setFinalOdo('');
    setFuelConsumed('');
    setFuelCost('');
    setOdoError('');
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (parseFloat(finalOdo) <= completionTrip.currentOdometer) {
      setOdoError(`Final odometer must exceed starting odometer (${completionTrip.currentOdometer} km)`);
      return;
    }

    try {
      await db.completeTrip(completionTrip.id, {
        finalOdometer: parseFloat(finalOdo),
        fuelConsumed: parseFloat(fuelConsumed),
        fuelCost: parseFloat(fuelCost)
      });
      setCompletionTrip(null);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCancel = async (id) => {
    if (confirm('Cancel this dispatch ticket?')) {
      try {
        await db.cancelTrip(id);
        await loadData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleClear = () => {
    setSource('');
    setDestination('');
    setVehicleReg('');
    setDriverLicense('');
    setCargoWeight('');
    setDistance('');
    setRevenue('');
    setError('');
  };

  // Only Dispatcher can create trips, assign vehicles & drivers, monitor deliveries
  const canManage = user && user.role === 'Dispatcher';

  return (
    <div className="space-y-6 text-left">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Create Trip Form */}
        <div className="lg:col-span-5 bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          
          {/* Progress stepper */}
          {(() => {
            const selectedTrip = trips.find(t => t.id === selectedTripId);
            const status = selectedTrip ? selectedTrip.status : 'Draft';
            const isDraftActive = status === 'Draft' || status === 'Pending';
            const isDispatchedActive = status === 'Dispatched' || status === 'On Trip';
            const isCompletedActive = status === 'Completed';
            const isCancelledActive = status === 'Cancelled';
            
            return (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-bold">
                  <span className="text-slate-500">Trip Lifecycle</span>
                  {selectedTrip && (
                    <span className="text-amber-500 font-extrabold normal-case">
                      Active Asset: {selectedTrip.tripId || `TR-${selectedTrip.id}`}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between px-2 pt-1 font-bold text-[10px] text-slate-400 relative">
                  <div className="absolute left-6 right-6 top-4.5 h-[2px] bg-slate-800 z-0"></div>
                  
                  {/* Step 1: Draft */}
                  <div className="flex flex-col items-center gap-1.5 z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isDraftActive
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/10'
                        : 'bg-emerald-500 text-white'
                    }`}>
                      1
                    </div>
                    <span className={isDraftActive ? 'text-emerald-400' : 'text-slate-400'}>Draft</span>
                  </div>

                  {/* Step 2: Dispatched */}
                  <div className="flex flex-col items-center gap-1.5 z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isDispatchedActive
                        ? 'bg-blue-500 text-white ring-4 ring-blue-500/10'
                        : (isCompletedActive)
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 text-slate-500'
                    }`}>
                      2
                    </div>
                    <span className={isDispatchedActive ? 'text-blue-400' : isCompletedActive ? 'text-emerald-400' : 'text-slate-400'}>Dispatched</span>
                  </div>

                  {/* Step 3: Completed */}
                  <div className="flex flex-col items-center gap-1.5 z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isCompletedActive
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/10'
                        : 'bg-slate-800 text-slate-500'
                    }`}>
                      3
                    </div>
                    <span className={isCompletedActive ? 'text-emerald-400' : 'text-slate-400'}>Completed</span>
                  </div>

                  {/* Step 4: Cancelled */}
                  <div className="flex flex-col items-center gap-1.5 z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isCancelledActive
                        ? 'bg-red-500 text-white ring-4 ring-red-500/10'
                        : 'bg-slate-800 text-slate-500'
                    }`}>
                      4
                    </div>
                    <span className={isCancelledActive ? 'text-red-400' : 'text-slate-400'}>Cancelled</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Form */}
          <form className="space-y-4 pt-2">
            
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest mb-1">Create Trip</h3>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-3 font-bold">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Source</label>
              <input 
                type="text" 
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Gandhinagar Depot"
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Destination</label>
              <input 
                type="text" 
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Ahmedabad Hub"
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vehicle (Available Only)</label>
              <select
                required
                value={vehicleReg}
                onChange={(e) => setVehicleReg(e.target.value)}
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none"
              >
                <option value="">Select vehicle...</option>
                {availVehicles.map(v => (
                  <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.maxLoad} kg capacity</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Driver (Available Only)</label>
              <select
                required
                value={driverLicense}
                onChange={(e) => setDriverLicense(e.target.value)}
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none"
              >
                <option value="">Select driver...</option>
                {validDrivers.map(d => (
                  <option key={d.licenseNo} value={d.licenseNo}>{d.name} ({d.category})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cargo Weight (kg)</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={cargoWeight}
                  onChange={(e) => setCargoWeight(e.target.value)}
                  placeholder="e.g. 450"
                  className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Planned Distance (km)</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  placeholder="e.g. 38"
                  className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                />
              </div>
            </div>

            {/* Overcapacity Block */}
            {capacityExceeded && (
              <div className="bg-red-950/20 border-2 border-dashed border-red-600 rounded-xl p-4 text-xs font-bold leading-relaxed text-red-200">
                <div className="flex gap-2.5">
                  <span className="text-red-500 text-sm mt-0.5">❌</span>
                  <div>
                    <p>Vehicle Capacity: {selectedVehicleObj.maxLoad} kg</p>
                    <p>Cargo Weight: {cargoWeight} kg</p>
                    <p className="text-red-400 mt-1">Capacity exceeded by {capacityOverAmount} kg — dispatch blocked</p>
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            {canManage ? (
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={(e) => handleCreateSubmit(e, false)}
                    disabled={capacityExceeded}
                    className="flex-grow py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 text-white font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer disabled:cursor-not-allowed text-center"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCreateSubmit(e, true)}
                    disabled={capacityExceeded}
                    className="flex-grow py-3 bg-[#92400e] hover:bg-[#78350f] disabled:bg-slate-900 disabled:text-slate-650 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed text-center"
                  >
                    Dispatch
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-full py-2.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 font-bold text-xs rounded-xl border border-red-900/30 transition-all cursor-pointer text-center"
                >
                  Clear Form
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl text-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                Read-Only Access Scoped
              </div>
            )}

          </form>

        </div>

        {/* RIGHT COLUMN: Live Board */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-slate-800 pb-3">Live Board</h3>
          
          <div className="space-y-4 max-h-[660px] overflow-y-auto pr-1">
            {trips.map(trip => {
              const displayId = trip.tripId || `TR00${trip.id}`;
              const isDispatched = trip.status === 'Dispatched' || trip.status === 'On Trip';
              const isCompleted = trip.status === 'Completed';
              const isCancelled = trip.status === 'Cancelled';
              const isSelected = selectedTripId === trip.id;
              
              return (
                <div 
                  key={trip.id} 
                  onClick={() => setSelectedTripId(trip.id)}
                  className={`bg-[#141824]/40 border rounded-2xl p-5 space-y-3 transition-all relative cursor-pointer ${
                    isSelected
                      ? 'border-[#92400e] ring-1 ring-[#92400e]/30'
                      : isCancelled 
                        ? 'border-red-900/40 bg-red-950/5' 
                        : isCompleted 
                          ? 'border-slate-850 bg-slate-900/10 opacity-70' 
                          : 'border-slate-800 hover:border-slate-700 shadow-xl'
                  }`}
                >
                  
                  {/* Top line */}
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-white text-sm font-extrabold">{displayId}</span>
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-500" />
                      {trip.vehicleRegNo} / {trip.driverName}
                    </span>
                  </div>

                  {/* Middle Line (Route) */}
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#92400e]" />
                    <span>{trip.source}</span>
                    <span className="text-slate-500 font-medium">→</span>
                    <span>{trip.destination}</span>
                  </div>

                  {/* Bottom line (Status / ETA / Actions) */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-900/60">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] uppercase font-extrabold tracking-wider ${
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
                      
                      <span className="text-[10px] text-slate-500 font-bold">
                        {isCancelled 
                          ? 'Vehicle went to shop' 
                          : isDispatched 
                            ? `ETA: ${displayId === 'TR-001' || trip.id === 1 ? '45 min' : '1h 10m'}`
                            : isCompleted 
                              ? 'Finished' 
                              : 'Awaiting driver'}
                      </span>
                    </div>

                    {/* Actions buttons */}
                    {canManage && (
                      <div className="flex gap-2">
                        {trip.status === 'Draft' && (
                          <button
                            onClick={(e) => handleDispatchDraft(e, trip.id)}
                            className="px-2.5 py-1.5 bg-blue-950/30 hover:bg-blue-900/20 border border-blue-500/30 text-blue-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                          >
                            Dispatch
                          </button>
                        )}
                        {isDispatched && (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenComplete(trip);
                              }}
                              className="px-2.5 py-1.5 bg-emerald-950/30 hover:bg-emerald-900/20 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                            >
                              Complete
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancel(trip.id);
                              }}
                              className="px-2.5 py-1.5 bg-red-950/30 hover:bg-red-900/20 border border-red-900/30 text-red-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
            {trips.length === 0 && (
              <div className="p-8 text-center text-slate-500 font-medium text-xs">
                No dispatches logged in live board.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* TRIP COMPLETION MODAL */}
      {completionTrip && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[90]">
          <div className="bg-[#141824] border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-zoom-in text-white">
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

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-850/60">
                <button
                  type="button"
                  onClick={() => setCompletionTrip(null)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-350 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-850"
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

export default Trips;
