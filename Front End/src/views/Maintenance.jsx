import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Wrench, CheckCircle2 } from 'lucide-react';

export const Maintenance = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [error, setError] = useState('');

  // Form Fields
  const [vehicleReg, setVehicleReg] = useState('');
  const [type, setType] = useState('Routine Service');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [cost, setCost] = useState('');

  const loadData = async () => {
    try {
      setLogs(await db.getMaintenanceLogs());
      const allVehicles = await db.getVehicles();
      setAvailableVehicles(allVehicles.filter(v => v.status === 'Available'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = {
      vehicleRegNo: vehicleReg,
      type,
      description,
      date,
      cost: parseFloat(cost)
    };

    try {
      await db.addMaintenanceLog(data);
      // Reset form
      setVehicleReg('');
      setType('Routine Service');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setCost('');
      setError('');
      
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCloseLog = async (id) => {
    try {
      await db.closeMaintenanceLog(id);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleClear = () => {
    setVehicleReg('');
    setType('Routine Service');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setCost('');
    setError('');
  };

  // Financial Analyst has the maintenance tab, so they can log entries & close logs
  const canWrite = user && user.role === 'Financial Analyst';

  return (
    <div className="space-y-6 text-left">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Log Maintenance Form */}
        <div className="lg:col-span-5 bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Workshop Assistant</span>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest">Log Maintenance</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-3 font-bold">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Vehicle (Available Only)</label>
              <select
                required
                value={vehicleReg}
                onChange={(e) => setVehicleReg(e.target.value)}
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none"
              >
                <option value="">Choose vehicle...</option>
                {availableVehicles.map(v => (
                  <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Maintenance Category</label>
              <select
                required
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none"
              >
                <option value="Routine Service">Routine Service</option>
                <option value="Engine Overhaul">Engine Overhaul</option>
                <option value="Tire Replacement">Tire Replacement</option>
                <option value="Brake Pad Check">Brake Pad Check</option>
                <option value="Electrical Repair">Electrical Repair</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Scheduled Date</label>
                <input 
                  type="date" 
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-slate-300 text-xs focus:border-[#92400e] outline-none font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Estimated Cost (₹)</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="e.g. 350"
                  className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Details / Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Work description and item lists..."
                rows="3"
                className="w-full px-4 py-3 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold resize-none"
              />
            </div>

            {/* Action buttons */}
            {canWrite ? (
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-grow py-3.5 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer text-center"
                >
                  Confirm Entry
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-5 py-3.5 bg-red-950/30 hover:bg-red-900/30 text-red-400 font-bold text-xs rounded-xl border border-red-900/30 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl text-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                Financial Analyst Access Scoped Only
              </div>
            )}

          </form>

          {/* Status transition helper guide */}
          <div className="bg-slate-950/30 border border-slate-850 rounded-xl p-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-relaxed">
            <div className="text-amber-500/90 font-extrabold mb-1">Status Transitions:</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-500">
              <li>Available → <span className="text-amber-500/80">In Shop</span> (logged)</li>
              <li>In Shop → <span className="text-emerald-500/80">Available</span> (closed & released)</li>
            </ul>
          </div>

        </div>

        {/* RIGHT COLUMN: Service Log list */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-slate-800 pb-3">Service Log</h3>
          
          <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
            {logs.map(log => {
              const isOpenLog = log.status === 'Open';
              return (
                <div 
                  key={log.id} 
                  className={`bg-[#141824]/40 border rounded-2xl p-5 space-y-3 transition-all ${
                    isOpenLog 
                      ? 'border-slate-800 shadow-xl' 
                      : 'border-slate-900/60 opacity-60'
                  }`}
                >
                  
                  {/* Row 1 */}
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-white text-sm font-extrabold">LOG-{log.id}</span>
                    <span className="text-[#92400e] text-xs font-extrabold">{log.vehicleRegNo}</span>
                  </div>

                  {/* Row 2 (Details) */}
                  <div className="space-y-1 text-left">
                    <div className="text-xs font-bold text-slate-350">{log.type}</div>
                    <div className="text-[11px] text-slate-500 font-medium leading-relaxed">{log.description}</div>
                  </div>

                  {/* Row 3 (Status and cost) */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-900/60 text-xs font-bold">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] uppercase tracking-wider ${
                        isOpenLog 
                          ? 'bg-amber-950/30 text-amber-500 border border-amber-500/20' 
                          : 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {isOpenLog ? 'In Shop' : 'Closed'}
                      </span>
                      <span className="text-slate-400">₹{log.cost.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-500 font-medium">{log.date}</span>
                    </div>

                    {canWrite && isOpenLog && (
                      <button
                        onClick={() => handleCloseLog(log.id)}
                        className="px-2.5 py-1.5 bg-emerald-950/30 hover:bg-emerald-900/20 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Close & Release
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
            {logs.length === 0 && (
              <div className="p-8 text-center text-slate-500 font-medium text-xs">
                No workshop maintenance entries recorded.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Maintenance;
