import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { useAuth } from '../context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  ArcElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { 
  Truck, 
  CheckCircle2, 
  Wrench, 
  Route, 
  Clock, 
  Percent, 
  ShieldAlert, 
  AlertTriangle, 
  TrendingUp, 
  Bell, 
  Navigation2,
  Mail,
  Send,
  Check
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [financials, setFinancials] = useState([]);
  const [activeTrips, setActiveTrips] = useState([]);
  const [openMaint, setOpenMaint] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  // Toast Notification state
  const [toast, setToast] = useState('');

  // Completion modal state
  const [completionTrip, setCompletionTrip] = useState(null);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [odoError, setOdoError] = useState('');

  const loadData = async () => {
    try {
      const statsData = await db.getDashboardStats();
      const finData = await db.getVehicleFinancials();
      const tripsData = await db.getTrips();
      const maintData = await db.getMaintenanceLogs();
      const vehiclesData = await db.getVehicles();
      const driversData = await db.getDrivers();

      setStats(statsData);
      setFinancials(finData);
      setActiveTrips(tripsData.filter(t => t.status === 'Dispatched'));
      setOpenMaint(maintData.filter(m => m.status === 'Open'));
      setVehicles(vehiclesData);
      setDrivers(driversData);
      setEmailLogs(db.getEmailLogs().slice(0, 4));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!stats) return <div className="text-slate-400">Loading metrics...</div>;

  // Chart 1: Bar Chart financials
  const barChartData = {
    labels: financials.map(f => f.regNo),
    datasets: [
      {
        label: 'Revenue ($)',
        data: financials.map(f => f.revenue),
        backgroundColor: 'rgba(59, 130, 246, 0.65)',
        borderColor: '#3b82f6',
        borderWidth: 1,
      },
      {
        label: 'Total Expenses ($)',
        data: financials.map(f => f.totalCost),
        backgroundColor: 'rgba(244, 63, 94, 0.65)',
        borderColor: '#f43f5e',
        borderWidth: 1,
      }
    ]
  };

  // Chart 2: Doughnut Fleet Distribution
  // Chart 2: Doughnut Fleet Distribution (using vehicles state)
  const statusCounts = { Available: 0, 'On Trip': 0, 'In Shop': 0, Retired: 0 };
  vehicles.forEach(v => {
    if (statusCounts[v.status] !== undefined) {
      statusCounts[v.status]++;
    }
  });

  const doughnutData = {
    labels: ['Available', 'On Trip', 'In Shop', 'Retired'],
    datasets: [
      {
        data: [statusCounts.Available, statusCounts['On Trip'], statusCounts['In Shop'], statusCounts.Retired],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',  // emerald
          'rgba(59, 130, 246, 0.7)',   // blue
          'rgba(245, 158, 11, 0.7)',   // amber
          'rgba(100, 116, 139, 0.7)'   // slate
        ],
        borderColor: [
          '#10b981',
          '#3b82f6',
          '#f59e0b',
          '#64748b'
        ],
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(100, 116, 139, 0.08)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', weight: '500' } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Outfit', weight: '500' } }
      }
    },
    plugins: {
      legend: {
        labels: { color: '#64748b', font: { family: 'Outfit', size: 11, weight: '500' } }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#64748b', font: { family: 'Outfit', size: 11, weight: '550' } }
      }
    }
  };

  // Dispatch Simulated Email Expiry Reminders
  const handleSendReminder = async (licenseNo) => {
    try {
      const res = db.sendEmailReminder(licenseNo);
      setToast(res.message);
      await loadData();
      
      // Auto dismiss toast after 4s
      setTimeout(() => {
        setToast('');
      }, 4500);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleOpenCompleteModal = (trip) => {
    const v = vehicles.find(item => item.regNo.toUpperCase() === trip.vehicleRegNo.toUpperCase());
    setCompletionTrip({
      ...trip,
      currentOdometer: v ? v.odometer : 0
    });
    setFinalOdo('');
    setFuelConsumed('');
    setFuelCost('');
    setOdoError('');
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
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const canComplete = user && (user.role === 'Fleet Manager' || user.role === 'Driver');
  const canSendReminders = user && (user.role === 'Fleet Manager' || user.role === 'Safety Officer');

  return (
    <div className="space-y-8 relative">
      
      {/* Toast simulated notifications block */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] max-w-sm bg-slate-900 border-2 border-emerald-500 rounded-2xl shadow-2xl p-4 text-xs flex gap-3 text-slate-100 animate-slide-in-right">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <Mail className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <div className="font-bold text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Email Transmitted
            </div>
            <p className="mt-0.5 text-slate-350">{toast}</p>
          </div>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        {/* KPI: Active Vehicles */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-blue-500 shadow-sm">
          <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.activeVehicles}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Vehicles</div>
          </div>
        </div>

        {/* KPI: Available Vehicles */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-emerald-500 shadow-sm">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.availableVehicles}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Available Vehicles</div>
          </div>
        </div>

        {/* KPI: In Shop */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-amber-500 shadow-sm">
          <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center shrink-0">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.maintenanceVehicles}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vehicles in Shop</div>
          </div>
        </div>

        {/* KPI: Active Trips */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-cyan-500 shadow-sm">
          <div className="w-12 h-12 bg-cyan-500/10 text-cyan-400 rounded-xl flex items-center justify-center shrink-0">
            <Route className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.activeTrips}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Trips</div>
          </div>
        </div>

        {/* KPI: Pending Trips */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-purple-500 shadow-sm">
          <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.pendingTrips}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Trips</div>
          </div>
        </div>

        {/* KPI: Fleet Utilization */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-xl p-5 flex items-center gap-4 relative overflow-hidden before:content-[''] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-rose-500 shadow-sm">
          <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-xl flex items-center justify-center shrink-0">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold dark:text-white text-slate-900">{stats.utilization}%</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fleet Utilization</div>
          </div>
        </div>

      </div>

      {/* Visual Analytics Charts Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Visual Chart 1: Bar profitability */}
        <div className="xl:col-span-2 bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm">
          <span className="flex items-center gap-2 font-bold text-base dark:text-white text-slate-900 mb-6">
            <TrendingUp className="text-blue-500 w-5 h-5" />
            Operational Profitability Per Vehicle
          </span>
          <div className="h-[280px] w-full">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Visual Chart 2: Doughnut distribution */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm">
          <span className="flex items-center gap-2 font-bold text-base dark:text-white text-slate-900 mb-6">
            <Percent className="text-blue-500 w-5 h-5" />
            Fleet Status Shares
          </span>
          <div className="h-[280px] w-full">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

      </div>

      {/* Alerts Feed and Simulated Email Logs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Alerts feed */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-5 border-b border-slate-200 dark:border-white/5 pb-3">
            <span className="flex items-center gap-2 font-bold text-base dark:text-white text-slate-900">
              <Bell className="text-blue-500 w-5 h-5" />
              Safety & Workshop Warnings Alert
            </span>
          </div>
          
          <div className="overflow-y-auto space-y-3 max-h-[260px] pr-1 flex-grow">
            {stats.licenseAlerts.map((alert, idx) => {
              const isExpired = alert.status === 'EXPIRED';
              return (
                <div key={idx} className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                  isExpired 
                    ? 'bg-red-500/5 border-red-500/10 text-red-700 dark:text-red-200' 
                    : 'bg-amber-500/5 border-amber-500/10 text-amber-700 dark:text-amber-200'
                }`}>
                  <div className="flex gap-3">
                    {isExpired ? <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-red-500 mt-0.5" /> : <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-amber-500 mt-0.5" />}
                    <div>
                      <h4 className="text-xs font-bold">{isExpired ? 'EXPIRED Driver License' : 'License Expiring Soon'}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Driver: <strong>{alert.driver}</strong> ({alert.licenseNo}). Expires on: {alert.date}</p>
                    </div>
                  </div>
                  
                  {canSendReminders && (
                    <button
                      onClick={() => handleSendReminder(alert.licenseNo)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold text-[10px] rounded-lg cursor-pointer shrink-0 transition-all shadow"
                    >
                      <Send className="w-2.5 h-2.5" /> Send Reminder
                    </button>
                  )}
                </div>
              );
            })}

            {openMaint.map((m) => (
              <div key={m.id} className="flex items-start gap-3 p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-xl text-amber-750 dark:text-amber-200">
                <Wrench className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold">Vehicle in Shop (Workshop Maintenance)</h4>
                  <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-0.5">Vehicle: <strong>{m.vehicleRegNo}</strong> ({m.type}). Estimated Cost: <strong>${m.cost}</strong></p>
                </div>
              </div>
            ))}

            {stats.licenseAlerts.length === 0 && openMaint.length === 0 && (
              <div className="flex flex-col items-center justify-center text-center h-full text-slate-500 py-10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/60 mb-2" />
                <span className="text-xs font-semibold">No warnings active. Safe for dispatch!</span>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Simulated Reminders Log list */}
        <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-5 border-b border-slate-200 dark:border-white/5 pb-3">
            <span className="flex items-center gap-2 font-bold text-base dark:text-white text-slate-900">
              <Mail className="text-blue-500 w-5 h-5" />
              Reminders Transmission Logs
            </span>
          </div>
          
          <div className="overflow-y-auto space-y-3 max-h-[260px] pr-1 flex-grow">
            {emailLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-xl space-y-1">
                <div className="flex justify-between items-center text-[8px] text-slate-400 font-bold">
                  <span>{log.id}</span>
                  <span>{log.dateSent}</span>
                </div>
                <h5 className="text-[10px] font-bold text-slate-900 dark:text-white truncate">{log.subject}</h5>
                <p className="text-[9px] text-slate-500 dark:text-slate-400">To: {log.driverName} ({log.driverEmail})</p>
              </div>
            ))}
            {emailLogs.length === 0 && (
              <div className="flex flex-col items-center justify-center text-center h-full text-slate-500 py-10">
                <Mail className="w-7 h-7 text-slate-500/50 mb-1" />
                <span className="text-[10px]">No notification dispatches generated yet.</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Dispatched Logs Table */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-white/5">
          <span className="flex items-center gap-2 font-bold text-base dark:text-white text-slate-900">
            <Navigation2 className="text-blue-500 w-5 h-5 rotate-45" />
            Live Operations - En Transit
          </span>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4">Trip ID</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Driver</th>
                <th className="px-6 py-4 text-right">Cargo Load</th>
                <th className="px-6 py-4 text-right">Distance</th>
                <th className="px-6 py-4 text-right">Revenue</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Completion Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {activeTrips.map(t => {
                const driverObj = drivers.find(d => d.licenseNo === t.driverLicenseNo);
                return (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                    <td className="px-6 py-4 font-bold">{t.id}</td>
                    <td className="px-6 py-4">{t.source} → {t.destination}</td>
                    <td className="px-6 py-4 font-semibold text-cyan-500 dark:text-cyan-400">{t.vehicleRegNo}</td>
                    <td className="px-6 py-4">{driverObj ? driverObj.name : t.driverLicenseNo}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-right">{t.cargoWeight} kg</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-right">{t.distance} km</td>
                    <td className="px-6 py-4 text-emerald-500 dark:text-emerald-400 font-semibold text-right">${t.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide bg-cyan-500/10 text-cyan-400 rounded-full">
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canComplete ? (
                        <button
                          onClick={() => handleOpenCompleteModal(t)}
                          className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow hover:shadow-emerald-500/10"
                        >
                          Complete
                        </button>
                      ) : (
                        <span className="text-slate-500 text-xs">Locked</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {activeTrips.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No active dispatches currently on the road.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Trip Modal */}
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
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Assigned Vehicle</label>
                <input 
                  type="text" 
                  value={completionTrip.vehicleRegNo} 
                  disabled 
                  className="w-full px-3.5 py-2.5 bg-slate-200 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-lg text-slate-550 text-xs cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Current Odo (km)</label>
                  <input 
                    type="number" 
                    value={completionTrip.currentOdometer} 
                    disabled 
                    className="w-full px-3.5 py-2.5 bg-slate-200 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-lg text-slate-550 text-xs cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Final Odometer *</label>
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
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Fuel Consumed (L) *</label>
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
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Fuel Cost ($) *</label>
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
export default Dashboard;
