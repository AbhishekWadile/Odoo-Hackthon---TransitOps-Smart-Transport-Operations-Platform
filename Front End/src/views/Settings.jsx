import React, { useState, useEffect } from 'react';

export const Settings = () => {
  const [depotName, setDepotName] = useState('Gandhinagar Depot GJ4');
  const [currency, setCurrency] = useState('INR (Rs)');
  const [distanceUnit, setDistanceUnit] = useState('Kilometers');
  const [successMsg, setSuccessMsg] = useState('');

  // Load settings from localStorage if exist
  useEffect(() => {
    const savedDepot = localStorage.getItem('transitops_depot_name');
    const savedCurrency = localStorage.getItem('transitops_currency');
    const savedUnit = localStorage.getItem('transitops_distance_unit');

    if (savedDepot) setDepotName(savedDepot);
    if (savedCurrency) setCurrency(savedCurrency);
    if (savedUnit) setDistanceUnit(savedUnit);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('transitops_depot_name', depotName);
    localStorage.setItem('transitops_currency', currency);
    localStorage.setItem('transitops_distance_unit', distanceUnit);
    
    setSuccessMsg('Settings saved successfully!');
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const rbacRules = [
    {
      role: 'Fleet Manager',
      fleet: '✓',
      drivers: '✓',
      trips: '—',
      fuelExp: '—',
      analytics: '✓'
    },
    {
      role: 'Dispatcher',
      fleet: 'View',
      drivers: '—',
      trips: '✓',
      fuelExp: '—',
      analytics: '—'
    },
    {
      role: 'Safety Officer',
      fleet: '—',
      drivers: '✓',
      trips: 'View',
      fuelExp: '—',
      analytics: '—'
    },
    {
      role: 'Financial Analyst',
      fleet: 'View',
      drivers: '—',
      trips: '—',
      fuelExp: '✓',
      analytics: '✓'
    }
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: GENERAL SETTINGS */}
        <div className="lg:col-span-5 bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest">General</h3>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl p-3 font-bold">
                {successMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Depot Name</label>
              <input
                type="text"
                value={depotName}
                onChange={(e) => setDepotName(e.target.value)}
                placeholder="Depot Name"
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Currency</label>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="Currency e.g. INR (Rs)"
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Distance Unit</label>
              <input
                type="text"
                value={distanceUnit}
                onChange={(e) => setDistanceUnit(e.target.value)}
                placeholder="Distance Unit e.g. Kilometers"
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
            >
              Save changes
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: ROLE-BASED ACCESS (RBAC) */}
        <div className="lg:col-span-7 bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest">Role-Based Access (RBAC)</h3>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Fleet</th>
                  <th className="px-4 py-3">Drivers</th>
                  <th className="px-4 py-3">Trips</th>
                  <th className="px-4 py-3">Fuel/Exp.</th>
                  <th className="px-4 py-3">Analytics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 text-xs font-bold text-slate-350">
                {rbacRules.map((rule) => (
                  <tr key={rule.role} className="hover:bg-slate-900/10 transition-colors">
                    <td className="px-4 py-4 text-white font-extrabold">{rule.role}</td>
                    <td className="px-4 py-4">
                      <span className={rule.fleet === '✓' ? 'text-emerald-400' : rule.fleet === 'View' ? 'text-cyan-400' : 'text-slate-600'}>
                        {rule.fleet}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={rule.drivers === '✓' ? 'text-emerald-400' : rule.drivers === 'View' ? 'text-cyan-400' : 'text-slate-600'}>
                        {rule.drivers}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={rule.trips === '✓' ? 'text-emerald-400' : rule.trips === 'View' ? 'text-cyan-400' : 'text-slate-600'}>
                        {rule.trips}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={rule.fuelExp === '✓' ? 'text-emerald-400' : rule.fuelExp === 'View' ? 'text-cyan-400' : 'text-slate-600'}>
                        {rule.fuelExp}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={rule.analytics === '✓' ? 'text-emerald-400' : rule.analytics === 'View' ? 'text-cyan-400' : 'text-slate-600'}>
                        {rule.analytics}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
