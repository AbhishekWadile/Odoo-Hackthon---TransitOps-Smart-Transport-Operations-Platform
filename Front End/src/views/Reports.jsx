import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const Reports = () => {
  const [financials, setFinancials] = useState([]);
  const [kpis, setKpis] = useState({
    fuelEfficiency: '8.4 km/l',
    fleetUtilization: '81%',
    operationalCost: '34,070',
    vehicleRoi: '14.2%'
  });
  const [costliestVehicles, setCostliestVehicles] = useState([
    { regNo: 'TRUCK-11', percentage: 90, cost: 18500, colorClass: 'bg-red-500' },
    { regNo: 'MINI-03', percentage: 40, cost: 8200, colorClass: 'bg-amber-500' },
    { regNo: 'VAN-05', percentage: 15, cost: 3100, colorClass: 'bg-blue-500' }
  ]);

  const loadData = async () => {
    try {
      const finData = await db.getVehicleFinancials();
      setFinancials(finData);

      // Compute dynamic values if database has records
      if (finData && finData.length > 0) {
        // Fuel efficiency
        const avgEff = (finData.reduce((acc, curr) => acc + parseFloat(curr.efficiency || 0), 0) / finData.length).toFixed(1);
        
        // Operational Cost
        const totalOpCost = finData.reduce((acc, curr) => acc + parseFloat(curr.totalCost || 0), 0);
        
        // ROI
        const avgRoi = (finData.reduce((acc, curr) => acc + parseFloat(curr.roi || 0), 0) / finData.length).toFixed(1);

        // Fetch dashboard statistics for utilization
        let fleetUtil = '81%';
        try {
          const stats = await db.getDashboardStats();
          if (stats && stats.utilization) {
            fleetUtil = `${stats.utilization}%`;
          }
        } catch (e) {
          console.error('Failed to load dashboard stats for reports', e);
        }

        setKpis({
          fuelEfficiency: `${avgEff} km/l`,
          fleetUtilization: fleetUtil,
          operationalCost: '₹' + totalOpCost.toLocaleString(undefined, { maximumFractionDigits: 0 }),
          vehicleRoi: `${avgRoi}%`
        });

        // Top Costliest Vehicles
        const sortedByCost = [...finData]
          .sort((a, b) => b.totalCost - a.totalCost)
          .slice(0, 3);
        
        const maxCost = sortedByCost[0]?.totalCost || 1;
        const mappedCostliest = sortedByCost.map((v, index) => {
          const pct = Math.max(Math.round((v.totalCost / maxCost) * 100), 10);
          const colors = ['bg-[#ef4444]', 'bg-[#d97706]', 'bg-[#3b82f6]'];
          return {
            regNo: v.regNo,
            percentage: pct,
            cost: v.totalCost,
            colorClass: colors[index] || 'bg-slate-500'
          };
        });

        // If less than 3, pad with mock/defaults
        while (mappedCostliest.length < 3) {
          mappedCostliest.push({
            regNo: `VEH-0${mappedCostliest.length + 1}`,
            percentage: 10,
            cost: 1000,
            colorClass: 'bg-slate-500'
          });
        }
        setCostliestVehicles(mappedCostliest);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExportCSV = () => {
    if (financials.length === 0) {
      alert('No data to export.');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Vehicle Reg,Name,Acquisition Cost,Total Revenue,Fuel Cost,Maintenance Cost,Total Operational Cost,Efficiency (KM/L),ROI (%)\r\n';

    financials.forEach(v => {
      csvContent += `${v.regNo},"${v.name}",${v.acquisitionCost},${v.revenue},${v.fuelCost},${v.maintenanceCost},${v.totalCost},${v.efficiency},${v.roi}\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TransitOps_Analytics_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    if (financials.length === 0) {
      alert('No data to export.');
      return;
    }

    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(12, 15, 23);
      doc.text('TransitOps™ Analytics & Fleet Report', 14, 18);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 24);
      
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 28, 196, 28);

      const tableHeaders = ["Reg No", "Model Name", "Acquisition", "Revenue", "Fuel Cost", "Maint. Cost", "Total Op. Cost", "Efficiency", "ROI"];
      const tableRows = financials.map(v => [
        v.regNo,
        v.name,
        `₹${v.acquisitionCost.toLocaleString()}`,
        `₹${v.revenue.toLocaleString()}`,
        `₹${v.fuelCost.toLocaleString()}`,
        `₹${v.maintenanceCost.toLocaleString()}`,
        `₹${v.totalCost.toLocaleString()}`,
        `${v.efficiency} km/L`,
        `${v.roi}%`
      ]);

      doc.autoTable({
        startY: 34,
        head: [tableHeaders],
        body: tableRows,
        theme: 'striped',
        styles: { fontSize: 8, font: 'helvetica', cellPadding: 3.5 },
        headStyles: { fillColor: [12, 15, 23], textColor: [255, 255, 255], fontStyle: 'bold' }
      });

      doc.save(`TransitOps_Analytics_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (e) {
      alert(`Failed to build PDF report: ${e.message}`);
    }
  };

  return (
    <div className="space-y-8 text-left">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {/* FUEL EFFICIENCY */}
        <div className="bg-[#141824]/40 border border-slate-800 rounded-lg p-5 flex items-stretch gap-4 relative overflow-hidden">
          <div className="w-1 bg-[#5b8cbf] rounded-full shrink-0"></div>
          <div className="flex-grow py-1">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Fuel Efficiency</div>
            <div className="text-2xl font-extrabold text-white mt-2 font-mono">{kpis.fuelEfficiency}</div>
          </div>
        </div>

        {/* FLEET UTILIZATION */}
        <div className="bg-[#141824]/40 border border-slate-800 rounded-lg p-5 flex items-stretch gap-4 relative overflow-hidden">
          <div className="w-1 bg-[#10b981] rounded-full shrink-0"></div>
          <div className="flex-grow py-1">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Fleet Utilization</div>
            <div className="text-2xl font-extrabold text-white mt-2 font-mono">{kpis.fleetUtilization}</div>
          </div>
        </div>

        {/* OPERATIONAL COST */}
        <div className="bg-[#141824]/40 border border-slate-800 rounded-lg p-5 flex items-stretch gap-4 relative overflow-hidden">
          <div className="w-1 bg-[#d97706] rounded-full shrink-0"></div>
          <div className="flex-grow py-1">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Operational Cost</div>
            <div className="text-2xl font-extrabold text-white mt-2 font-mono">{kpis.operationalCost}</div>
          </div>
        </div>

        {/* VEHICLE ROI */}
        <div className="bg-[#141824]/40 border border-slate-800 rounded-lg p-5 flex items-stretch gap-4 relative overflow-hidden">
          <div className="w-1 bg-[#10b981] rounded-full shrink-0"></div>
          <div className="flex-grow py-1">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Vehicle ROI</div>
            <div className="text-2xl font-extrabold text-white mt-2 font-mono">{kpis.vehicleRoi}</div>
          </div>
        </div>
      </div>

      {/* Formula label below cards */}
      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider pl-1 select-none">
        ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-7 bg-[#141824]/20 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between min-h-[320px]">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Monthly Revenue</h3>
          </div>
          
          {/* SVG/CSS Bars Container */}
          <div className="flex items-end justify-between gap-3 h-48 px-2 border-b border-slate-800 pb-2">
            {[45, 60, 50, 80, 70, 95, 90].map((height, i) => (
              <div key={i} className="flex-grow flex flex-col items-center gap-2 group cursor-pointer h-full justify-end">
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-[10px] font-bold text-white px-2 py-1 rounded absolute -translate-y-12">
                  ₹{((height * 150) + 12000).toLocaleString()}
                </div>
                {/* Bar */}
                <div 
                  className="w-full bg-[#5b8cbf]/80 hover:bg-[#5b8cbf] rounded-t-sm transition-all duration-300"
                  style={{ height: `${height}%` }}
                ></div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Costliest Vehicles Chart */}
        <div className="lg:col-span-5 bg-[#141824]/20 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between min-h-[320px]">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Top Costliest Vehicles</h3>
          </div>

          <div className="space-y-6 py-2 flex-grow flex flex-col justify-center">
            {costliestVehicles.map((veh) => (
              <div key={veh.regNo} className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-400">{veh.regNo}</span>
                </div>
                <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800/40">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${veh.colorClass}`}
                    style={{ width: `${veh.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Financial Table & Exports */}
      <div className="bg-[#141824]/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl mt-4">
        <div className="px-6 py-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-white uppercase tracking-wide">Vehicle Detailed Financial Ledger</h2>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Detailed view of fleet asset statistics, efficiency, and ROI.</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer shadow"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-3 py-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Export PDF
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Model Name</th>
                <th className="px-6 py-4 text-right">Acquisition</th>
                <th className="px-6 py-4 text-right">Revenue</th>
                <th className="px-6 py-4 text-right">Fuel Cost</th>
                <th className="px-6 py-4 text-right">Maint. Cost</th>
                <th className="px-6 py-4 text-right">Total Op. Cost</th>
                <th className="px-6 py-4 text-center">Efficiency</th>
                <th className="px-6 py-4">ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 text-xs font-bold text-slate-350">
              {financials.map(v => {
                const isNegative = parseFloat(v.roi) < 0;
                return (
                  <tr key={v.regNo} className="hover:bg-slate-900/10 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{v.regNo}</td>
                    <td className="px-6 py-4 text-slate-300">{v.name}</td>
                    <td className="px-6 py-4 text-slate-400 text-right">₹{v.acquisitionCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-emerald-400 font-extrabold text-right">₹{v.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-400 text-right">₹{v.fuelCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-400 text-right">₹{v.maintenanceCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-[#f59e0b] font-extrabold text-right">₹{v.totalCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-cyan-400 text-center">{v.efficiency} km/L</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isNegative ? 'bg-red-950/30 text-red-500 border border-red-500/20' : 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20'}`}>
                        {v.roi}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {financials.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-slate-500 text-xs">
                    No reporting records registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
