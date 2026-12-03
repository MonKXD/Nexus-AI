import React, { useState } from 'react';
import { PowerTelemetry, Building } from '../../types';
import {
  Zap,
  Sun,
  Activity,
  Gauge,
  TrendingUp,
  Sparkles,
  AlertTriangle,
  DollarSign,
  Leaf
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface ElectricityManagementProps {
  telemetry: PowerTelemetry;
  buildings: Building[];
}

const POWER_CONSUMPTION_DATA = [
  { building: 'Tower A', GridkWh: 320, SolarkWh: 85 },
  { building: 'Tower B', GridkWh: 295, SolarkWh: 92 },
  { building: 'Tower C', GridkWh: 350, SolarkWh: 78 },
];

const BREAKDOWN_DATA = [
  { name: 'Flats AC & Appliances', value: 62, color: '#38bdf8' },
  { name: 'Common Lighting & Elevators', value: 18, color: '#f59e0b' },
  { name: 'Water Pumps & Hydro Substation', value: 12, color: '#10b981' },
  { name: 'Clubhouse & Security Gate', value: 8, color: '#a78bfa' },
];

export const ElectricityManagement: React.FC<ElectricityManagementProps> = ({
  telemetry,
  buildings,
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Zap className="w-6 h-6 text-amber-400" />
            <span>Smart Electricity & Solar Analytics</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-Time Grid Voltage, Phase Current, Solar Generation, Peak Tariff Analysis & Carbon Insights
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono">
          <Leaf className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300">Solar Offsets: <strong className="text-emerald-400">255 kWh/day</strong> (~180kg CO2 saved)</span>
        </div>
      </div>

      {/* Electricity Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Grid Voltage */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Grid Phase Voltage</span>
            <Gauge className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.gridVoltage}</span>
            <span className="text-xs text-slate-400 font-mono">Volts</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono">Nominal Range (220-240V)</span>
        </div>

        {/* Total Active Power Load */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Current Grid Load</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.totalActivePower}</span>
            <span className="text-xs text-slate-400 font-mono">kW</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Total Amperage: {telemetry.totalCurrent} A</span>
        </div>

        {/* Solar Panel Generation */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Rooftop Solar Output</span>
            <Sun className="w-4 h-4 text-amber-300" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">{telemetry.solarGeneration}</span>
            <span className="text-xs text-slate-400 font-mono">kW</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono">Supplying 55% Common Area Load</span>
        </div>

        {/* Power Factor & Grid Quality */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Power Factor (PF)</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.powerFactor}</span>
            <span className="text-xs text-emerald-400 font-mono font-bold">Optimal</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Capacitor Bank Auto-Tuned</span>
        </div>
      </div>

      {/* Consumption Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Building Grid vs Solar Comparison */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Building Grid kWh vs Solar kWh Generation</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={POWER_CONSUMPTION_DATA}>
                <XAxis dataKey="building" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                <Bar dataKey="GridkWh" name="Grid Electricity (kWh)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="SolarkWh" name="Solar Offsets (kWh)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white">Community Power Breakdown</h3>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={BREAKDOWN_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                  {BREAKDOWN_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 text-xs">
            {BREAKDOWN_DATA.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-slate-300">
                <span className="flex items-center">
                  <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Energy Optimization Section */}
      <div className="bg-gradient-to-r from-amber-950/50 via-slate-900 to-indigo-950/50 border border-amber-800/40 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">AI Peak Load & Tariff Optimization</h3>
          </div>
          <button
            id="btn-run-power-ai"
            onClick={() => {
              setAiAnalysis(
                `### AI Power & Carbon Optimization
- **Peak Hour Alert:** Expected peak load window today is 07:00 PM - 09:30 PM (HVAC & Cooking).
- **Tariff Saver:** Shifting EV Charging & Water Pump cycles to 01:00 AM - 05:00 AM off-peak hours will reduce monthly grid bill by ~$310.
- **Solar Storage Health:** Battery storage is charged at 94% ready for evening discharge.`
              );
            }}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-md transition"
          >
            Generate Peak Load Report
          </button>
        </div>

        {aiAnalysis && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed whitespace-pre-line animate-in fade-in">
            {aiAnalysis}
          </div>
        )}
      </div>
    </div>
  );
};
