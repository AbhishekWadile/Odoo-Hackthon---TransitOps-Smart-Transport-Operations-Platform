import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit2, Trash2, FolderOpen, FileText, Calendar, Upload, Trash } from 'lucide-react';

export const Vehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Sorting State
  const [sortKey, setSortKey] = useState('regNo');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Document Vault State
  const [activeDocVeh, setActiveDocVeh] = useState(null); // Vehicle object when open
  const [docList, setDocList] = useState([]);
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('Registration');
  const [docExpiry, setDocExpiry] = useState('');
  const [uploadProgress, setUploadProgress] = useState(null); // null or 0 to 100

  // Asset Form State
  const [isOpen, setIsOpen] = useState(false);
  const [editReg, setEditReg] = useState(null);
  const [regNo, setRegNo] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('Heavy Truck');
  const [maxLoad, setMaxLoad] = useState('');
  const [odometer, setOdometer] = useState('');
  const [acquisitionCost, setAcquisitionCost] = useState('');
  const [status, setStatus] = useState('Available');
  const [error, setError] = useState('');

  const loadVehicles = async () => {
    try {
      setVehicles(await db.getVehicles());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  // Sorting handler
  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleOpenModal = (v = null) => {
    setError('');
    if (v) {
      setEditReg(v.regNo);
      setRegNo(v.regNo);
      setName(v.name);
      setType(v.type);
      setMaxLoad(v.maxLoad);
      setOdometer(v.odometer);
      setAcquisitionCost(v.acquisitionCost);
      setStatus(v.status);
    } else {
      setEditReg(null);
      setRegNo('');
      setName('');
      setType('Heavy Truck');
      setMaxLoad('');
      setOdometer('');
      setAcquisitionCost('');
      setStatus('Available');
    }
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = { regNo, name, type, maxLoad, odometer, acquisitionCost, status };

    try {
      if (editReg) {
        await db.updateVehicle(editReg, data);
      } else {
        await db.addVehicle(data);
      }
      setIsOpen(false);
      await loadVehicles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (reg) => {
    if (confirm(`Are you sure you want to delete vehicle ${reg}?`)) {
      try {
        await db.deleteVehicle(reg);
        await loadVehicles();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Document Vault modal open
  const handleOpenDocs = (v) => {
    setActiveDocVeh(v);
    setDocList(db.getVehicleDocuments(v.regNo));
    setDocName('');
    setDocExpiry('');
    setUploadProgress(null);
  };

  const handleAddDocSubmit = (e) => {
    e.preventDefault();
    if (!docName || !docExpiry) return;

    setUploadProgress(0);
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          try {
            db.addVehicleDocument(activeDocVeh.regNo, {
              name: docName,
              type: docType,
              expiryDate: docExpiry
            });
            setDocList(db.getVehicleDocuments(activeDocVeh.regNo));
            setDocName('');
            setDocExpiry('');
            setUploadProgress(null);
          } catch (err) {
            alert(err.message);
            setUploadProgress(null);
          }
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  const handleDeleteDoc = (docId) => {
    if (confirm('Are you sure you want to remove this document?')) {
      db.deleteVehicleDocument(docId);
      setDocList(db.getVehicleDocuments(activeDocVeh.regNo));
    }
  };

  // Filter list
  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.regNo.toLowerCase().includes(search.toLowerCase()) || 
                          v.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType ? v.type === filterType : true;
    const matchesStatus = filterStatus ? v.status === filterStatus : true;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Sort list
  const sortedVehicles = [...filteredVehicles].sort((a, b) => {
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

  const isManager = user && user.role === 'Fleet Manager';

  // Render sorting indicators
  const renderSortIndicator = (key) => {
    if (sortKey !== key) return null;
    return sortOrder === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer pr-8 appearance-none font-bold min-w-[140px]"
            >
              <option value="">Type: All</option>
              <option value="Heavy Truck">Heavy Truck</option>
              <option value="Cargo Van">Cargo Van</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
            </select>
          </div>

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white outline-none cursor-pointer pr-8 appearance-none font-bold min-w-[140px]"
            >
              <option value="">Status: All</option>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="In Shop">In Shop</option>
              <option value="Retired">Retired</option>
            </select>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search reg. no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#141824] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#92400e] transition-all font-bold"
            />
          </div>

        </div>

        {/* Action Button */}
        {isManager && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        )}
      </div>

      {/* Grid Table */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('regNo')}>Reg. No. (Unique) {renderSortIndicator('regNo')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('name')}>Name/Model {renderSortIndicator('name')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('type')}>Type {renderSortIndicator('type')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white text-right" onClick={() => handleSort('maxLoad')}>Capacity {renderSortIndicator('maxLoad')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white text-right" onClick={() => handleSort('odometer')}>Odometer {renderSortIndicator('odometer')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white text-right" onClick={() => handleSort('acquisitionCost')}>Acq. Cost {renderSortIndicator('acquisitionCost')}</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white" onClick={() => handleSort('status')}>Status {renderSortIndicator('status')}</th>
                <th className="px-6 py-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold text-slate-350">
              {sortedVehicles.map(v => (
                <tr key={v.regNo} className="hover:bg-slate-900/10 transition-all">
                  <td className="px-6 py-4 text-white font-extrabold">{v.regNo}</td>
                  <td className="px-6 py-4 text-slate-300">{v.name}</td>
                  <td className="px-6 py-4 text-slate-400">{v.type}</td>
                  <td className="px-6 py-4 text-right text-slate-300">{v.maxLoad.toLocaleString()} kg</td>
                  <td className="px-6 py-4 text-right text-slate-300">{v.odometer.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-slate-300">₹{v.acquisitionCost.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg inline-block text-center min-w-[90px] ${
                      v.status === 'Available' ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' :
                      v.status === 'On Trip' ? 'bg-blue-950/30 text-blue-400 border border-blue-500/20' :
                      v.status === 'In Shop' ? 'bg-amber-950/30 text-amber-500 border border-amber-500/20' :
                      'bg-red-950/30 text-red-400 border border-red-500/20'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right pr-6">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenDocs(v)}
                        className="p-1.5 bg-blue-500/10 hover:bg-blue-500/20 hover:text-white text-blue-400 rounded-lg transition-all cursor-pointer border border-blue-500/20"
                        title="Document Vault"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                      </button>
                      {isManager ? (
                        <>
                          <button
                            onClick={() => handleOpenModal(v)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all cursor-pointer border border-slate-700"
                            title="Edit Asset"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(v.regNo)}
                            className="p-1.5 bg-red-950/30 hover:bg-red-900/40 text-red-400 rounded-lg transition-all cursor-pointer border border-red-900/30"
                            title="Delete Asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Read-Only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {sortedVehicles.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500 font-medium">
                    No matching vehicles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rules banner at bottom */}
      <div className="text-[10px] font-bold text-amber-500/80 px-2 tracking-wide uppercase">
        Rule: Registration No. must be unique • Retired/In Shop vehicles are hidden from Trip Dispatcher
      </div>

      {/* 1. DOCUMENT VAULT MODAL */}
      {activeDocVeh && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Document Vault: {activeDocVeh.regNo}</h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{activeDocVeh.name}</p>
              </div>
              <button 
                onClick={() => setActiveDocVeh(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-medium cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Add document form (restricted to Manager) */}
              {isManager ? (
                <form onSubmit={handleAddDocSubmit} className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-200 dark:border-white/5 space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Upload New Document</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 font-semibold uppercase">Type</label>
                      <select 
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 rounded-lg text-xs outline-none"
                      >
                        <option value="Registration">Registration</option>
                        <option value="Insurance">Insurance Policy</option>
                        <option value="Permit">Permit Certificate</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 font-semibold uppercase">Document Name *</label>
                      <input 
                        type="text"
                        required
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        placeholder="e.g. Emission Compliance Cert"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 rounded-lg text-xs outline-none text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="flex-grow">
                      <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 font-semibold uppercase">Expiration Date *</label>
                      <input 
                        type="date"
                        required
                        value={docExpiry}
                        onChange={(e) => setDocExpiry(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 rounded-lg text-xs outline-none text-slate-600 dark:text-slate-300"
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={uploadProgress !== null}
                      className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadProgress !== null ? 'Uploading...' : 'Upload File'}
                    </button>
                  </div>

                  {uploadProgress !== null && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] text-slate-500">
                        <span>Uploading file...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                      </div>
                    </div>
                  )}
                </form>
              ) : (
                <div className="bg-slate-100 dark:bg-slate-900/10 p-3 rounded-lg border border-slate-200 dark:border-white/5 text-xxs text-slate-500 text-center font-medium">
                  Document uploads are restricted to Fleet Managers only.
                </div>
              )}

              {/* Documents table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1">
                  <FileText className="w-4 h-4 text-blue-500" />
                  Active Document Attachments
                </h4>
                
                <div className="max-h-[220px] overflow-y-auto border border-slate-200 dark:border-white/5 rounded-xl divide-y divide-slate-200 dark:divide-white/5">
                  {docList.map(doc => {
                    const isExpired = new Date(doc.expiryDate) < new Date();
                    return (
                      <div key={doc.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-all">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">{doc.name}</span>
                            <span className="px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider bg-slate-200 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-400">
                              {doc.type}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[10px] text-slate-500">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Expiry: {doc.expiryDate}</span>
                            <span>Uploaded: {doc.uploadDate}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                            isExpired ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                          }`}>
                            {isExpired ? 'Expired' : 'Active'}
                          </span>
                          
                          {isManager && (
                            <button
                              onClick={() => handleDeleteDoc(doc.id)}
                              className="p-1 hover:bg-red-500/10 hover:text-red-500 text-slate-400 rounded transition-all cursor-pointer"
                              title="Delete Document"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {docList.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-xs">
                      No document certificates attached to this asset.
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 2. ADD/EDIT ASSET FORM MODAL */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-scale text-slate-800 dark:text-white">
            
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-900/10">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {editReg ? `Edit Vehicle: ${editReg}` : 'Add New Vehicle'}
              </h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-medium cursor-pointer"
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
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Registration Number *</label>
                  <input 
                    type="text" 
                    required
                    disabled={!!editReg}
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    placeholder="e.g. VAN-05"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 disabled:bg-slate-200 dark:disabled:bg-slate-900/50 disabled:text-slate-500 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Model / Name *</label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mercedes Sprinter"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Vehicle Type *</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="Heavy Truck">Heavy Truck</option>
                    <option value="Cargo Van">Cargo Van</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Max Load Capacity (kg) *</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={maxLoad}
                    onChange={(e) => setMaxLoad(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Current Odometer (km) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    placeholder="e.g. 12000"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Acquisition Cost (₹) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={acquisitionCost}
                    onChange={(e) => setAcquisitionCost(e.target.value)}
                    placeholder="e.g. 52000"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Vehicle Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={!editReg}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-white/5 rounded-lg text-slate-650 dark:text-slate-300 text-xs focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="Available">Available</option>
                    <option value="In Shop">In Shop</option>
                    <option value="On Trip" disabled>On Trip</option>
                    <option value="Retired">Retired</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-350 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-amber-900/10"
                >
                  Save Asset
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Vehicles;
