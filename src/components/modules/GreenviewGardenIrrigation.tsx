import React, { useState } from 'react';
import {
  Sprout,
  Droplets,
  Waves,
  Leaf,
  CloudRain,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Calendar,
  Thermometer,
  ShieldCheck,
  Power,
  RefreshCw,
  Trees,
  TrendingUp,
  Info,
  Clock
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

interface GreenviewGardenIrrigationProps {
  onTriggerAlert?: (title: string, details: string, severity: 'LOW' | 'MEDIUM' | 'HIGH') => void;
}

interface GardenZone {
  id: string;
  name: string;
  quadrant: string;
  crops: string;
  soilMoisture: number; // Percentage
  soilTemp: number; // Celsius
  solenoidState: 'OPEN' | 'CLOSED' | 'SCHEDULED' | 'MISTING';
  flowRateLMin: number;
  lastWatered: string;
  targetMoistureMin: number;
  status: 'OPTIMAL' | 'DEFICIT' | 'IRRIGATING';
}

const INITIAL_ZONES: GardenZone[] = [
  {
    id: 'zone-1',
    name: 'Zone 1: Organic Vegetable Patch',
    quadrant: 'North-East Terraces',
    crops: 'Organic Spinach, Vine Tomatoes, Bell Peppers & Eggplants',
    soilMoisture: 52,
    soilTemp: 24.2,
    solenoidState: 'OPEN',
    flowRateLMin: 8.5,
    lastWatered: 'Active (8 mins elapsed)',
    targetMoistureMin: 45,
    status: 'IRRIGATING',
  },
  {
    id: 'zone-2',
    name: 'Zone 2: Botanical & Medicinal Herb Garden',
    quadrant: 'East Courtyard',
    crops: 'Holy Basil (Tulsi), Sweet Basil, Lemongrass, Mint & Rosemary',
    soilMoisture: 44,
    soilTemp: 25.1,
    solenoidState: 'CLOSED',
    flowRateLMin: 0,
    lastWatered: '3 hours ago',
    targetMoistureMin: 40,
    status: 'OPTIMAL',
  },
  {
    id: 'zone-3',
    name: 'Zone 3: Geodesic Greenhouse Bio-Dome',
    quadrant: 'Central Agro-Dome Alpha',
    crops: 'Hydroponic Greens, Seedling Trays, Exotic Micro-greens & Orchids',
    soilMoisture: 61,
    soilTemp: 26.8,
    solenoidState: 'MISTING',
    flowRateLMin: 3.8,
    lastWatered: 'Active Micro-Mist (3 mins)',
    targetMoistureMin: 55,
    status: 'OPTIMAL',
  },
  {
    id: 'zone-4',
    name: 'Zone 4: Central Eco-Lawn & Perennial Orchard',
    quadrant: 'South Forest Canopy',
    crops: 'Alphonso Mango, Guava, Sapodilla & Bermuda Eco-Turf',
    soilMoisture: 38,
    soilTemp: 26.0,
    solenoidState: 'SCHEDULED',
    flowRateLMin: 0,
    lastWatered: 'Yesterday 06:30 PM',
    targetMoistureMin: 42,
    status: 'DEFICIT',
  },
];

const SOIL_HISTORY_DATA = [
  { time: '06:00', avgMoisture: 39, flowLiters: 180, lakeLevel: 93 },
  { time: '08:00', avgMoisture: 54, flowLiters: 320, lakeLevel: 92.8 },
  { time: '10:00', avgMoisture: 51, flowLiters: 120, lakeLevel: 92.5 },
  { time: '12:00', avgMoisture: 47, flowLiters: 40, lakeLevel: 92.2 },
  { time: '14:00', avgMoisture: 43, flowLiters: 20, lakeLevel: 92.0 },
  { time: '16:00', avgMoisture: 41, flowLiters: 90, lakeLevel: 91.9 },
  { time: '18:00', avgMoisture: 48, flowLiters: 260, lakeLevel: 91.6 },
  { time: '20:00', avgMoisture: 50, flowLiters: 150, lakeLevel: 91.5 },
];

const RESIDENT_PLOTS = [
  {
    plotNo: 'Plot A-01',
    resident: 'Dr. Siddharth Sen (Cedar C-101)',
    produce: 'Cherry Tomatoes & Bell Peppers',
    plantedOn: '12 Jan 2026',
    harvestEta: '7 days',
    irrigationStatus: 'Drip Enrolled (Lake Feed)',
  },
  {
    plotNo: 'Plot B-04',
    resident: 'Pallavi Shinde (Pine B-202)',
    produce: 'Bok Choy & Baby Spinach',
    plantedOn: '28 Jan 2026',
    harvestEta: 'Ready for Harvest',
    irrigationStatus: 'Drip Enrolled (Lake Feed)',
  },
  {
    plotNo: 'Plot C-02',
    resident: 'Gaurav Singhal (Oak C-301)',
    produce: 'Medicinal Herbs & Spearmint',
    plantedOn: '04 Feb 2026',
    harvestEta: '14 days',
    irrigationStatus: 'Drip Enrolled (Lake Feed)',
  },
  {
    plotNo: 'Plot D-03',
    resident: 'Ananya Deshmukh (Maple D-102)',
    produce: 'Organic Strawberries & Rosemary',
    plantedOn: '15 Feb 2026',
    harvestEta: '21 days',
    irrigationStatus: 'Drip Enrolled (Lake Feed)',
  },
];

export const GreenviewGardenIrrigation: React.FC<GreenviewGardenIrrigationProps> = ({ onTriggerAlert }) => {
  const [zones, setZones] = useState<GardenZone[]>(INITIAL_ZONES);
  const [rainDelayActive, setRainDelayActive] = useState(false);
  const [aerationPumpActive, setAerationPumpActive] = useState(true);
  const [lakeLevel] = useState(92);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const toggleZoneIrrigation = (zoneId: string) => {
    setZones((prev) =>
      prev.map((z) => {
        if (z.id === zoneId) {
          const isOpening = z.solenoidState === 'CLOSED' || z.solenoidState === 'SCHEDULED';
          const newStatus: 'IRRIGATING' | 'OPTIMAL' = isOpening ? 'IRRIGATING' : 'OPTIMAL';
          const newState: 'OPEN' | 'CLOSED' = isOpening ? 'OPEN' : 'CLOSED';
          const newFlow = isOpening ? 8.5 : 0;
          const newMoisture = isOpening ? Math.min(z.soilMoisture + 8, 85) : z.soilMoisture;

          if (onTriggerAlert) {
            onTriggerAlert(
              isOpening ? `${z.name} Drip Solenoid Engaged` : `${z.name} Drip Cycle Completed`,
              isOpening
                ? `15-minute low-pressure drip pulse active delivering ${newFlow} L/min harvested bio-lake water.`
                : `Solenoid closed. Soil moisture reached ${newMoisture}%.`,
              'LOW'
            );
          }

          return {
            ...z,
            solenoidState: newState,
            flowRateLMin: newFlow,
            status: newStatus,
            soilMoisture: newMoisture,
            lastWatered: isOpening ? 'Just started' : 'Just now',
          };
        }
        return z;
      })
    );
    setActionSuccess('Drip solenoid pulse command transmitted to ESP32 irrigation hub.');
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const toggleRainDelay = () => {
    const newState = !rainDelayActive;
    setRainDelayActive(newState);
    if (onTriggerAlert) {
      onTriggerAlert(
        newState ? 'Smart Weather Rain Delay Activated' : 'Rain Delay Deactivated',
        newState
          ? 'Automated suspension of all 4 drip valve schedules. Utilizing natural rainfall to preserve 1,400L lake water.'
          : 'Normal drip scheduling resumed according to soil sensor capacitive thresholds.',
        'LOW'
      );
    }
  };

  const toggleAerationPump = () => {
    const newState = !aerationPumpActive;
    setAerationPumpActive(newState);
    if (onTriggerAlert) {
      onTriggerAlert(
        newState ? 'Bio-Lake Aeration Fountain Engaged' : 'Bio-Lake Aerator Suspended',
        newState
          ? 'Cascade fountain oxygenating 450,000L bio-lake (DO target: > 6.8 mg/L).'
          : 'Cascade pump switched to low-energy nocturnal circulation mode.',
        'LOW'
      );
    }
  };

  return (
    <div id="greenview-garden-irrigation" className="space-y-6 animate-in fade-in duration-300 text-slate-200">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-slate-900/90 to-teal-950/50 border border-emerald-900/60 shadow-xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-300 border border-emerald-700 text-[10px] font-mono font-bold flex items-center gap-1">
              <Trees className="w-3 h-3" /> GREENVIEW ENCLAVE EXCLUSIVE
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-teal-900/60 text-teal-300 border border-teal-700 text-[10px] font-mono">
              Eco Bio-Lake & Smart Agro-Plots
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Sprout className="w-7 h-7 text-emerald-400" />
            Community Garden Drip Irrigation & Bio-Lake Telemetry
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Automated micro-drip solenoid manifolds fed 100% by the central 450,000L Rainwater Retention Bio-Lake with capacitive soil telemetry and resident farm plot governance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-toggle-aeration"
            onClick={toggleAerationPump}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition border ${
              aerationPumpActive
                ? 'bg-teal-900/60 border-teal-700 text-teal-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Waves className={`w-3.5 h-3.5 ${aerationPumpActive ? 'animate-pulse text-teal-400' : ''}`} />
            Lake Aerator: {aerationPumpActive ? 'CASCADE ON' : 'STANDBY'}
          </button>

          <button
            id="btn-toggle-raindelay"
            onClick={toggleRainDelay}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition ${
              rainDelayActive
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Rain Delay: {rainDelayActive ? 'ACTIVE' : 'OFF'}
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="text-emerald-400 hover:text-emerald-200 text-xs font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-teal-900/40 shadow-md">
          <div className="flex items-center justify-between text-teal-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Bio-Lake Storage</span>
            <Waves className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">{lakeLevel}% <span className="text-xs font-normal text-slate-400">450k L</span></div>
          <div className="text-[10px] text-teal-400/90 font-mono mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +12,000 L harvested today
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-900/40 shadow-md">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Avg Soil Moisture</span>
            <Sprout className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">48.8% <span className="text-xs font-normal text-slate-400">Index</span></div>
          <div className="text-[10px] text-emerald-400/90 font-mono mt-1">
            Optimal root zone (40% - 65%)
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-900/40 shadow-md">
          <div className="flex items-center justify-between text-cyan-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Daily Irrigation</span>
            <Droplets className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">1,280 <span className="text-xs font-normal text-slate-400">Liters</span></div>
          <div className="text-[10px] text-cyan-400/90 font-mono mt-1">
            100% harvested rainwater (₹0)
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-blue-900/40 shadow-md">
          <div className="flex items-center justify-between text-blue-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Water Quality (DO)</span>
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">6.8 <span className="text-xs font-normal text-slate-400">mg/L</span></div>
          <div className="text-[10px] text-blue-400/90 font-mono mt-1">
            Turbidity 1.8 NTU • pH 7.4
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-900/40 shadow-md col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-[11px] font-mono text-slate-400">Solenoid Valves</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-white">4 / 4 <span className="text-xs font-normal text-slate-400">Online</span></div>
          <div className="text-[10px] text-amber-400/90 font-mono mt-1">
            ESP32 LoRaWAN Node Active
          </div>
        </div>
      </div>

      {/* Main Grid: Multi-Zone Drip Control Matrix & Real-time Moisture History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 4 Drip Zones Interactive Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-400" />
              Multi-Zone Soil Moisture & Automated Solenoid Matrix
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Auto-triggers when soil moisture falls below threshold
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zones.map((zone) => {
              const isLow = zone.soilMoisture < zone.targetMoistureMin;
              const isIrrigating = zone.solenoidState === 'OPEN' || zone.solenoidState === 'MISTING';

              return (
                <div
                  key={zone.id}
                  className={`p-4 rounded-2xl bg-slate-900/90 border transition-all shadow-md space-y-3 ${
                    isIrrigating
                      ? 'border-cyan-500/60 bg-cyan-950/20 shadow-cyan-950/30'
                      : isLow
                      ? 'border-amber-500/50 bg-amber-950/20'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-white">{zone.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{zone.quadrant}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                        isIrrigating
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-700 animate-pulse'
                          : isLow
                          ? 'bg-amber-950 text-amber-300 border-amber-700'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {zone.solenoidState}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">{zone.crops}</p>

                  {/* Soil Moisture Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-cyan-400" /> Soil Moisture:
                      </span>
                      <span className={`font-bold ${isLow ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {zone.soilMoisture}% (Target: &gt;{zone.targetMoistureMin}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isIrrigating ? 'bg-cyan-400' : isLow ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.min(zone.soilMoisture, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Telemetry Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span>Soil Temp:</span>
                      <span className="text-slate-200 font-bold">{zone.soilTemp}°C</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span>Drip Flow:</span>
                      <span className="text-cyan-300 font-bold">{zone.flowRateLMin} L/min</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono truncate max-w-[130px]">
                      {zone.lastWatered}
                    </span>
                    <button
                      id={`btn-pulse-${zone.id}`}
                      onClick={() => toggleZoneIrrigation(zone.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition ${
                        isIrrigating
                          ? 'bg-rose-900/80 hover:bg-rose-800 text-rose-200 border border-rose-700'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950'
                      }`}
                    >
                      {isIrrigating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      {isIrrigating ? 'Stop Pulse' : '15m Drip Pulse'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Bio-Lake & Weather History */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Waves className="w-4 h-4 text-teal-400" />
                Retention Bio-Lake Hydrology
              </h3>
              <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 text-[10px] font-mono border border-teal-800 font-bold">
                92% Level
              </span>
            </div>
            <p className="text-slate-400 text-[11px]">Sediment filtration gravel bed & bio-char filtration cycle</p>

            <div className="mt-4 space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Bio-Lake Dissolved Oxygen</span>
                  <span className="font-mono text-emerald-300 font-bold">6.8 mg/L (High)</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Microbial Turbidity Index</span>
                  <span className="font-mono text-cyan-300 font-bold">1.8 NTU (Crystal Clear)</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Alkalinity pH</span>
                  <span className="font-mono text-teal-300 font-bold">7.4 pH (Neutral)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300 font-medium">
                  <span>Smart Rain Harvesting Logic</span>
                  <span className="text-emerald-400 font-mono font-bold">ACTIVE</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Surface runoff from all 8 villa roofs (Cedar, Pine, Oak, Maple, Elm, Birch, Willow, Aspen) channels through reed beds before entering the bio-lake.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800">
            <button
              onClick={() => {
                if (onTriggerAlert) {
                  onTriggerAlert(
                    'Bio-Lake Sand & Carbon Filter Backwash Initiated',
                    'Automated 3-minute reverse flush active to maintain < 2.0 NTU turbidity.',
                    'LOW'
                  );
                }
              }}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Flush Bio-Char Filter Matrix
            </button>
          </div>
        </div>
      </div>

      {/* 24-Hour Soil Moisture vs Drip Volume Curve */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              24-Hour Soil Moisture Dynamics & Bio-Lake Consumption
            </h3>
            <p className="text-slate-400 text-[11px]">Synchronized morning and twilight pulsed irrigation cycles</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> Soil Moisture (%)
            </span>
            <span className="flex items-center gap-1 text-cyan-400">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span> Drip Volume (L)
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={SOIL_HISTORY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
              />
              <Area type="monotone" dataKey="avgMoisture" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMoisture)" name="Avg Soil Moisture (%)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resident Garden Plot Allotment & Harvest Schedule */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              Resident Community Farm Plot Allotment & Harvest Calendar
            </h3>
            <p className="text-slate-400 text-[11px]">Individual agro-plot tracking for Greenview Enclave organic farming guild</p>
          </div>
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 16 of 16 Plots Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Plot Identifier</th>
                <th className="p-3">Allotted Resident</th>
                <th className="p-3">Organic Crops & Produce</th>
                <th className="p-3">Planted Date</th>
                <th className="p-3">Harvest Readiness</th>
                <th className="p-3 text-right">Drip Schedule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {RESIDENT_PLOTS.map((plot, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-bold text-emerald-300">{plot.plotNo}</td>
                  <td className="p-3 text-slate-200 font-sans">{plot.resident}</td>
                  <td className="p-3 text-slate-300 font-sans">{plot.produce}</td>
                  <td className="p-3 text-slate-400">{plot.plantedOn}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        plot.harvestEta === 'Ready for Harvest'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {plot.harvestEta}
                    </span>
                  </td>
                  <td className="p-3 text-right text-cyan-400">{plot.irrigationStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
