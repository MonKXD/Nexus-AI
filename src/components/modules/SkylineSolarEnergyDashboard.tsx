import React, { useState, useEffect } from 'react';
import {
  SunMedium,
  Zap,
  BatteryCharging,
  TrendingUp,
  Leaf,
  Activity,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Sliders,
  Power,
  ChevronRight,
  Flame,
  CheckCircle2,
  Building2,
  Clock,
  ArrowUpRight,
  RefreshCw,
  Gauge
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface SkylineSolarDashboardProps {
  onTriggerAlert?: (title: string, details: string, severity: 'LOW' | 'MEDIUM' | 'HIGH') => void;
}

const HOURLY_GENERATION_DATA = [
  { time: '06:00', solarKW: 1.2, irradiance: 85, chillerKW: 90, gridDemandKW: 210 },
  { time: '07:00', solarKW: 5.8, irradiance: 220, chillerKW: 110, gridDemandKW: 240 },
  { time: '08:00', solarKW: 14.5, irradiance: 460, chillerKW: 135, gridDemandKW: 290 },
  { time: '09:00', solarKW: 24.2, irradiance: 680, chillerKW: 155, gridDemandKW: 330 },
  { time: '10:00', solarKW: 32.0, irradiance: 820, chillerKW: 168, gridDemandKW: 360 },
  { time: '11:00', solarKW: 37.4, irradiance: 940, chillerKW: 175, gridDemandKW: 380 },
  { time: '12:00', solarKW: 38.5, irradiance: 980, chillerKW: 180, gridDemandKW: 390 },
  { time: '13:00', solarKW: 36.8, irradiance: 920, chillerKW: 185, gridDemandKW: 400 },
  { time: '14:00', solarKW: 31.5, irradiance: 810, chillerKW: 182, gridDemandKW: 395 },
  { time: '15:00', solarKW: 22.0, irradiance: 610, chillerKW: 170, gridDemandKW: 370 },
  { time: '16:00', solarKW: 11.4, irradiance: 390, chillerKW: 158, gridDemandKW: 350 },
  { time: '17:00', solarKW: 3.6, irradiance: 140, chillerKW: 145, gridDemandKW: 340 },
  { time: '18:00', solarKW: 0.4, irradiance: 20, chillerKW: 160, gridDemandKW: 420 },
];

const TOWERS_SOLAR_STATUS = [
  {
    name: 'Tower Zenith (North)',
    capacity: '14.5 kWp',
    currentYield: '12.4 kW',
    inverterEfficiency: 98.2,
    panelTemp: '42.1°C',
    strings: '6/6 Online',
    status: 'OPTIMAL',
    color: 'border-cyan-500/40 text-cyan-300',
  },
  {
    name: 'Tower Apex (East)',
    capacity: '14.0 kWp',
    currentYield: '11.8 kW',
    inverterEfficiency: 97.8,
    panelTemp: '43.0°C',
    strings: '6/6 Online',
    status: 'OPTIMAL',
    color: 'border-blue-500/40 text-blue-300',
  },
  {
    name: 'Tower Summit (West)',
    capacity: '12.0 kWp',
    currentYield: '9.6 kW',
    inverterEfficiency: 96.5,
    panelTemp: '41.8°C',
    strings: '5/5 Online',
    status: 'OPTIMAL',
    color: 'border-indigo-500/40 text-indigo-300',
  },
  {
    name: 'Tower Pinnacle (South)',
    capacity: '13.5 kWp',
    currentYield: '10.2 kW',
    inverterEfficiency: 97.4,
    panelTemp: '44.2°C',
    strings: '6/6 Online',
    status: 'OPTIMAL',
    color: 'border-amber-500/40 text-amber-300',
  },
  {
    name: 'Podium Deck Canopy & EV Superchargers',
    capacity: '6.0 kWp',
    currentYield: '4.5 kW',
    inverterEfficiency: 98.9,
    panelTemp: '39.5°C',
    strings: '2/2 Online',
    status: 'OPTIMAL',
    color: 'border-emerald-500/40 text-emerald-300',
  },
];

export const SkylineSolarEnergyDashboard: React.FC<SkylineSolarDashboardProps> = ({ onTriggerAlert }) => {
  const [loadSheddingEnabled, setLoadSheddingEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CHILLER' | 'INVERTERS'>('OVERVIEW');
  const [chillerSetpoint, setChillerSetpoint] = useState(7.0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibratedSuccess, setCalibratedSuccess] = useState(false);

  const handleCalibrateInverters = () => {
    setIsCalibrating(true);
    setCalibratedSuccess(false);
    setTimeout(() => {
      setIsCalibrating(false);
      setCalibratedSuccess(true);
      if (onTriggerAlert) {
        onTriggerAlert(
          'Skyline MPPT Inverter Sweep Completed',
          'All 5 photovoltaic MPPT trackers recalibrated to optimum V-I curve. Efficiency improved by +1.4%.',
          'LOW'
        );
      }
    }, 1200);
  };

  const toggleLoadShedding = () => {
    const newState = !loadSheddingEnabled;
    setLoadSheddingEnabled(newState);
    if (onTriggerAlert) {
      onTriggerAlert(
        newState ? 'Skyline Smart HVAC Load Shedding Activated' : 'Skyline HVAC Load Shedding Bypassed',
        newState
          ? 'Automated 15% corridor AHU speed throttling engaged for peak tariff window.'
          : 'Manual override: HVAC chillers running in unrestricted maximum throughput mode.',
        newState ? 'LOW' : 'MEDIUM'
      );
    }
  };

  return (
    <div id="skyline-solar-dashboard" className="space-y-6 animate-in fade-in duration-300 text-slate-200">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-950/60 via-slate-900/90 to-amber-950/40 border border-blue-900/60 shadow-xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-900/80 text-blue-300 border border-blue-700 text-[10px] font-mono font-bold flex items-center gap-1">
              <Building2 className="w-3 h-3" /> SKYLINE RESIDENCY EXCLUSIVE
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-900/60 text-amber-300 border border-amber-700 text-[10px] font-mono">
              High-Rise Photovoltaic Microgrid
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <SunMedium className="w-7 h-7 text-amber-400" />
            Solar Photovoltaic & HVAC Chiller Load Optimization
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Real-time telemetry across 4 skyscraper rooftop solar arrays (Zenith, Apex, Summit, Pinnacle), podium EV canopy, and dynamic HVAC central chiller peak-shaving.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-calibrate-mppt"
            onClick={handleCalibrateInverters}
            disabled={isCalibrating}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-blue-800 text-blue-300 text-xs font-semibold flex items-center gap-2 shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCalibrating ? 'animate-spin' : ''}`} />
            {isCalibrating ? 'Sweeping MPPT...' : 'Inverter Thermal Sweep'}
          </button>

          <button
            id="btn-toggle-load-shedding"
            onClick={toggleLoadShedding}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition ${
              loadSheddingEnabled
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            Load Shedding: {loadSheddingEnabled ? 'ACTIVE' : 'STANDBY'}
          </button>
        </div>
      </div>

      {calibratedSuccess && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>MPPT Calibration successful: Grid power factor normalized to 0.98, all DC strings operating at 98.2% peak efficiency.</span>
          </div>
          <button onClick={() => setCalibratedSuccess(false)} className="text-emerald-400 hover:text-emerald-200 text-xs font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-900/40 shadow-md">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Live PV Generation</span>
            <SunMedium className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">38.5 <span className="text-xs font-normal text-slate-400">kW</span></div>
          <div className="text-[10px] text-amber-400/90 font-mono mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Peak 45 kW (85.5% load)
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-blue-900/40 shadow-md">
          <div className="flex items-center justify-between text-blue-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Today's Solar Yield</span>
            <Zap className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">120.4 <span className="text-xs font-normal text-slate-400">kWh</span></div>
          <div className="text-[10px] text-blue-400/90 font-mono mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> 21.5% of total demand
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-900/40 shadow-md">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">BESS Battery Level</span>
            <BatteryCharging className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">84% <span className="text-xs font-normal text-slate-400">48 kWh</span></div>
          <div className="text-[10px] text-emerald-400/90 font-mono mt-1">
            Discharge ready for 7 PM peak
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-900/40 shadow-md">
          <div className="flex items-center justify-between text-cyan-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">MSEDCL Net Export</span>
            <Gauge className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">₹ 1,840 <span className="text-xs font-normal text-slate-400">earned</span></div>
          <div className="text-[10px] text-cyan-400/90 font-mono mt-1">
            32.4 kWh exported to grid
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-teal-900/40 shadow-md col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-teal-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Carbon Offset</span>
            <Leaf className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">98.6 <span className="text-xs font-normal text-slate-400">kg CO₂</span></div>
          <div className="text-[10px] text-teal-400/90 font-mono mt-1">
            ≈ 4.5 trees planted today
          </div>
        </div>
      </div>

      {/* Main Grid: Solar Generation Curve & Central Chiller HVAC Balancing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 24h Solar vs Chiller Load Curve */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                24-Hour Photovoltaic Yield vs HVAC Chiller Load Profile
              </h3>
              <p className="text-slate-400 text-[11px]">Solar generation peak matches midday cooling demand curve</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Solar (kW)
              </span>
              <span className="flex items-center gap-1 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span> Chiller (kW)
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_GENERATION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorChiller" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="solarKW" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorSolar)" name="Solar PV (kW)" />
                <Area type="monotone" dataKey="chillerKW" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorChiller)" name="Chiller Load (kW)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Load Shaving Insights Footer */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-slate-300">
                AI Load Balancer: <strong>100% of midday chiller energy</strong> is currently covered by rooftop solar arrays without grid stress.
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 shrink-0">
              Zero Tariff Peak
            </span>
          </div>
        </div>

        {/* Right 1 Col: Central Chiller HVAC Control Console */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                HVAC Chiller Console
              </h3>
              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800 font-bold">
                180 kW Load
              </span>
            </div>
            <p className="text-slate-400 text-[11px]">Primary Carrier 400-TR Magnetic Centrifugal Chiller</p>

            <div className="mt-4 space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Chilled Water Supply Temp</span>
                  <span className="font-mono text-cyan-300 font-bold">{chillerSetpoint.toFixed(1)}°C</span>
                </div>
                <input
                  type="range"
                  min="6.0"
                  max="10.0"
                  step="0.5"
                  value={chillerSetpoint}
                  onChange={(e) => setChillerSetpoint(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>6.0°C (High Comfort)</span>
                  <span>10.0°C (Max Eco)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">Return Temp</span>
                  <span className="text-slate-200 font-bold">12.4°C (ΔT 5.4°C)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">Coefficient (COP)</span>
                  <span className="text-emerald-400 font-bold">4.82 (High)</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-slate-300 font-medium">
                  <span>Corridor AHU Load Shedding</span>
                  <span className={loadSheddingEnabled ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                    {loadSheddingEnabled ? '-15% Throttled' : 'Unrestricted'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Automatically throttles 16 floor corridor ventilation fans between 6 PM - 9 PM tariff surges.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800">
            <button
              onClick={() => {
                if (onTriggerAlert) {
                  onTriggerAlert(
                    'Manual Chiller Thermal Flush Triggered',
                    'Chilled water loop pulsed at 6.5°C to pre-cool all four tower lobbies before evening peak load.',
                    'LOW'
                  );
                }
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Pulse Pre-Cool Thermal Storage
            </button>
          </div>
        </div>
      </div>

      {/* Skyscraper Tower Rooftop Photovoltaic Arrays Matrix */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              Skyscraper Rooftop Array Telemetry & Inverter Health Matrix
            </h3>
            <p className="text-slate-400 text-[11px]">Individual string monitoring across all high-rise rooftops</p>
          </div>
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 5 of 5 Inverters Online
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {TOWERS_SOLAR_STATUS.map((tower, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl bg-slate-950 border ${tower.color} space-y-2.5 transition hover:scale-[1.02] shadow-md`}
            >
              <div className="flex items-start justify-between">
                <span className="font-bold text-xs text-white leading-tight">{tower.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[9px] font-mono border border-emerald-800">
                  {tower.status}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Active Yield:</span>
                  <span className="font-bold text-white font-mono">{tower.currentYield}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Peak Rating:</span>
                  <span className="text-slate-300 font-mono">{tower.capacity}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Efficiency:</span>
                  <span className="text-emerald-400 font-mono font-semibold">{tower.inverterEfficiency}%</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Panel Temp:</span>
                  <span className="text-amber-300 font-mono">{tower.panelTemp}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Strings: {tower.strings}</span>
                <span className="text-cyan-400">MPPT #0{idx + 1}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
