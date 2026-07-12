import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Wrench, CheckCircle2, X } from 'lucide-react';

export const Maintenance = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [vehicleReg, setVehicleReg] = useState('');
  const [type, setType] = useState('Routine Service');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState('');
  const [availableVehicles, setAvailableVehicles] = useState([]);

  const loadLogs = async () => {
    try {
      setLogs(await db.getMaintenanceLogs());
      const allVehicles = await db.getVehicles();
      setAvailableVehicles(allVehicles.filter(v => v.status === 'Available'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleOpenModal = () => {
    setError('');
    setVehicleReg('');
    setType('Routine Service');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setCost('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = {
      vehicleRegNo: vehicleReg,
      type,
      description,
      date,
      cost
    };

    try {
      await db.addMaintenanceLog(data);
      setIsOpen(false);
      await loadLogs();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCloseLog = async (id) => {
    try {
      await db.closeMaintenanceLog(id);
      await loadLogs();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.vehicleRegNo.toUpperCase().includes(search.toUpperCase());
    const matchesStatus = filterStatus ? l.status === filterStatus : true;
    return matchesSearch && matchesStatus;
  });

  const isManager = user && user.role === 'Fleet Manager';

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
              placeholder="Search Vehicle Reg Number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white text-xs placeholder:text-slate-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-655 dark:text-slate-300 focus:border-blue-500 outline-none transition-all cursor-pointer font-medium"
          >
            <option value="">All Statuses</option>
            <option value="Open">Open (In Shop)</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Action Button */}
        {isManager && (
          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Wrench className="w-4 h-4" />
            Log Maintenance
          </button>
        )}
      </div>

      {/* Grid Table */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4">Log ID</th>
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Maintenance Type</th>
                <th className="px-6 py-4">Details / Description</th>
                <th className="px-6 py-4">Logged Date</th>
                <th className="px-6 py-4 text-right">Expense Cost</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {filteredLogs.map(l => (
                <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                  <td className="px-6 py-4 font-bold">{l.id}</td>
                  <td className="px-6 py-4 font-semibold text-cyan-500 dark:text-cyan-400">{l.vehicleRegNo}</td>
                  <td className="px-6 py-4">{l.type}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">{l.description}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{l.date}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-semibold text-right">${l.cost.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full ${
                      l.status === 'Open' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {l.status === 'Open' ? 'In Shop' : 'Closed'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {isManager && l.status === 'Open' ? (
                      <button
                        onClick={() => handleCloseLog(l.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow hover:shadow-emerald-500/10 inline-flex"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Close and Release
                      </button>
                    ) : (
                      <span className="text-slate-550 text-xs">{l.status === 'Closed' ? 'Archived' : 'Locked'}</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No workshop maintenance logs recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Maintenance Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Schedule Maintenance Log</h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-655 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
              
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Select Vehicle * (Available Only)</label>
                <select 
                  required
                  value={vehicleReg}
                  onChange={(e) => setVehicleReg(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {availableVehicles.map(v => (
                    <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Maintenance Category *</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="Routine Service">Routine Service</option>
                  <option value="Engine Overhaul">Engine Overhaul</option>
                  <option value="Tire Replacement">Tire Replacement</option>
                  <option value="Brake Pad Check">Brake Pad Check</option>
                  <option value="Electrical Repair">Electrical Repair</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Scheduled Date *</label>
                  <input 
                    type="date" 
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-350 text-xs focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Estimated Cost ($) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder="e.g. 350"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Details / Action Items Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Identify items needing repairs..."
                  rows="3"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                />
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
                  Confirm Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Maintenance;
