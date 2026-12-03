import React, { useState } from 'react';
import { WaterTelemetry, Building } from '../../types';
import { controlPump } from '../../services/api';
import {
  Droplets,
  AlertTriangle,
  Activity,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Gauge,
  Power,
  RotateCcw,
  Zap
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface WaterManagementProps {
  telemetry: WaterTelemetry;
  buildings: Building[];
  onTriggerPumpOverride: (running: boolean) => void;
  pumpRunning: boolean;
}

const WATER_HISTORY = [
  { time: '06:00', TowerA: 420, TowerB: 380, TowerC: 450 },
  { time: '08:00', TowerA: 890, TowerB: 810, TowerC: 920 },
  { time: '10:00', TowerA: 650, TowerB: 590, TowerC: 710 },
  { time: '12:00', TowerA: 480, TowerB: 440, TowerC: 510 },
  { time: '14:00', TowerA: 410, TowerB: 390, TowerC: 430 },
  { time: '16:00', TowerA: 530, TowerB: 490, TowerC: 580 },
  { time: '18:00', TowerA: 780, TowerB: 710, TowerC: 840 },
  { time: '20:00', TowerA: 910, TowerB: 830, TowerC: 980 },
];

export const WaterManagement: React.FC<WaterManagementProps> = ({
  telemetry,
  buildings,
  onTriggerPumpOverride,
  pumpRunning,
}) => {
  const [aiForecast, setAiForecast] = useState<string | null>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  const handleGenerateForecast = () => {
    setLoadingForecast(true);
    setTimeout(() => {
      setAiForecast(
        `### AI Hydro Forecast & Anomaly Intelligence
- **Overhead Level Trajectory:** Current 82% reserves will satisfy demand until 08:30 AM tomorrow.
- **Leak Anomaly:** Acoustic vibration peak at 240Hz indicates a micro-fracture on Tower A basement line causing an estimated 4.2 L/min seepage.
- **Optimization Strategy:** Auto-trigger pump refill tonight at 02:00 AM off-peak electricity hours to save ~₹1,200/day in municipal water tanker costs.`
      );
      setLoadingForecast(false);
    }, 1200);
  };

  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Droplets className="w-6 h-6 text-sky-400" />
            <span>Smart Water & Hydro Analytics</span>
          </h2>
          <p className="text-xs text-slate-400">
            Live Reservoir Telemetry, Acoustic Leak Detection, Tower Flow Meters & AI Forecasts
          </p>
        </div>

        {/* Hydro Pump Control Override */}
        <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">
          <div className="text-xs">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Submersible Pump</span>
            <span className={`font-bold font-mono ${pumpRunning ? 'text-emerald-400' : 'text-slate-400'}`}>
              {pumpRunning ? 'RUNNING (AUTO-REFILL)' : 'STANDBY (SOLENOID OPEN)'}
            </span>
          </div>

          <button
            id="btn-toggle-water-pump"
            onClick={async () => {
              const nextState = !pumpRunning;
              await controlPump(nextState ? 'START' : 'STOP');
              onTriggerPumpOverride(nextState);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
              pumpRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-slate-950'
                : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{pumpRunning ? 'Stop Pump' : 'Start Pump'}</span>
          </button>
        </div>
      </div>

      {/* Critical Leak Banner */}
      {telemetry.leakDetected && (
        <div className="bg-red-950/80 border border-red-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-red-900/60 text-red-300">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-red-200">Acoustic Pipe Leak Detected</h4>
              <p className="text-xs text-red-300/80">Location: {telemetry.leakLocation}</p>
            </div>
          </div>
          <button
            id="btn-leak-dispatch"
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-red-950/50"
          >
            Auto-Isolate Solenoid & Dispatch Plumbing Tech
          </button>
        </div>
      )}

      {/* Hydro Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tank Level */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Overhead Tank Level</span>
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.overheadTankLevel}%</span>
            <span className="text-xs text-slate-400 font-mono">(36,900 / 45,000 L)</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-sky-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${telemetry.overheadTankLevel}%` }}
            />
          </div>
        </div>

        {/* Underground Tank Level */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Underground Reservoir</span>
            <Droplets className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.undergroundTankLevel}%</span>
            <span className="text-xs text-emerald-400 font-mono">Full Reserve</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-cyan-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${telemetry.undergroundTankLevel}%` }}
            />
          </div>
        </div>

        {/* Main Flow Rate */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Main Flow Rate</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-white">{telemetry.mainInflowRate}</span>
            <span className="text-xs text-slate-400 font-mono">L / min</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">ESP32 Flow Sensor #01 Active</span>
        </div>

        {/* Water Quality (pH & TDS) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Water Quality (Sensors)</span>
            <Gauge className="w-4 h-4 text-teal-400" />
          </div>
          <div className="flex items-baseline space-x-3 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">pH Level</span>
              <span className="font-bold text-white text-base">{telemetry.phValue}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">TDS Index</span>
              <span className="font-bold text-white text-base">{telemetry.tdsPpm} ppm</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-bold">
              Potable
            </span>
          </div>
        </div>
      </div>

      {/* Flow Rate Charts */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-sky-400" />
            <span>Building-wise Hourly Flow Profile (Liters / Hour)</span>
          </h3>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={WATER_HISTORY}>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
              <Area type="monotone" dataKey="TowerA" name="Tower A (Alpha)" stroke="#38bdf8" fill="#0284c7" fillOpacity={0.2} />
              <Area type="monotone" dataKey="TowerB" name="Tower B (Beta)" stroke="#34d399" fill="#059669" fillOpacity={0.2} />
              <Area type="monotone" dataKey="TowerC" name="Tower C (Gamma)" stroke="#a78bfa" fill="#7c3aed" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Water Consumption Predictor Section */}
      <div className="bg-gradient-to-r from-sky-950/60 via-slate-900 to-indigo-950/60 border border-sky-800/50 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-sm text-white">AI Predictive Hydro Analytics</h3>
          </div>
          <button
            id="btn-generate-water-ai-forecast"
            onClick={handleGenerateForecast}
            disabled={loadingForecast}
            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs shadow-md shadow-sky-950/50 transition flex items-center space-x-1"
          >
            {loadingForecast ? 'Computing Model...' : 'Run Gemini AI Forecast'}
          </button>
        </div>

        {aiForecast && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-sans text-slate-300 leading-relaxed whitespace-pre-line animate-in fade-in duration-300">
            {aiForecast}
          </div>
        )}
      </div>
    </div>
  );
};
