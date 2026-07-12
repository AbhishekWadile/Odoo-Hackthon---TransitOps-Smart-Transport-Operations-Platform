import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Fuel, Receipt, Plus, Search, TrendingUp, DollarSign, Droplets } from 'lucide-react';

export const Expenses = () => {
  const { user } = useAuth();
  const [fuelLogs, setFuelLogs]   = useState([]);
  const [expenses, setExpenses]   = useState([]);
  const [vehicles, setVehicles]   = useState([]);
  const [loading, setLoading]     = useState(true);

  // Search/filter
  const [searchFuel, setSearchFuel]       = useState('');
  const [searchExpense, setSearchExpense] = useState('');
  const [filterType, setFilterType]       = useState('');

  // Fuel modal
  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [fuelVehicle, setFuelVehicle] = useState('');
  const [fuelLiters, setFuelLiters]   = useState('');
  const [fuelCost, setFuelCost]       = useState('');
  const [fuelDate, setFuelDate]       = useState('');
  const [fuelError, setFuelError]     = useState('');

  // Expense modal
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [expVehicle, setExpVehicle] = useState('');
  const [expType, setExpType]       = useState('Tolls');
  const [expCost, setExpCost]       = useState('');
  const [expDate, setExpDate]       = useState('');
  const [expDesc, setExpDesc]       = useState('');
  const [expError, setExpError]     = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [fl, ex, veh] = await Promise.all([
        db.getFuelLogs(),
        db.getExpenses(),
        db.getVehicles()
      ]);
      setFuelLogs(fl);
      setExpenses(ex);
      setVehicles(veh);
    } catch (err) {
      console.error('Expenses load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleFuelSubmit = async (e) => {
    e.preventDefault();
    setFuelError('');
    try {
      await db.addFuelLog({ vehicleRegNo: fuelVehicle, liters: fuelLiters, cost: fuelCost, date: fuelDate });
      setIsFuelOpen(false);
      setFuelVehicle(''); setFuelLiters(''); setFuelCost(''); setFuelDate('');
      await loadData();
    } catch (err) {
      setFuelError(err.message);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setExpError('');
    try {
      await db.addExpense({ vehicleRegNo: expVehicle, type: expType, cost: expCost, date: expDate, description: expDesc });
      setIsExpenseOpen(false);
      setExpVehicle(''); setExpType('Tolls'); setExpCost(''); setExpDate(''); setExpDesc('');
      await loadData();
    } catch (err) {
      setExpError(err.message);
    }
  };

  // Safe string match — handles null/undefined
  const safeMatch = (val, query) =>
    typeof val === 'string' ? val.toLowerCase().includes(query.toLowerCase()) : false;

  const filteredFuel = fuelLogs.filter(f =>
    safeMatch(f.vehicleRegNo, searchFuel) || safeMatch(f.tripId, searchFuel)
  );

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = safeMatch(e.vehicleRegNo, searchExpense) || safeMatch(e.description, searchExpense);
    const matchesType   = filterType ? e.type === filterType : true;
    return matchesSearch && matchesType;
  });

  // Only Fleet Manager logs fuel & expenses; Financial Analyst is read-only reviewer
  const canWrite = user && user.role === 'Fleet Manager';

  // Summary KPIs
  const totalFuelCost   = fuelLogs.reduce((s, f) => s + (f.cost || 0), 0);
  const totalFuelLiters = fuelLogs.reduce((s, f) => s + (f.liters || 0), 0);
  const totalExpCost    = expenses.reduce((s, e) => s + (e.cost || 0), 0);
  const totalSpend      = totalFuelCost + totalExpCost;

  const expenseTypeColors = {
    Fuel:        'bg-blue-950/40 text-blue-400 border-blue-500/20',
    Maintenance: 'bg-amber-950/40 text-amber-400 border-amber-500/20',
    Tolls:       'bg-purple-950/40 text-purple-400 border-purple-500/20',
    Parts:       'bg-emerald-950/40 text-emerald-400 border-emerald-500/20',
    Other:       'bg-slate-900/60 text-slate-400 border-slate-700/30',
  };

  const inputCls = 'w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold';
  const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40 text-slate-500 text-sm font-bold">
        Loading financial data...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Spend', value: `$${totalSpend.toLocaleString()}`,        icon: <DollarSign className="w-4 h-4" />, color: 'text-[#f59e0b]',  bg: 'bg-[#92400e]/15 border-[#92400e]/30' },
          { label: 'Fuel Cost',   value: `$${totalFuelCost.toLocaleString()}`,      icon: <Fuel        className="w-4 h-4" />, color: 'text-blue-400',   bg: 'bg-blue-950/30 border-blue-500/20' },
          { label: 'Fuel Volume', value: `${totalFuelLiters.toLocaleString()} L`,  icon: <Droplets    className="w-4 h-4" />, color: 'text-cyan-400',    bg: 'bg-cyan-950/30 border-cyan-500/20' },
          { label: 'Other Costs', value: `$${totalExpCost.toLocaleString()}`,      icon: <TrendingUp  className="w-4 h-4" />, color: 'text-purple-400', bg: 'bg-purple-950/30 border-purple-500/20' },
        ].map(({ label, value, icon, color, bg }) => (
          <div key={label} className={`${bg} border rounded-2xl px-5 py-4 flex items-center gap-3`}>
            <div className={`${color} opacity-80`}>{icon}</div>
            <div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{label}</div>
              <div className={`text-lg font-extrabold ${color}`}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── FUEL PURCHASE LOGS ── */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Fuel className="text-blue-400 w-5 h-5" />
            <div>
              <h2 className="text-sm font-extrabold text-white uppercase tracking-wide">Fuel Purchase Logs</h2>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">Liters filled and cost details per vehicle asset.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search vehicle / trip..."
                value={searchFuel}
                onChange={e => setSearchFuel(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:border-[#92400e] outline-none font-bold"
              />
            </div>
            {canWrite && (
              <button
                onClick={() => { setFuelError(''); setFuelDate(new Date().toISOString().split('T')[0]); setIsFuelOpen(true); }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Log Fuel
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Log ID</th>
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Liters</th>
                <th className="px-6 py-4">Total Cost</th>
                <th className="px-6 py-4">Purchase Date</th>
                <th className="px-6 py-4">Linked Trip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold">
              {filteredFuel.map(f => (
                <tr key={f.id} className="hover:bg-slate-900/10 transition-colors">
                  <td className="px-6 py-4 text-slate-400">{f.id}</td>
                  <td className="px-6 py-4 font-extrabold text-cyan-400">{f.vehicleRegNo}</td>
                  <td className="px-6 py-4 text-slate-300">{(f.liters || 0).toLocaleString()} L</td>
                  <td className="px-6 py-4 text-[#f59e0b] font-extrabold">${(f.cost || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-400">{f.date}</td>
                  <td className="px-6 py-4">
                    {f.tripId
                      ? <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-950/40 text-blue-400 border border-blue-500/20 rounded">{f.tripId}</span>
                      : <span className="text-[10px] text-slate-600 italic">Direct Purchase</span>
                    }
                  </td>
                </tr>
              ))}
              {filteredFuel.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-600 text-xs">
                    No fuel purchase logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── GENERAL OPERATING EXPENSES ── */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Receipt className="text-purple-400 w-5 h-5" />
            <div>
              <h2 className="text-sm font-extrabold text-white uppercase tracking-wide">General Operating Expenses</h2>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">Tolls, parts, workshop, and other fleet costs.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search vehicle / details..."
                value={searchExpense}
                onChange={e => setSearchExpense(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#141824] border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:border-[#92400e] outline-none font-bold"
              />
            </div>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="px-3 py-2 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white focus:border-[#92400e] outline-none font-bold cursor-pointer appearance-none"
            >
              <option value="">All Types</option>
              <option value="Fuel">Fuel</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Tolls">Tolls</option>
              <option value="Parts">Parts &amp; Tires</option>
              <option value="Other">Other</option>
            </select>
            {canWrite && (
              <button
                onClick={() => { setExpError(''); setExpDate(new Date().toISOString().split('T')[0]); setIsExpenseOpen(true); }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Log Expense
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Cost</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold">
              {filteredExpenses.map(e => (
                <tr key={e.id} className="hover:bg-slate-900/10 transition-colors">
                  <td className="px-6 py-4 text-slate-400">{e.id}</td>
                  <td className="px-6 py-4 font-extrabold text-cyan-400">{e.vehicleRegNo}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg border ${expenseTypeColors[e.type] || expenseTypeColors.Other}`}>
                      {e.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#f59e0b] font-extrabold">${(e.cost || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-400">{e.date}</td>
                  <td className="px-6 py-4 text-slate-400 truncate max-w-[180px]">{e.description || '—'}</td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-600 text-xs">
                    No general operating expenses recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── LOG FUEL MODAL ── */}
      {isFuelOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-[#141824] border border-slate-800 rounded-2xl shadow-2xl text-white">
            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800 flex justify-between items-center">
              <span className="font-extrabold text-sm uppercase tracking-wider">Record Fuel Purchase</span>
              <button onClick={() => setIsFuelOpen(false)} className="text-slate-400 hover:text-white text-xl cursor-pointer">×</button>
            </div>
            <form onSubmit={handleFuelSubmit} className="p-6 space-y-4 text-left">
              {fuelError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 font-bold">{fuelError}</div>
              )}
              <div>
                <label className={labelCls}>Select Vehicle *</label>
                <select required value={fuelVehicle} onChange={e => setFuelVehicle(e.target.value)}
                  className={inputCls + ' cursor-pointer appearance-none'}>
                  <option value="">-- Select Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.regNo} value={v.regNo}>{v.regNo} — {v.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Liters *</label>
                  <input type="number" required step="0.01" min="0.1"
                    value={fuelLiters} onChange={e => setFuelLiters(e.target.value)}
                    placeholder="e.g. 120" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Total Cost ($) *</label>
                  <input type="number" required min="0.5"
                    value={fuelCost} onChange={e => setFuelCost(e.target.value)}
                    placeholder="e.g. 240" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Date *</label>
                <input type="date" required
                  value={fuelDate} onChange={e => setFuelDate(e.target.value)}
                  className={inputCls} />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsFuelOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl cursor-pointer">Save Fuel Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── LOG EXPENSE MODAL ── */}
      {isExpenseOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-[#141824] border border-slate-800 rounded-2xl shadow-2xl text-white">
            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800 flex justify-between items-center">
              <span className="font-extrabold text-sm uppercase tracking-wider">Record Operational Expense</span>
              <button onClick={() => setIsExpenseOpen(false)} className="text-slate-400 hover:text-white text-xl cursor-pointer">×</button>
            </div>
            <form onSubmit={handleExpenseSubmit} className="p-6 space-y-4 text-left">
              {expError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 font-bold">{expError}</div>
              )}
              <div>
                <label className={labelCls}>Select Vehicle *</label>
                <select required value={expVehicle} onChange={e => setExpVehicle(e.target.value)}
                  className={inputCls + ' cursor-pointer appearance-none'}>
                  <option value="">-- Select Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.regNo} value={v.regNo}>{v.regNo} — {v.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Category *</label>
                  <select required value={expType} onChange={e => setExpType(e.target.value)}
                    className={inputCls + ' cursor-pointer appearance-none'}>
                    <option value="Tolls">Tolls</option>
                    <option value="Parts">Parts &amp; Tires</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Amount ($) *</label>
                  <input type="number" required min="0.5"
                    value={expCost} onChange={e => setExpCost(e.target.value)}
                    placeholder="e.g. 50" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Date *</label>
                <input type="date" required
                  value={expDate} onChange={e => setExpDate(e.target.value)}
                  className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Description / Reference *</label>
                <input type="text" required
                  value={expDesc} onChange={e => setExpDesc(e.target.value)}
                  placeholder="e.g. I-80 Highway tolls" className={inputCls} />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsExpenseOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl cursor-pointer">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Expenses;
