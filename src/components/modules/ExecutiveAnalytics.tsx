import React, { useState } from 'react';
import { savePdfDocument } from '../../platform/pdfExports';
import {
  BarChart3,
  TrendingUp,
  Leaf,
  ShieldCheck,
  Activity,
  Award,
  DollarSign,
  Droplets,
  Zap,
  Download,
  FileText,
  FileSpreadsheet,
  Crown,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { UserRole } from '../../types';

const SUSTAINABILITY_TREND = [
  { month: 'Jan', CO2SavedKg: 1200, WaterSavedL: 45000 },
  { month: 'Feb', CO2SavedKg: 1350, WaterSavedL: 52000 },
  { month: 'Mar', CO2SavedKg: 1500, WaterSavedL: 61000 },
  { month: 'Apr', CO2SavedKg: 1620, WaterSavedL: 68000 },
  { month: 'May', CO2SavedKg: 1800, WaterSavedL: 74000 },
  { month: 'Jun', CO2SavedKg: 1950, WaterSavedL: 82000 },
  { month: 'Jul', CO2SavedKg: 2100, WaterSavedL: 89000 },
];

interface ExecutiveAnalyticsProps {
  currentRole?: UserRole;
}

export const ExecutiveAnalytics: React.FC<ExecutiveAnalyticsProps> = () => {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const autoTableModule = await import('jspdf-autotable');
      const autoTable: any = (autoTableModule as any).default || autoTableModule;

      const doc = new jsPDF();
      
      doc.setFontSize(20);
      doc.text('Nexus AI Monthly Efficiency & ESG Report', 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      
      const tableColumn = ["Month", "CO2 Saved (kg)", "Water Conserved (L)"];
      const tableRows = SUSTAINABILITY_TREND.map(item => [
        item.month,
        item.CO2SavedKg.toString(),
        item.WaterSavedL.toString()
      ]);
      
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 3 },
        headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      });
      
      await savePdfDocument(doc, 'nexus_ai_efficiency_report.pdf');
    } catch (e) {
      console.error('Failed to generate PDF:', e);
    }
    setShowExportMenu(false);
  };

  const handleExportCSV = () => {
    const headers = ["Month", "CO2 Saved (kg)", "Water Conserved (L)"];
    const csvRows = [headers.join(',')];
    
    SUSTAINABILITY_TREND.forEach(item => {
      csvRows.push([item.month, item.CO2SavedKg, item.WaterSavedL].join(','));
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "nexus_ai_efficiency_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowExportMenu(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 text-slate-200">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Crown className="w-6 h-6 text-purple-400" />
            <span>Executive Multi-Tower Analytics & ESG</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-Time Resource Telemetry, Carbon Offset Indices, Solar Substation Metrics & Community Efficiency
          </p>
        </div>

        <div className="relative">
          <button 
            id="btn-export-executive-report"
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium text-white shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export ESG Report</span>
          </button>
          
          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-10">
              <button 
                onClick={handleExportPDF}
                className="w-full flex items-center space-x-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-700 transition-colors text-left"
              >
                <FileText className="w-4 h-4 text-rose-400" />
                <span>Download PDF</span>
              </button>
              <button 
                onClick={handleExportCSV}
                className="w-full flex items-center space-x-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-700 transition-colors text-left border-t border-slate-700"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Download CSV</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Carbon CO2 Offsets</span>
          <span className="text-2xl font-bold text-emerald-400 font-mono">2,100 kg</span>
          <span className="text-[10px] text-emerald-400/80 font-mono block">Rooftop Solar Generation</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Community AI Health Score</span>
          <span className="text-2xl font-bold text-cyan-400 font-mono">98.4 / 100</span>
          <span className="text-[10px] text-slate-400 font-mono block">Zero Hardware Dropouts</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Monthly Water Conservation</span>
          <span className="text-2xl font-bold text-sky-400 font-mono">89,000 L</span>
          <span className="text-[10px] text-sky-400/80 font-mono block">Acoustic Leak Detection Active</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Financial Collection Rate</span>
          <span className="text-2xl font-bold text-indigo-400 font-mono">92.8%</span>
          <span className="text-[10px] text-slate-400 font-mono block">Auto Invoicing Active</span>
        </div>
      </div>

      {/* Sustainability Trend Chart */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span>7-Month Cumulative Carbon CO2 Saved & Water Conserved</span>
          </h3>
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300">Eco-Rating: <strong className="text-emerald-400">PLATINUM (94.8)</strong></span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={SUSTAINABILITY_TREND}>
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
              <Area type="monotone" dataKey="CO2SavedKg" name="CO2 Saved (kg)" stroke="#10b981" fill="#059669" fillOpacity={0.2} />
              <Area type="monotone" dataKey="WaterSavedL" name="Water Conserved (L)" stroke="#38bdf8" fill="#0284c7" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
