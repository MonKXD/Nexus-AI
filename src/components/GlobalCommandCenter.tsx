import React, { useState } from 'react';
import { Society, SecurityAlert } from '../types';
import { ALL_SOCIETIES, getGlobalPlatformSummary } from '../data/societiesData';
import {
  Building2,
  Activity,
  Droplets,
  Zap,
  ShieldCheck,
  ShieldAlert,
  Server,
  Layers,
  Users,
  Compass,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Plus,
  ExternalLink,
  Search,
  Eye,
  KeyRound,
  SunMedium,
  Cpu,
  MapPin,
  Flame,
  ChevronRight,
  Sparkles,
  BarChart2,
  Lock,
  Unlock,
  RefreshCw,
} from 'lucide-react';

interface GlobalCommandCenterProps {
  onSelectSociety: (societyId: string) => void;
  onOpenDigitalTwin: (societyId?: string) => void;
  activeAlerts: SecurityAlert[];
  onResolveAlert: (alertId: string) => void;
  onEmergencyBroadcast: () => void;
}

export const GlobalCommandCenter: React.FC<GlobalCommandCenterProps> = ({
  onSelectSociety,
  onOpenDigitalTwin,
  activeAlerts,
  onResolveAlert,
  onEmergencyBroadcast,
}) => {
  const [societiesList, setSocietiesList] = useState<Society[]>(ALL_SOCIETIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'LIVE' | 'DEMO'>('ALL');
  const [gateStates, setGateStates] = useState<Record<string, 'CLOSED' | 'OPEN' | 'HOLD_OPEN'>>({
    'nexus-heights': 'CLOSED',
    'skyline-residency': 'CLOSED',
    'greenview-enclave': 'CLOSED',
  });
  const [gateLoading, setGateLoading] = useState<string | null>(null);
  const [addSocietyModalOpen, setAddSocietyModalOpen] = useState(false);
  const [newSocietyForm, setNewSocietyForm] = useState({
    name: '',
    city: '',
    address: '',
    buildingsCount: 4,
    mode: 'DEMO' as 'LIVE' | 'DEMO',
  });

  const summary = getGlobalPlatformSummary();

  const handleToggleGate = (societyId: string) => {
    setGateLoading(societyId);
    setTimeout(() => {
      setGateStates((prev) => ({
        ...prev,
        [societyId]: prev[societyId] === 'CLOSED' ? 'OPEN' : 'CLOSED',
      }));
      setGateLoading(null);
    }, 600);
  };

  const filteredSocieties = societiesList.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMode = filterMode === 'ALL' || s.mode === filterMode;
    return matchesSearch && matchesMode;
  });

  const handleCreateSociety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocietyForm.name.trim()) return;

    const newId = newSocietyForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newSoc: Society = {
      id: newId,
      name: newSocietyForm.name,
      code: newSocietyForm.name.substring(0, 3).toUpperCase(),
      city: newSocietyForm.city || 'Mumbai',
      state: 'Maharashtra',
      address: newSocietyForm.address || `${newSocietyForm.name}, Maharashtra`,
      buildingsCount: Number(newSocietyForm.buildingsCount) || 4,
      residentsCount: (Number(newSocietyForm.buildingsCount) || 4) * 32,
      devicesCount: (Number(newSocietyForm.buildingsCount) || 4) * 12,
      healthScore: 95,
      status: 'OPERATIONAL',
      mode: newSocietyForm.mode,
      waterStatus: 'OPTIMAL',
      electricityStatus: 'NORMAL',
      securityStatus: 'SECURE',
      activeAlertsCount: 0,
      gateName: `${newSocietyForm.name} Main Gate 01`,
      gateStatus: 'CLOSED',
      amenitiesList: ['Clubhouse', 'Gym', 'Swimming Pool', 'Play Area'],
      description: `Newly provisioned smart community ecosystem on NEXUS AI.`,
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=600',
      stats: {
        waterDailyLiters: 12000,
        waterTrend: -2,
        powerDailyKwh: 800,
        powerTrend: -1,
        solarDailyKwh: 220,
        securityHealthPercent: 98,
        deviceHealthPercent: 96,
        sustainabilityScore: 92,
        maintenanceScore: 95,
        activeVisitorsCount: 4,
      },
    };

    setSocietiesList((prev) => [...prev, newSoc]);
    setAddSocietyModalOpen(false);
    setNewSocietyForm({ name: '', city: '', address: '', buildingsCount: 4, mode: 'DEMO' });
  };

  return (
    <div id="global-command-center" className="p-4 sm:p-6 lg:p-8 space-y-6 pb-12 w-full max-w-7xl mx-auto text-slate-200">
      {/* Top Banner: Global Super Admin Overview */}
      <div className="bg-gradient-to-r from-[#0d1627] via-[#101b33] to-[#0d1627] border border-cyan-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5 mb-1.5">
              <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans">
                    NEXUS AI <span className="text-cyan-400 font-mono text-lg">Central Command</span>
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    SUPER ADMIN SOVEREIGNTY
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Multi-Society Smart Community Operating System • 3 Connected Ecosystems • Live Telemetry Mesh
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onOpenDigitalTwin()}
              className="px-3.5 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center space-x-2 transition shadow-md hover:shadow-cyan-500/10"
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>3D Global Network Map</span>
            </button>
            <button
              onClick={() => setAddSocietyModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition shadow-lg shadow-purple-900/30"
            >
              <Plus className="w-4 h-4" />
              <span>Provision New Society</span>
            </button>
          </div>
        </div>

        {/* Global Summary KPI Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Societies</span>
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-white font-mono">{summary.totalSocieties}</div>
            <div className="text-[10px] text-emerald-400 flex items-center mt-0.5">
              <span>1 Live • 2 Demo</span>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Total Buildings</span>
              <Layers className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-bold text-white font-mono">{summary.totalBuildings}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">18 Active Towers</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Residents</span>
              <Users className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-white font-mono">{summary.totalResidents}</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">842 Active Profiles</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>IoT Edge Nodes</span>
              <Cpu className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-bold text-white font-mono">{summary.totalDevices}</div>
            <div className="text-[10px] text-purple-400 mt-0.5">ESP32 Telemetry Mesh</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Water Inflow</span>
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <div className="text-xl font-bold text-sky-400 font-mono">
              {(summary.totalWaterDailyLiters / 1000).toFixed(1)}k <span className="text-xs font-normal">L/d</span>
            </div>
            <div className="text-[10px] text-emerald-400 flex items-center mt-0.5">
              <TrendingDown className="w-2.5 h-2.5 mr-0.5" /> 6.8% Optimization
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Solar Microgrid</span>
              <SunMedium className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-bold text-amber-400 font-mono">
              {summary.totalSolarDailyKwh} <span className="text-xs font-normal">kWh/d</span>
            </div>
            <div className="text-[10px] text-amber-400 mt-0.5">29.4% Green Offset</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar for Societies */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0d1424] border border-slate-800 rounded-xl p-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-medium text-slate-400">Filter View:</span>
          <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-xs">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterMode === 'ALL' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Societies ({societiesList.length})
            </button>
            <button
              onClick={() => setFilterMode('LIVE')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterMode === 'LIVE' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ● Live Hardware (1)
            </button>
            <button
              onClick={() => setFilterMode('DEMO')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterMode === 'DEMO' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ◉ Demo Simulations (2)
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search society, city, address..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition"
          />
        </div>
      </div>

      {/* Society Ecosystem Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {filteredSocieties.map((soc) => {
          const isLive = soc.mode === 'LIVE';
          const gateState = gateStates[soc.id] || 'CLOSED';

          return (
            <div
              key={soc.id}
              className={`bg-[#0d1424] border rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-xl hover:shadow-cyan-950/20 flex flex-col justify-between ${
                isLive ? 'border-emerald-500/40' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Card Header with Image and Mode Tag */}
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                  <img
                    src={soc.imageUrl}
                    alt={soc.name}
                    className="w-full h-full object-cover opacity-80 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-[#0d1424]/40 to-transparent" />

                  {/* Badges on top */}
                  <div className="absolute top-3 left-3 flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border shadow-md ${
                        isLive
                          ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60 animate-pulse'
                          : 'bg-blue-950/90 text-blue-300 border-blue-500/50'
                      }`}
                    >
                      {isLive ? '● LIVE HARDWARE' : '◉ DEMO SIMULATION'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-900/90 text-slate-300 border border-slate-700">
                      {soc.city}
                    </span>
                  </div>

                  {/* Health Score Pill */}
                  <div className="absolute top-3 right-3 bg-slate-950/90 border border-slate-700/80 rounded-xl px-2.5 py-1 flex items-center space-x-1.5 shadow-lg">
                    <Activity className={`w-3.5 h-3.5 ${soc.healthScore >= 90 ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <span className="text-xs font-bold text-white font-mono">{soc.healthScore}%</span>
                    <span className="text-[10px] text-slate-400">Health</span>
                  </div>

                  {/* Society Title overlay */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
                      <span>{soc.name}</span>
                      <span className="text-xs font-mono font-normal text-cyan-400">({soc.code})</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 truncate flex items-center mt-0.5">
                      <MapPin className="w-3 h-3 mr-1 text-slate-400 shrink-0" />
                      {soc.address}
                    </p>
                  </div>
                </div>

                {/* Society Body Metrics */}
                <div className="p-4 space-y-4">
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {soc.description}
                  </p>

                  {/* Infrastructure stats */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 text-center">
                    <div>
                      <div className="text-[10px] text-slate-400">Buildings</div>
                      <div className="text-sm font-bold text-white font-mono mt-0.5">{soc.buildingsCount} Towers</div>
                    </div>
                    <div className="border-x border-slate-800">
                      <div className="text-[10px] text-slate-400">Residents</div>
                      <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">{soc.residentsCount}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">IoT Devices</div>
                      <div className="text-sm font-bold text-purple-400 font-mono mt-0.5">{soc.devicesCount}</div>
                    </div>
                  </div>

                  {/* Telemetry Status Pills */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <div className="flex items-center space-x-2">
                        <Droplets className="w-3.5 h-3.5 text-sky-400" />
                        <span className="text-slate-300 text-[11px]">Water Daily</span>
                      </div>
                      <div className="flex items-center space-x-2 font-mono">
                        <span className="text-slate-200 font-semibold">{soc.stats.waterDailyLiters.toLocaleString()} L</span>
                        <span className={`text-[10px] ${soc.stats.waterTrend <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {soc.stats.waterTrend <= 0 ? `↓ ${Math.abs(soc.stats.waterTrend)}%` : `↑ ${soc.stats.waterTrend}%`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <div className="flex items-center space-x-2">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-slate-300 text-[11px]">Power Load</span>
                      </div>
                      <div className="flex items-center space-x-2 font-mono">
                        <span className="text-slate-200 font-semibold">{soc.stats.powerDailyKwh} kWh</span>
                        <span className="text-[10px] text-amber-400 font-mono">
                          (☀ {soc.stats.solarDailyKwh} kWh)
                        </span>
                      </div>
                    </div>

                    {/* Gate Control Bar */}
                    <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <div className="flex items-center space-x-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-slate-300 text-[11px] truncate max-w-[130px]">{soc.gateName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            gateState === 'OPEN'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {gateState}
                        </span>
                        <button
                          onClick={() => handleToggleGate(soc.id)}
                          disabled={gateLoading === soc.id}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono flex items-center space-x-1 border border-slate-700 transition"
                        >
                          {gateLoading === soc.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
                          ) : gateState === 'OPEN' ? (
                            <Lock className="w-3 h-3 text-amber-400" />
                          ) : (
                            <Unlock className="w-3 h-3 text-emerald-400" />
                          )}
                          <span>{gateState === 'OPEN' ? 'Close' : 'Open'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 pt-0">
                <button
                  onClick={() => onSelectSociety(soc.id)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition shadow-lg shadow-cyan-950/40"
                >
                  <span>Open {soc.name} Ecosystem</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Alerts & Active Incident Stream */}
      <div className="bg-[#0d1424] border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">Central Incident & Security Dispatch (All Societies)</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {activeAlerts.length} Active System Alerts
          </span>
        </div>

        {activeAlerts.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
            All society sectors are operational with zero critical alerts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeAlerts.slice(0, 6).map((alert) => (
              <div
                key={alert.id}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex flex-col justify-between space-y-2 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                        alert.severity === 'CRITICAL' || alert.severity === 'HIGH'
                          ? 'bg-red-950/80 text-red-400 border-red-800/80'
                          : 'bg-amber-950/80 text-amber-400 border-amber-800/80'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{alert.timestamp}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200">{alert.title}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{alert.details}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-[10px] text-slate-400 truncate max-w-[130px]">{alert.location}</span>
                  <button
                    onClick={() => onResolveAlert(alert.id)}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 text-[10px] font-mono transition"
                  >
                    Resolve Alert
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Society Modal */}
      {addSocietyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1424] border border-cyan-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-cyan-400" />
                <span>Provision New Society</span>
              </h3>
              <button
                onClick={() => setAddSocietyModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSociety} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Society Name</label>
                <input
                  type="text"
                  required
                  value={newSocietyForm.name}
                  onChange={(e) => setNewSocietyForm({ ...newSocietyForm, name: e.target.value })}
                  placeholder="e.g. Imperial Towers"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">City</label>
                  <input
                    type="text"
                    value={newSocietyForm.city}
                    onChange={(e) => setNewSocietyForm({ ...newSocietyForm, city: e.target.value })}
                    placeholder="e.g. Navi Mumbai"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Number of Towers</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newSocietyForm.buildingsCount}
                    onChange={(e) =>
                      setNewSocietyForm({ ...newSocietyForm, buildingsCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Address / Location</label>
                <input
                  type="text"
                  value={newSocietyForm.address}
                  onChange={(e) => setNewSocietyForm({ ...newSocietyForm, address: e.target.value })}
                  placeholder="e.g. Sector 18, Palm Beach Road, Navi Mumbai"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Operating Mode</label>
                <select
                  value={newSocietyForm.mode}
                  onChange={(e) =>
                    setNewSocietyForm({ ...newSocietyForm, mode: e.target.value as 'LIVE' | 'DEMO' })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="DEMO">Demo Simulated Environment</option>
                  <option value="LIVE">Live Hardware (ESP32 Mesh)</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAddSocietyModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold shadow-md transition"
                >
                  Create Society Ecosystem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
