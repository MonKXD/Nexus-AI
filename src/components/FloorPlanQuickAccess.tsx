import React, { useState } from 'react';
import {
  Zap,
  Droplets,
  Lock,
  Unlock,
  Power,
  Shield,
  ShieldAlert,
  Wind,
  Sun,
  Eye,
  Activity,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Home,
  Layers,
  Sparkles,
  Maximize2,
  X
} from 'lucide-react';
import { Flat } from '../types';

export interface SmartDeviceState {
  id: string;
  name: string;
  room: 'LIVING' | 'BEDROOM' | 'FOYER' | 'KITCHEN' | 'BALCONY';
  type: 'LIGHT' | 'HVAC' | 'LOCK' | 'SOLENOID' | 'SECURITY' | 'GEYSER';
  state: 'ON' | 'OFF' | 'LOCKED' | 'UNLOCKED' | 'OPEN' | 'CLOSED' | 'ARMED' | 'DISARMED';
  powerWatts: number;
  temperature?: number;
  lastChanged?: string;
}

interface FloorPlanQuickAccessProps {
  flat?: Flat;
  onClose?: () => void;
  onDeviceToggle?: (deviceId: string, newState: string) => void;
}

export const FloorPlanQuickAccess: React.FC<FloorPlanQuickAccessProps> = ({
  flat,
  onClose,
  onDeviceToggle,
}) => {
  const flatNumber = flat?.flatNumber || 'A-101';
  const residentName = flat?.residentName || 'Vikram Sharma';

  // Local state for interactive smart devices in this flat
  const [devices, setDevices] = useState<Record<string, SmartDeviceState>>({
    'dev-light-living': {
      id: 'dev-light-living',
      name: 'Living Room Cove Lighting',
      room: 'LIVING',
      type: 'LIGHT',
      state: 'ON',
      powerWatts: 45,
    },
    'dev-hvac-living': {
      id: 'dev-hvac-living',
      name: 'Inverter Air Conditioner',
      room: 'LIVING',
      type: 'HVAC',
      state: 'ON',
      powerWatts: 1100,
      temperature: 23,
    },
    'dev-hvac-bed': {
      id: 'dev-hvac-bed',
      name: 'Master Bedroom Dual Inverter',
      room: 'BEDROOM',
      type: 'HVAC',
      state: 'ON',
      powerWatts: 850,
      temperature: 22,
    },
    'dev-light-bed': {
      id: 'dev-light-bed',
      name: 'Bedside Dimmable Ambience',
      room: 'BEDROOM',
      type: 'LIGHT',
      state: 'OFF',
      powerWatts: 18,
    },
    'dev-door-lock': {
      id: 'dev-door-lock',
      name: 'Biometric Smart Deadbolt',
      room: 'FOYER',
      type: 'LOCK',
      state: 'LOCKED',
      powerWatts: 4,
    },
    'dev-foyer-pir': {
      id: 'dev-foyer-pir',
      name: 'Entryway PIR Motion Sensor',
      room: 'FOYER',
      type: 'SECURITY',
      state: 'ARMED',
      powerWatts: 2,
    },
    'dev-water-valve': {
      id: 'dev-water-valve',
      name: 'Solenoid Main Water Shutoff',
      room: 'KITCHEN',
      type: 'SOLENOID',
      state: 'OPEN',
      powerWatts: 12,
    },
    'dev-geyser-relay': {
      id: 'dev-geyser-relay',
      name: '3kW Smart Water Geyser',
      room: 'KITCHEN',
      type: 'GEYSER',
      state: 'OFF',
      powerWatts: 0,
    },
    'dev-balcony-beam': {
      id: 'dev-balcony-beam',
      name: 'Perimeter Laser Tripwire',
      room: 'BALCONY',
      type: 'SECURITY',
      state: 'ARMED',
      powerWatts: 3,
    },
  });

  const [hoveredDeviceId, setHoveredDeviceId] = useState<string | null>(null);
  const [activeRoomFilter, setActiveRoomFilter] = useState<'ALL' | 'LIVING' | 'BEDROOM' | 'FOYER' | 'KITCHEN' | 'BALCONY'>('ALL');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const toggleDevice = (devId: string) => {
    setDevices((prev) => {
      const current = prev[devId];
      if (!current) return prev;

      let nextState = current.state;
      let nextWatts = current.powerWatts;

      if (current.type === 'LIGHT' || current.type === 'GEYSER') {
        nextState = current.state === 'ON' ? 'OFF' : 'ON';
        nextWatts = nextState === 'ON' ? (current.type === 'GEYSER' ? 2800 : 45) : 0;
      } else if (current.type === 'HVAC') {
        nextState = current.state === 'ON' ? 'OFF' : 'ON';
        nextWatts = nextState === 'ON' ? 950 : 0;
      } else if (current.type === 'LOCK') {
        nextState = current.state === 'LOCKED' ? 'UNLOCKED' : 'LOCKED';
      } else if (current.type === 'SOLENOID') {
        nextState = current.state === 'OPEN' ? 'CLOSED' : 'OPEN';
      } else if (current.type === 'SECURITY') {
        nextState = current.state === 'ARMED' ? 'DISARMED' : 'ARMED';
      }

      const updated = {
        ...current,
        state: nextState as SmartDeviceState['state'],
        powerWatts: nextWatts,
        lastChanged: new Date().toLocaleTimeString(),
      };

      setFeedbackToast(`${current.name}: ${nextState}`);
      setTimeout(() => setFeedbackToast(null), 2500);

      if (onDeviceToggle) {
        onDeviceToggle(devId, nextState);
      }

      return { ...prev, [devId]: updated };
    });
  };

  const adjustTemp = (devId: string, delta: number) => {
    setDevices((prev) => {
      const dev = prev[devId];
      if (!dev || dev.temperature === undefined) return prev;
      const newT = Math.max(16, Math.min(30, dev.temperature + delta));
      return {
        ...prev,
        [devId]: { ...dev, temperature: newT },
      };
    });
  };

  const totalLoadWatts = (Object.values(devices) as SmartDeviceState[]).reduce(
    (sum: number, d: SmartDeviceState) => sum + (d.powerWatts || 0),
    0
  );

  return (
    <div className="bg-[#070e1c] border border-cyan-500/50 rounded-3xl p-5 md:p-6 text-slate-100 shadow-2xl max-w-4xl w-full mx-auto space-y-4 animate-in fade-in zoom-in-95">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-base text-white">Flat {flatNumber} • Floor Plan Quick Access</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                IoT RELAYS SYNCED
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Hover over interactive smart device nodes on the floor plan to toggle live states
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="text-right font-mono text-xs">
            <span className="text-slate-400 block text-[10px] uppercase">Active Load</span>
            <span className="text-amber-400 font-bold font-mono">{(totalLoadWatts / 1000).toFixed(2)} kW</span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Toast Feedback */}
      {feedbackToast && (
        <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-300 px-3 py-1.5 rounded-xl text-xs font-mono flex items-center space-x-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          <span>Quick Access Relay: {feedbackToast}</span>
        </div>
      )}

      {/* Room Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono">
        <span className="text-slate-500 text-[11px] mr-1">Filter Room:</span>
        {(['ALL', 'LIVING', 'BEDROOM', 'FOYER', 'KITCHEN', 'BALCONY'] as const).map((rm) => (
          <button
            key={rm}
            onClick={() => setActiveRoomFilter(rm)}
            className={`px-3 py-1 rounded-xl transition ${
              activeRoomFilter === rm
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
                : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {rm === 'ALL' ? 'Whole Flat Plan' : rm}
          </button>
        ))}
      </div>

      {/* ======================================================== */}
      {/* 2D ARCHITECTURAL FLOOR PLAN WITH INTERACTIVE QUICK-ACCESS HOTSPOTS */}
      {/* ======================================================== */}
      <div className="relative bg-[#040812] border-2 border-cyan-900/60 rounded-2xl p-4 sm:p-6 overflow-hidden min-h-[360px] shadow-inner">
        {/* Floor Blueprint Grid lines */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

        {/* Outer Architectural Walls & Rooms */}
        <div className="relative grid grid-cols-12 grid-rows-8 gap-3 h-[380px] w-full text-xs font-mono">
          
          {/* 1. BALCONY (Top Left) */}
          <div
            className={`col-span-4 row-span-3 rounded-xl border-2 border-dashed border-emerald-800/70 bg-emerald-950/15 p-2.5 flex flex-col justify-between transition-all ${
              activeRoomFilter === 'BALCONY' ? 'ring-2 ring-emerald-400 bg-emerald-950/30' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 text-[11px]">BALCONY & PODIUM</span>
              <span className="text-[9px] text-slate-400">12 x 5 ft</span>
            </div>

            {/* Hotspot Device: Balcony Beam */}
            <div className="flex items-center justify-center">
              <HotspotNode
                device={devices['dev-balcony-beam']}
                isHovered={hoveredDeviceId === 'dev-balcony-beam'}
                onHover={() => setHoveredDeviceId('dev-balcony-beam')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-balcony-beam')}
              />
            </div>
            <span className="text-[9px] text-slate-500 text-center">Perimeter Tripwire Active</span>
          </div>

          {/* 2. LIVING AREA (Top Right & Middle) */}
          <div
            className={`col-span-8 row-span-4 rounded-xl border-2 border-cyan-800/70 bg-slate-900/50 p-3 flex flex-col justify-between transition-all ${
              activeRoomFilter === 'LIVING' ? 'ring-2 ring-cyan-400 bg-cyan-950/20' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="font-bold text-cyan-300 text-[11px]">LIVING & ENTERTAINMENT AREA</span>
              <span className="text-[9px] text-slate-400">18 x 14 ft</span>
            </div>

            {/* Living Room Hotspots Grid */}
            <div className="grid grid-cols-2 gap-4 py-2">
              <HotspotNode
                device={devices['dev-hvac-living']}
                isHovered={hoveredDeviceId === 'dev-hvac-living'}
                onHover={() => setHoveredDeviceId('dev-hvac-living')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-hvac-living')}
                onTempAdjust={(delta) => adjustTemp('dev-hvac-living', delta)}
              />
              <HotspotNode
                device={devices['dev-light-living']}
                isHovered={hoveredDeviceId === 'dev-light-living'}
                onHover={() => setHoveredDeviceId('dev-light-living')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-light-living')}
              />
            </div>

            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>Main Couch & TV Console</span>
              <span className="text-cyan-400">Dimmer Active</span>
            </div>
          </div>

          {/* 3. MASTER BEDROOM (Bottom Left) */}
          <div
            className={`col-span-5 row-span-5 rounded-xl border-2 border-indigo-800/70 bg-indigo-950/15 p-3 flex flex-col justify-between transition-all ${
              activeRoomFilter === 'BEDROOM' ? 'ring-2 ring-indigo-400 bg-indigo-950/30' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="font-bold text-indigo-300 text-[11px]">MASTER BEDROOM</span>
              <span className="text-[9px] text-slate-400">14 x 12 ft</span>
            </div>

            {/* Bedroom Hotspots */}
            <div className="space-y-3 py-1">
              <HotspotNode
                device={devices['dev-hvac-bed']}
                isHovered={hoveredDeviceId === 'dev-hvac-bed'}
                onHover={() => setHoveredDeviceId('dev-hvac-bed')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-hvac-bed')}
                onTempAdjust={(delta) => adjustTemp('dev-hvac-bed', delta)}
              />
              <HotspotNode
                device={devices['dev-light-bed']}
                isHovered={hoveredDeviceId === 'dev-light-bed'}
                onHover={() => setHoveredDeviceId('dev-light-bed')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-light-bed')}
              />
            </div>

            <span className="text-[9px] text-slate-500">King Bed & Wardrobe Section</span>
          </div>

          {/* 4. KITCHEN & UTILITY BAY (Bottom Middle) */}
          <div
            className={`col-span-4 row-span-4 rounded-xl border-2 border-amber-800/70 bg-amber-950/15 p-3 flex flex-col justify-between transition-all ${
              activeRoomFilter === 'KITCHEN' ? 'ring-2 ring-amber-400 bg-amber-950/30' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="font-bold text-amber-300 text-[11px]">KITCHEN & UTILITY</span>
              <span className="text-[9px] text-slate-400">10 x 8 ft</span>
            </div>

            <div className="space-y-2 py-1">
              <HotspotNode
                device={devices['dev-water-valve']}
                isHovered={hoveredDeviceId === 'dev-water-valve'}
                onHover={() => setHoveredDeviceId('dev-water-valve')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-water-valve')}
              />
              <HotspotNode
                device={devices['dev-geyser-relay']}
                isHovered={hoveredDeviceId === 'dev-geyser-relay'}
                onHover={() => setHoveredDeviceId('dev-geyser-relay')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-geyser-relay')}
              />
            </div>

            <span className="text-[9px] text-slate-500">Main Water Inflow Solenoid</span>
          </div>

          {/* 5. FOYER & MAIN ENTRY (Bottom Right) */}
          <div
            className={`col-span-3 row-span-4 rounded-xl border-2 border-rose-800/70 bg-rose-950/15 p-3 flex flex-col justify-between transition-all ${
              activeRoomFilter === 'FOYER' ? 'ring-2 ring-rose-400 bg-rose-950/30' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="font-bold text-rose-300 text-[11px]">MAIN FOYER</span>
              <span className="text-[9px] text-slate-400">ENTRY</span>
            </div>

            <div className="space-y-2 py-1">
              <HotspotNode
                device={devices['dev-door-lock']}
                isHovered={hoveredDeviceId === 'dev-door-lock'}
                onHover={() => setHoveredDeviceId('dev-door-lock')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-door-lock')}
              />
              <HotspotNode
                device={devices['dev-foyer-pir']}
                isHovered={hoveredDeviceId === 'dev-foyer-pir'}
                onHover={() => setHoveredDeviceId('dev-foyer-pir')}
                onLeave={() => setHoveredDeviceId(null)}
                onToggle={() => toggleDevice('dev-foyer-pir')}
              />
            </div>

            <div className="text-[9px] text-rose-400 text-center font-bold">
              DOOR: {devices['dev-door-lock'].state}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Access Legend & Instructions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800 font-mono">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300">Hover Hotspot: Instant Controls</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <span className="text-slate-300">1-Click State Toggle</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-300">Zero-Latency Cloud Sync</span>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// SUBCOMPONENT: HOTSPOT NODE WITH QUICK-ACCESS HOVER CARD
// ==========================================
interface HotspotNodeProps {
  device: SmartDeviceState;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onToggle: () => void;
  onTempAdjust?: (delta: number) => void;
}

const HotspotNode: React.FC<HotspotNodeProps> = ({
  device,
  isHovered,
  onHover,
  onLeave,
  onToggle,
  onTempAdjust,
}) => {
  const isActive =
    device.state === 'ON' ||
    device.state === 'OPEN' ||
    device.state === 'UNLOCKED' ||
    device.state === 'ARMED';

  const getIcon = () => {
    switch (device.type) {
      case 'LIGHT':
        return <Sun className="w-3.5 h-3.5" />;
      case 'HVAC':
        return <Wind className="w-3.5 h-3.5" />;
      case 'LOCK':
        return device.state === 'LOCKED' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />;
      case 'SOLENOID':
        return <Droplets className="w-3.5 h-3.5" />;
      case 'GEYSER':
        return <Zap className="w-3.5 h-3.5" />;
      case 'SECURITY':
        return <Shield className="w-3.5 h-3.5" />;
      default:
        return <Power className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {/* Clickable Node Badge */}
      <button
        onClick={onToggle}
        className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-mono transition-all duration-200 border shadow-md ${
          isActive
            ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500 shadow-cyan-950/60 ring-1 ring-cyan-500/50'
            : 'bg-slate-950/90 text-slate-400 border-slate-800 hover:border-slate-600'
        }`}
      >
        <span className={`${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>{getIcon()}</span>
        <span className="font-bold truncate max-w-[120px]">{device.name.split(' ')[0]}</span>
        <span
          className={`w-2 h-2 rounded-full ${
            isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
          }`}
        />
      </button>

      {/* QUICK ACCESS HOVER OVERLAY CARD */}
      {isHovered && (
        <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 z-50 w-56 bg-[#081224]/95 backdrop-blur-xl border border-cyan-400/90 rounded-2xl p-3 shadow-2xl text-slate-200 animate-in fade-in zoom-in-95 pointer-events-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
            <span className="font-bold text-xs text-white truncate max-w-[140px]">{device.name}</span>
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isActive
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              {device.state}
            </span>
          </div>

          <div className="space-y-2 text-[11px] font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Active Power:</span>
              <span className="text-amber-400 font-bold">{device.powerWatts} W</span>
            </div>

            {device.temperature !== undefined && (
              <div className="flex items-center justify-between text-slate-400">
                <span>Set Temp:</span>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onTempAdjust) onTempAdjust(-1);
                    }}
                    className="w-5 h-5 bg-slate-900 hover:bg-slate-800 rounded text-cyan-300 font-bold flex items-center justify-center border border-slate-700"
                  >
                    -
                  </button>
                  <span className="text-white font-bold px-1">{device.temperature}°C</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onTempAdjust) onTempAdjust(1);
                    }}
                    className="w-5 h-5 bg-slate-900 hover:bg-slate-800 rounded text-cyan-300 font-bold flex items-center justify-center border border-slate-700"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Quick Toggle Button directly in the hover card */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={`w-full py-1.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition mt-2 ${
                isActive
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>
                {device.type === 'LOCK'
                  ? device.state === 'LOCKED'
                    ? 'Unlock Door'
                    : 'Lock Door'
                  : device.type === 'SOLENOID'
                  ? device.state === 'OPEN'
                    ? 'Close Solenoid'
                    : 'Open Solenoid'
                  : isActive
                  ? 'Switch OFF'
                  : 'Switch ON'}
              </span>
            </button>
          </div>

          <div className="w-2.5 h-2.5 bg-[#081224] border-r border-b border-cyan-400/90 rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
        </div>
      )}
    </div>
  );
};
