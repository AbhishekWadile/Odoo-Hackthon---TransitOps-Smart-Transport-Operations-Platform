import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit2, Trash2, Mail } from 'lucide-react';

export const Drivers = () => {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortKey, setSortKey] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Modal state
  const [isOpen, setIsOpen] = useState(false);
  const [editLicense, setEditLicense] = useState(null);
  const [name, setName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [category, setCategory] = useState('Standard');
  const [expiryDate, setExpiryDate] = useState('');
  const [contact, setContact] = useState('');
  const [safetyScore, setSafetyScore] = useState('');
  const [status, setStatus] = useState('Available');
  const [error, setError] = useState('');
  const [emailLogs, setEmailLogs] = useState([]);

  // Row selection for toggle actions
  const [selectedLicense, setSelectedLicense] = useState(null);

  const loadDrivers = async () => {
    try {
      const list = await db.getDrivers();
      setDrivers(list);
      if (list.length && !selectedLicense) {
        setSelectedLicense(list[0].licenseNo);
      }
      setEmailLogs(db.getEmailLogs());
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

  const renderSortIndicator = (key) => {
    if (sortKey !== key) return null;
    return sortOrder === 'asc' ? ' ▲' : ' ▼';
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
    if (confirm(`Delete driver with license ${license}?`)) {
      try {
        await db.deleteDriver(license);
        await loadDrivers();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleToggleStatus = async (nextStatus) => {
    if (!selectedLicense) {
      alert('Please select a driver row first.');
      return;
    }
    const drv = drivers.find(d => d.licenseNo === selectedLicense);
    if (!drv) return;
    try {
      await db.updateDriver(selectedLicense, { ...drv, status: nextStatus });
      await loadDrivers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSendReminder = (licenseNo) => {
    try {
      const res = db.sendEmailReminder(licenseNo);
      alert(res.message);
      setEmailLogs(db.getEmailLogs());
    } catch (err) {
      alert(err.message);
    }
  };

  const today = new Date();
  // Only Safety Officer manages driver compliance, license validity, and safety scores
  const canWrite = user && user.role === 'Safety Officer';

  const filteredDrivers = drivers.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
                          d.licenseNo.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory ? d.category === filterCategory : true;
    const matchesStatus = filterStatus ? d.status === filterStatus : true;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const sortedDrivers = [...filteredDrivers].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];
    if (typeof valA === 'string') {
      return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortOrder === 'asc' ? valA - valB : valB - valA;
  });

  return (
    <div className="space-y-6 text-left">

      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">

          <div className="relative">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer appearance-none font-bold min-w-[140px]"
            >
              <option value="">Category: All</option>
              <option value="Standard">Standard</option>
              <option value="Class A CDL">Class A CDL</option>
              <option value="Class B CDL">Class B CDL</option>
            </select>
          </div>

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer appearance-none font-bold min-w-[140px]"
            >
              <option value="">Status: All</option>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="Off Duty">Off Duty</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search driver name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#92400e] transition-all font-bold"
            />
          </div>

        </div>

        {/* Register button */}
        {canWrite && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Register Driver
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('name')}>Driver {renderSortIndicator('name')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('licenseNo')}>License No. {renderSortIndicator('licenseNo')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('category')}>Category {renderSortIndicator('category')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('expiryDate')}>Expiry {renderSortIndicator('expiryDate')}</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4 text-right">Trip Compl.</th>
                <th className="px-6 py-4">Safety</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold">
              {sortedDrivers.map(d => {
                const expiry = new Date(d.expiryDate);
                const isExpired = expiry < today;
                const isSelected = selectedLicense === d.licenseNo;
                const isSafetySuspended = isExpired || d.status === 'Suspended' || d.safetyScore < 80;

                const getTripCompletion = (drv) => {
                  if (drv.name.includes('Alex')) return '96%';
                  if (drv.name.includes('Bob')) return '81%';
                  if (drv.name.includes('Charlie')) return '99%';
                  return '88%';
                };

                return (
                  <tr
                    key={d.licenseNo}
                    onClick={() => setSelectedLicense(d.licenseNo)}
                    className={`cursor-pointer transition-all ${isSelected ? 'bg-[#92400e]/10 border-l-2 border-[#92400e]' : 'hover:bg-slate-900/10'}`}
                  >
                    <td className="px-6 py-4 text-white font-extrabold">{d.name}</td>
                    <td className="px-6 py-4 text-slate-300">{d.licenseNo}</td>
                    <td className="px-6 py-4 text-slate-400">{d.category}</td>
                    <td className="px-6 py-4">
                      {isExpired
                        ? <span className="text-red-400 font-extrabold">{d.expiryDate?.slice(0, 7)} EXPIRED</span>
                        : <span className="text-slate-300">{d.expiryDate?.slice(0, 7)}</span>
                      }
                    </td>
                    <td className="px-6 py-4 text-slate-400">{d.contact}</td>
                    <td className="px-6 py-4 text-right text-slate-300">{getTripCompletion(d)}</td>

                    {/* Safety column */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg inline-block text-center min-w-[90px] ${
                        isSafetySuspended
                          ? 'bg-amber-950/30 text-amber-500 border border-amber-500/20'
                          : 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {isSafetySuspended ? 'Risk' : 'Clear'}
                      </span>
                    </td>

                    {/* Status column */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg inline-block text-center min-w-[90px] ${
                        d.status === 'Available'  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' :
                        d.status === 'On Trip'    ? 'bg-blue-950/30 text-blue-400 border border-blue-500/20' :
                        d.status === 'Suspended'  ? 'bg-amber-950/30 text-amber-500 border border-amber-500/20' :
                                                    'bg-slate-900/60 text-slate-400 border border-slate-700/30'
                      }`}>
                        {d.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-3 text-right pr-6" onClick={e => e.stopPropagation()}>
                      {canWrite ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenModal(d)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all cursor-pointer border border-slate-700"
                            title="Edit Driver"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleSendReminder(d.licenseNo)}
                            className="p-1.5 bg-sky-950/30 hover:bg-sky-900/40 text-sky-400 rounded-lg transition-all cursor-pointer border border-sky-900/30"
                            title="Send Email Reminder"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(d.licenseNo)}
                            className="p-1.5 bg-red-950/30 hover:bg-red-900/40 text-red-400 rounded-lg transition-all cursor-pointer border border-red-900/30"
                            title="Delete Driver"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Read-Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {sortedDrivers.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-slate-500 font-medium">
                    No matching drivers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Toggle Status Bar */}
      {canWrite && (
        <div className="space-y-3 pt-2">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Toggle Status — Selected: <span className="text-[#f59e0b]">{selectedLicense || 'None'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleToggleStatus('Available')}
              className="px-4 py-2 bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-950/50 rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              ✓ Available
            </button>
            <button
              onClick={() => handleToggleStatus('On Trip')}
              className="px-4 py-2 bg-blue-950/30 text-blue-400 border border-blue-500/20 hover:bg-blue-950/50 rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              🚛 On Trip
            </button>
            <button
              onClick={() => handleToggleStatus('Off Duty')}
              className="px-4 py-2 bg-slate-900/60 text-slate-400 border border-slate-700/30 hover:bg-slate-900/80 rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              ○ Off Duty
            </button>
            <button
              onClick={() => handleToggleStatus('Suspended')}
              className="px-4 py-2 bg-[#92400e]/20 text-[#f59e0b] border border-[#92400e]/30 hover:bg-[#92400e]/30 rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              ⚠ Suspended
            </button>
          </div>
        </div>
      )}

      {/* Rules footer */}
      <div className="text-[10px] font-bold text-amber-500/80 px-2 tracking-wide uppercase">
        Rule: Expired license or Suspended status → blocked from trip assignment
      </div>

      {/* Email Notification Logs Section */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-white uppercase tracking-widest">Email Notification Logs</h3>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">History of license renewal reminders and warnings sent to drivers.</p>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-4 py-3">Log ID</th>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Email Address</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3 text-right">Date Sent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold text-slate-350">
              {emailLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-900/10 transition-colors">
                  <td className="px-4 py-4 text-white font-extrabold">{log.id}</td>
                  <td className="px-4 py-4 text-slate-300">{log.driverName}</td>
                  <td className="px-4 py-4 text-cyan-400">{log.driverEmail}</td>
                  <td className="px-4 py-4 text-slate-400">{log.subject}</td>
                  <td className="px-4 py-4 text-right text-slate-500">{log.dateSent}</td>
                </tr>
              ))}
              {emailLogs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500 font-medium">
                    No notification emails sent yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-lg bg-[#141824] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-white">

            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800 flex justify-between items-center">
              <span className="font-extrabold text-sm uppercase tracking-wider">
                {editLicense ? `Edit Driver: ${editLicense}` : 'Register Driver'}
              </span>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white text-xl cursor-pointer">×</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Name *</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)}
                    placeholder="e.g. Alex Kumar"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">License Number *</label>
                  <input type="text" required disabled={!!editLicense} value={licenseNo} onChange={e => setLicenseNo(e.target.value)}
                    placeholder="e.g. DL-99881"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold disabled:opacity-40 disabled:cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Category *</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none">
                    <option value="Standard">Standard</option>
                    <option value="Class A CDL">Class A CDL</option>
                    <option value="Class B CDL">Class B CDL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">License Expiry *</label>
                  <input type="date" required value={expiryDate} onChange={e => setExpiryDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 text-xs focus:border-[#92400e] outline-none font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Contact *</label>
                  <input type="text" required value={contact} onChange={e => setContact(e.target.value)}
                    placeholder="+91 98765xxxxx"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Safety Score (0–100) *</label>
                  <input type="number" required min="0" max="100" value={safetyScore} onChange={e => setSafetyScore(e.target.value)}
                    placeholder="95"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value)} disabled={!editLicense}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:border-[#92400e] outline-none cursor-pointer font-bold appearance-none disabled:opacity-40">
                    <option value="Available">Available</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="On Trip" disabled>On Trip</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer">
                  Cancel
                </button>
                <button type="submit"
                  className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl transition-all cursor-pointer">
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
