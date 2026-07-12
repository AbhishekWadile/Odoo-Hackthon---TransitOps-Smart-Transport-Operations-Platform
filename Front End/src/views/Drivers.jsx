import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit2, Trash2, ShieldAlert, AlertTriangle } from 'lucide-react';

export const Drivers = () => {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Sorting State
  const [sortKey, setSortKey] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [editLicense, setEditLicense] = useState(null); // null if adding
  const [name, setName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [category, setCategory] = useState('Standard');
  const [expiryDate, setExpiryDate] = useState('');
  const [contact, setContact] = useState('');
  const [safetyScore, setSafetyScore] = useState('');
  const [status, setStatus] = useState('Available');
  const [error, setError] = useState('');

  const loadDrivers = async () => {
    try {
      setDrivers(await db.getDrivers());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleOpenModal = (d = null) => {
    setError('');
    if (d) {
      setEditLicense(d.licenseNo);
      setName(d.name);
      setLicenseNo(d.licenseNo);
      setCategory(d.category);
      setExpiryDate(d.expiryDate);
      setContact(d.contact);
      setSafetyScore(d.safetyScore);
      setStatus(d.status);
    } else {
      setEditLicense(null);
      setName('');
      setLicenseNo('');
      setCategory('Standard');
      setExpiryDate('');
      setContact('');
      setSafetyScore('');
      setStatus('Available');
    }
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = { name, licenseNo, category, expiryDate, contact, safetyScore, status };

    try {
      if (editLicense) {
        await db.updateDriver(editLicense, data);
      } else {
        await db.addDriver(data);
      }
      setIsOpen(false);
      await loadDrivers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (license) => {
    if (confirm(`Are you sure you want to delete driver with license ${license}?`)) {
      try {
        await db.deleteDriver(license);
        await loadDrivers();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Filter list
  const filteredDrivers = drivers.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || 
                          d.licenseNo.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory ? d.category === filterCategory : true;
    const matchesStatus = filterStatus ? d.status === filterStatus : true;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Sort list
  const sortedDrivers = [...filteredDrivers].sort((a, b) => {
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

  const today = new Date();
  const canWrite = user && (user.role === 'Fleet Manager' || user.role === 'Safety Officer');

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
              placeholder="Search Driver Name or License..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white text-xs placeholder:text-slate-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-600 dark:text-slate-300 focus:border-blue-500 outline-none transition-all cursor-pointer font-medium"
          >
            <option value="">All Categories</option>
            <option value="Standard">Standard</option>
            <option value="Class A CDL">Class A CDL</option>
            <option value="Class B CDL">Class B CDL</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-600 dark:text-slate-300 focus:border-blue-500 outline-none transition-all cursor-pointer font-medium"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="Off Duty">Off Duty</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        {/* Action Button */}
        {canWrite && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Register Driver
          </button>
        )}
      </div>

      {/* Grid Table */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('name')}>Driver Name {renderSortIndicator('name')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('licenseNo')}>License Number {renderSortIndicator('licenseNo')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('category')}>Category {renderSortIndicator('category')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('expiryDate')}>Expiry Date {renderSortIndicator('expiryDate')}</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('safetyScore')}>Safety Score {renderSortIndicator('safetyScore')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-blue-500" onClick={() => handleSort('status')}>Status {renderSortIndicator('status')}</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {sortedDrivers.map(d => {
                const expiry = new Date(d.expiryDate);
                const isExpired = expiry < today;
                const isExpiringSoon = !isExpired && (expiry.getTime() - today.getTime() <= 30 * 24 * 60 * 60 * 1000);

                let safetyClass = 'text-emerald-500 dark:text-emerald-400';
                if (d.safetyScore < 80) safetyClass = 'text-rose-555 dark:text-rose-400';
                else if (d.safetyScore < 90) safetyClass = 'text-amber-555 dark:text-amber-400';

                return (
                  <tr key={d.licenseNo} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                    <td className="px-6 py-4 font-bold">{d.name}</td>
                    <td className="px-6 py-4">{d.licenseNo}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{d.category}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span>{d.expiryDate}</span>
                        {isExpired && (
                          <span className="flex items-center gap-0.5 text-xs text-red-500 font-semibold bg-red-500/10 px-1.5 py-0.5 rounded">
                            <ShieldAlert className="w-3 h-3 shrink-0" /> Expired
                          </span>
                        )}
                        {isExpiringSoon && (
                          <span className="flex items-center gap-0.5 text-xs text-amber-500 font-semibold bg-amber-500/10 px-1.5 py-0.5 rounded">
                            <AlertTriangle className="w-3 h-3 shrink-0" /> Warn
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{d.contact}</td>
                    <td className="px-6 py-4">
                      <span className={`font-bold ${safetyClass}`}>{d.safetyScore}/100</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full ${
                        d.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400' :
                        d.status === 'On Trip' ? 'bg-blue-500/10 text-blue-400' :
                        d.status === 'Suspended' ? 'bg-red-500/10 text-red-400' :
                        'bg-slate-500/10 text-slate-500 dark:text-slate-400'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canWrite ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenModal(d)}
                            className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-all cursor-pointer"
                            title="Edit Operator"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(d.licenseNo)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-all cursor-pointer"
                            title="Delete Operator"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">View Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {sortedDrivers.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No drivers found matching search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {editLicense ? `Edit Driver Profile: ${editLicense}` : 'Register Driver Profile'}
              </h3>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Driver Full Name *</label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">License Number *</label>
                  <input 
                    type="text" 
                    required
                    disabled={!!editLicense}
                    value={licenseNo}
                    onChange={(e) => setLicenseNo(e.target.value)}
                    placeholder="e.g. DL-99881"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 disabled:bg-slate-200 dark:disabled:bg-slate-900/50 disabled:text-slate-505 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">License Category *</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Class A CDL">Class A CDL</option>
                    <option value="Class B CDL">Class B CDL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">License Expiry Date *</label>
                  <input 
                    type="date" 
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Contact Number *</label>
                  <input 
                    type="text" 
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Safety Score (0-100) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    max="100"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(e.target.value)}
                    placeholder="100"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Driver Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={!editLicense}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="Available">Available</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="On Trip" disabled>On Trip</option>
                    <option value="Suspended">Suspended</option>
                  </select>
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
                  Save Driver
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Drivers;
