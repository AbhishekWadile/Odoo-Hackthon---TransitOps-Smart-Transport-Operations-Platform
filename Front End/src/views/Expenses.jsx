import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Fuel, Receipt, Plus, Search } from 'lucide-react';

export const Expenses = () => {
  const { user } = useAuth();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Search/Filters states
  const [searchFuel, setSearchFuel] = useState('');
  const [searchExpense, setSearchExpense] = useState('');
  const [filterType, setFilterType] = useState('');

  // Fuel modal state
  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [fuelVehicle, setFuelVehicle] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelDate, setFuelDate] = useState('');
  const [fuelError, setFuelError] = useState('');

  // Expense modal state
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [expVehicle, setExpVehicle] = useState('');
  const [expType, setExpType] = useState('Tolls');
  const [expCost, setExpCost] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expError, setExpError] = useState('');
  const [vehicles, setVehicles] = useState([]);

  const loadData = async () => {
    try {
      setFuelLogs(await db.getFuelLogs());
      setExpenses(await db.getExpenses());
      setVehicles(await db.getVehicles());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFuelSubmit = async (e) => {
    e.preventDefault();
    setFuelError('');

    try {
      await db.addFuelLog({
        vehicleRegNo: fuelVehicle,
        liters: fuelLiters,
        cost: fuelCost,
        date: fuelDate
      });
      setIsFuelOpen(false);
      setFuelVehicle('');
      setFuelLiters('');
      setFuelCost('');
      setFuelDate('');
      await loadData();
    } catch (err) {
      setFuelError(err.message);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setExpError('');

    try {
      await db.addExpense({
        vehicleRegNo: expVehicle,
        type: expType,
        cost: expCost,
        date: expDate,
        description: expDesc
      });
      setIsExpenseOpen(false);
      setExpVehicle('');
      setExpType('Tolls');
      setExpCost('');
      setExpDate('');
      setExpDesc('');
      await loadData();
    } catch (err) {
      setExpError(err.message);
    }
  };

  // Filter fuel
  const filteredFuel = fuelLogs.filter(f => {
    return f.vehicleRegNo.toLowerCase().includes(searchFuel.toLowerCase()) || 
           (f.tripId && f.tripId.toLowerCase().includes(searchFuel.toLowerCase()));
  });

  // Filter expenses
  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = e.vehicleRegNo.toLowerCase().includes(searchExpense.toLowerCase()) || 
                          e.description.toLowerCase().includes(searchExpense.toLowerCase());
    const matchesType = filterType ? e.type === filterType : true;
    return matchesSearch && matchesType;
  });

  const canWrite = user && (user.role === 'Fleet Manager' || user.role === 'Driver');

  return (
    <div className="space-y-10">
      
      {/* 1. FUEL PURCHASES LOGS */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        
        <div className="px-6 py-5 border-b border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Fuel className="text-blue-500 w-5 h-5" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Fuel Purchase Logs</h2>
              <p className="text-[10px] text-slate-550 dark:text-slate-400 font-medium">Liters filled and cost details registered per vehicle asset.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search Reg No or Trip ID..."
                value={searchFuel}
                onChange={(e) => setSearchFuel(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white text-xs placeholder:text-slate-500 focus:border-blue-500 outline-none"
              />
            </div>
            
            {canWrite && (
              <button
                onClick={() => { setFuelError(''); setFuelDate(new Date().toISOString().split('T')[0]); setIsFuelOpen(true); }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Log Fuel
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-505 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4">Log ID</th>
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Liters Consumed</th>
                <th className="px-6 py-4">Total Cost</th>
                <th className="px-6 py-4">Purchase Date</th>
                <th className="px-6 py-4">Linked Trip ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {filteredFuel.map(f => (
                <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                  <td className="px-6 py-4 font-bold">{f.id}</td>
                  <td className="px-6 py-4 font-semibold text-cyan-500 dark:text-cyan-400">{f.vehicleRegNo}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{f.liters} L</td>
                  <td className="px-6 py-4 font-semibold text-slate-500 dark:text-slate-400">${f.cost.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{f.date}</td>
                  <td className="px-6 py-4">
                    {f.tripId ? (
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-500/10 text-blue-500 rounded">
                        {f.tripId}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">Direct Purchase</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredFuel.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No fuel purchase logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* 2. GENERAL OPERATING EXPENSES */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        
        <div className="px-6 py-5 border-b border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Receipt className="text-blue-500 w-5 h-5" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">General Operating Expenses</h2>
              <p className="text-[10px] text-slate-550 dark:text-slate-400 font-medium">Consolidated statements of tolls, parts, fuel, and workshop costs.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search Reg No or Details..."
                value={searchExpense}
                onChange={(e) => setSearchExpense(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white text-xs placeholder:text-slate-500 focus:border-blue-500 outline-none"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-655 dark:text-slate-300 focus:border-blue-500 outline-none font-medium cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="Fuel">Fuel</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Tolls">Tolls</option>
              <option value="Parts">Parts & Tires</option>
              <option value="Other">Other</option>
            </select>
            
            {canWrite && (
              <button
                onClick={() => { setExpError(''); setExpDate(new Date().toISOString().split('T')[0]); setIsExpenseOpen(true); }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Log Expense
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-505 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Cost Expense</th>
                <th className="px-6 py-4">Logged Date</th>
                <th className="px-6 py-4">Description / Reference details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {filteredExpenses.map(e => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                  <td className="px-6 py-4 font-bold">{e.id}</td>
                  <td className="px-6 py-4 font-semibold text-cyan-500 dark:text-cyan-400">{e.vehicleRegNo}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-purple-500/10 text-purple-400 rounded-md">
                      {e.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-500 dark:text-slate-400">${e.cost.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{e.date}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs truncate max-w-[150px]">{e.description}</td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No general operating expenses recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Log Fuel Modal */}
      {isFuelOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Record Fuel Purchase Log</h3>
              <button 
                onClick={() => setIsFuelOpen(false)}
                className="text-slate-400 hover:text-slate-655 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleFuelSubmit} className="p-6 space-y-4 text-left">
              
              {fuelError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
                  {fuelError}
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Select Vehicle *</label>
                <select 
                  required
                  value={fuelVehicle}
                  onChange={(e) => setFuelVehicle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="">-- Select Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Fuel Volume (Liters) *</label>
                  <input 
                    type="number" 
                    required 
                    step="0.01"
                    min="0.1"
                    value={fuelLiters}
                    onChange={(e) => setFuelLiters(e.target.value)}
                    placeholder="e.g. 120"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Total Price Paid ($) *</label>
                  <input 
                    type="number" 
                    required 
                    min="0.5"
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    placeholder="e.g. 240"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Transaction Date *</label>
                <input 
                  type="date" 
                  required
                  value={fuelDate}
                  onChange={(e) => setFuelDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-350 text-xs focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setIsFuelOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Save Fuel Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Log Expense Modal */}
      {isExpenseOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Record Operational Expense</h3>
              <button 
                onClick={() => setIsExpenseOpen(false)}
                className="text-slate-400 hover:text-slate-655 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="p-6 space-y-4 text-left">
              
              {expError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
                  {expError}
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-505 dark:text-slate-400 mb-1 font-medium">Select Vehicle *</label>
                <select 
                  required
                  value={expVehicle}
                  onChange={(e) => setExpVehicle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="">-- Select Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.regNo} value={v.regNo}>{v.regNo} - {v.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-505 dark:text-slate-400 mb-1 font-medium">Expense Category *</label>
                  <select 
                    required
                    value={expType}
                    onChange={(e) => setExpType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="Tolls">Tolls</option>
                    <option value="Parts">Parts & Tires</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Expense Cost ($) *</label>
                  <input 
                    type="number" 
                    required 
                    min="0.5"
                    value={expCost}
                    onChange={(e) => setExpCost(e.target.value)}
                    placeholder="e.g. 50"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Logged Date *</label>
                <input 
                  type="date" 
                  required
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-350 text-xs focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-555 dark:text-slate-400 mb-1 font-medium">Invoice Details / Description *</label>
                <input 
                  type="text" 
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="e.g. I-80 Highway tolls payment"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setIsExpenseOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Save Expense
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Expenses;
