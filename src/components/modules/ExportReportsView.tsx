import React from 'react';
import { FileText, Download, CheckCircle2, Shield } from 'lucide-react';
import { apiUrl } from '../../platform/apiBase';
import { isNativeApp, saveAndShareFile, textToBase64 } from '../../platform/native';

export const ExportReportsView: React.FC = () => {
  const handleExport = async (type: string) => {
    // Mobile app: WebViews cannot download files, so fetch the CSV and open the Share/Save sheet.
    if (isNativeApp()) {
      try {
        const res = await fetch(apiUrl(`/api/reports/export?type=${type}`));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await saveAndShareFile(`nexus_${type}_report.csv`, textToBase64(await res.text()));
      } catch (e) {
        console.error('CSV export failed:', e);
        alert('Could not export the report. Check your internet connection.');
      }
      return;
    }
    const link = document.createElement('a');
    link.href = apiUrl(`/api/reports/export?type=${type}`);
    link.setAttribute('download', `nexus_${type}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileText className="w-6 h-6 text-slate-400" />
            <span>Audit & Compliance Report Exporter</span>
          </h2>
          <p className="text-xs text-slate-400">
            Export structured CSV / Excel / PDF audit logs for Water Usage, Electricity Grid, Invoices, Security Gate & IoT Telemetry
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Report Card 1 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-white">Smart Water & Hydro Log Report</h3>
          <p className="text-xs text-slate-400">
            Includes building inflow/outflow, tank level history, acoustic leak timestamps & pressure metrics.
          </p>
          <button
            id="btn-export-water"
            onClick={() => handleExport('water')}
            className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Water Report (CSV)</span>
          </button>
        </div>

        {/* Report Card 2 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-white">Electricity & Solar Generation Report</h3>
          <p className="text-xs text-slate-400">
            Includes grid voltage logs, total current, active load kW, rooftop solar offsets & tariff cost breakdown.
          </p>
          <button
            id="btn-export-electricity"
            onClick={() => handleExport('electricity')}
            className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Electricity Report (CSV)</span>
          </button>
        </div>

        {/* Report Card 3 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-white">Monthly Financial & Payments Ledger</h3>
          <p className="text-xs text-slate-400">
            Includes flat-wise maintenance fees, overdue balances, auto-receipt references & payment methods.
          </p>
          <button
            id="btn-export-payments"
            onClick={() => handleExport('payments')}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Financial Ledger (CSV)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
