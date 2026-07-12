import React, { useState, useEffect } from 'react';
import db from '../services/store';
import { Download, FileText, TrendingDown, TrendingUp } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const Reports = () => {
  const [financials, setFinancials] = useState([]);

  const loadData = async () => {
    try {
      setFinancials(await db.getVehicleFinancials());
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
    link.setAttribute('download', `TransitOps_Fleet_Report_${new Date().toISOString().split('T')[0]}.csv`);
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
      
      // Document metadata and branding header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(19, 27, 46); // deep brand blue
      doc.text('TransitOps™ Transport Operations Platform', 14, 18);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('Centralized Fleet Financial Reports & Return on Investment (ROI) Metrics', 14, 24);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 29);
      
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 32, 196, 32);

      // Construct table content
      const tableHeaders = ["Reg No", "Model Name", "Acquisition", "Revenue", "Fuel Cost", "Maint. Cost", "Total Op. Cost", "Efficiency", "ROI"];
      const tableRows = financials.map(v => [
        v.regNo,
        v.name,
        `$${v.acquisitionCost.toLocaleString()}`,
        `$${v.revenue.toLocaleString()}`,
        `$${v.fuelCost.toLocaleString()}`,
        `$${v.maintenanceCost.toLocaleString()}`,
        `$${v.totalCost.toLocaleString()}`,
        `${v.efficiency} km/L`,
        `${v.roi}%`
      ]);

      // Draw auto table
      doc.autoTable({
        startY: 38,
        head: [tableHeaders],
        body: tableRows,
        theme: 'striped',
        styles: { fontSize: 8, font: 'helvetica', cellPadding: 3.5 },
        headStyles: { fillColor: [19, 27, 46], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: {
          2: { halign: 'right' },
          3: { halign: 'right' },
          4: { halign: 'right' },
          5: { halign: 'right' },
          6: { halign: 'right' },
          7: { halign: 'center' },
          8: { halign: 'right' }
        }
      });

      // Save PDF
      doc.save(`TransitOps_Fleet_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (e) {
      alert(`Failed to build PDF report: ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Table Card */}
      <div className="bg-white dark:bg-[#1e2942]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-lg">
        
        {/* Table Controls */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Financial Metrics Per Vehicle</h2>
            <p className="text-[10px] text-slate-500 font-medium">Aggregated operational expenses, efficiency, and Return on Investment (ROI).</p>
          </div>
          
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xxs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/5">
                <th className="px-6 py-4">Vehicle Reg.</th>
                <th className="px-6 py-4">Model Name</th>
                <th className="px-6 py-4 text-right">Acquisition</th>
                <th className="px-6 py-4 text-right">Total Revenue</th>
                <th className="px-6 py-4 text-right">Fuel Cost</th>
                <th className="px-6 py-4 text-right">Maint. Cost</th>
                <th className="px-6 py-4 text-right">Total Op. Cost</th>
                <th className="px-6 py-4 text-center">Fuel Efficiency</th>
                <th className="px-6 py-4">ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm text-slate-700 dark:text-slate-200">
              {financials.map(v => {
                const isNegative = parseFloat(v.roi) < 0;
                return (
                  <tr key={v.regNo} className="hover:bg-slate-50 dark:hover:bg-white/[0.01]">
                    <td className="px-6 py-4 font-bold">{v.regNo}</td>
                    <td className="px-6 py-4">{v.name}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-right">${v.acquisitionCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-emerald-500 dark:text-emerald-400 font-semibold text-right">${v.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-right">${v.fuelCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-right">${v.maintenanceCost.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-350 text-right">${v.totalCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-cyan-500 dark:text-cyan-400 font-semibold text-center">{v.efficiency} km/L</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <span className={`font-bold flex items-center gap-1 text-xs ${isNegative ? 'text-rose-500 dark:text-rose-400' : 'text-emerald-555 dark:text-emerald-400'}`}>
                          {isNegative ? <TrendingDown className="w-3.5 h-3.5 shrink-0" /> : <TrendingUp className="w-3.5 h-3.5 shrink-0" />}
                          {v.roi}%
                        </span>
                        
                        {/* Custom ROI progress bar */}
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isNegative ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-500 to-purple-600'}`}
                            style={{ width: `${Math.min(Math.max(parseFloat(v.roi), 0), 100)}%` }}
                          />
                        </div>
                      </div>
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
