import React, { useState } from 'react';
import { IoTDevice } from '../../types';
import {
  Cpu,
  Wifi,
  Activity,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Terminal,
  Layers,
  BatteryCharging,
  BrainCircuit,
  CalendarClock,
  Wrench
} from 'lucide-react';

interface IoTManagementProps {
  devices: IoTDevice[];
  onTriggerCalibration: (id: string) => void;
}

export const IoTManagement: React.FC<IoTManagementProps> = ({
  devices,
  onTriggerCalibration,
}) => {
  const [calibrating, setCalibrating] = useState<string | null>(null);

  const handleCalibrate = (id: string) => {
    setCalibrating(id);
    setTimeout(() => {
      onTriggerCalibration(id);
      setCalibrating(null);
    }, 1500);
  };
  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-purple-400" />
            <span>IoT Device & ESP32 Microcontroller Fleet</span>
          </h2>
          <p className="text-xs text-slate-400">
            ESP32 Controllers, Telemetry Webhooks, Sensor Calibration, Firmware Management & Offline Diagnostic Logs
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-purple-950/60 border border-purple-800/60 font-mono text-xs text-purple-300 font-bold">
          {devices.filter((d) => d.status === 'ONLINE').length} / {devices.length} Nodes Synced
        </span>
      </div>

      
      {/* Predictive Maintenance & Lifespan ML Model */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
          <BrainCircuit className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-sm text-white">AI Predictive Maintenance & Lifespan Model</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map(d => {
            // Mock ML calculation based on telemetry
            // If battery is low, or readings fluctuate, decrease lifespan
            let baseLifespan = 365; // days
            if (d.batteryLevel) baseLifespan = d.batteryLevel * 3;
            
            // Random stability factor derived from ID
            const hash = d.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
            const stabilityFactor = (hash % 100) / 100;
            
            const estimatedRemainingDays = Math.floor(baseLifespan * stabilityFactor) + 15;
            
            let status = 'HEALTHY';
            let statusColor = 'text-emerald-400 bg-emerald-950/50 border-emerald-800/50';
            if (estimatedRemainingDays < 30) {
              status = 'CRITICAL';
              statusColor = 'text-red-400 bg-red-950/50 border-red-800/50';
            } else if (estimatedRemainingDays < 90) {
              status = 'MAINTENANCE_DUE';
              statusColor = 'text-amber-400 bg-amber-950/50 border-amber-800/50';
            }

            return (
              <div key={`pred-${d.id}`} className="bg-slate-950 rounded-xl p-3 border border-slate-800 flex flex-col space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-xs font-bold text-white">{d.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{d.controller}</div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono border ${statusColor}`}>
                    {status}
                  </div>
                </div>
                
                <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-800/50">
                  <div className="flex items-center space-x-1.5 text-slate-400">
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Est. Lifespan:</span>
                  </div>
                  <span className="font-mono font-bold text-indigo-300">{estimatedRemainingDays} Days</span>
                </div>
                
                {status !== 'HEALTHY' && (
                  <button className="mt-2 w-full py-1 bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-800/50 rounded flex items-center justify-center space-x-1 text-[10px] font-bold text-indigo-300 transition">
                    <Wrench className="w-3 h-3" />
                    <span>Schedule Maintenance</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Device List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((d) => (
          <div key={d.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="font-bold text-sm text-white block">{d.name}</span>
                <span className="text-[10px] font-mono text-cyan-400">{d.locationDescription}</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  d.status === 'ONLINE'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {d.status}
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-300 font-mono">
              <p className="flex justify-between">
                <span className="text-slate-500">Controller:</span>
                <span className="text-white font-bold">{d.controller}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">IP Address:</span>
                <span className="text-slate-300">{d.ipAddress}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Firmware:</span>
                <span className="text-purple-300">{d.firmwareVersion}</span>
              </p>
              {d.batteryLevel && (
                <p className="flex justify-between">
                  <span className="text-slate-500">Battery Reserve:</span>
                  <span className="text-emerald-400">{d.batteryLevel}%</span>
                </p>
              )}
              {d.lastTelemetryTime && (
                <p className="flex justify-between">
                  <span className="text-slate-500">Last Telemetry:</span>
                  <span className="text-cyan-400 font-bold">{d.lastTelemetryTime}</span>
                </p>
              )}
            </div>

            {/* Live Sensor Readings Object Display */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] font-mono space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Telemetry Readings</span>
              {Object.entries(d.readings).map(([k, v]) => (
                <div key={k} className="flex justify-between text-slate-300">
                  <span className="text-slate-400">{k}:</span>
                  <span className="text-cyan-300 font-bold">{String(v)}</span>
                </div>
              ))}
            </div>

            {/* Calibration Trigger Button */}
            <button
              id={`btn-calibrate-${d.id}`}
              onClick={() => handleCalibrate(d.id)}
              disabled={calibrating === d.id}
              className={`w-full py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center space-x-2 transition shadow-sm border ${
                calibrating === d.id
                  ? 'bg-purple-900/50 border-purple-800 text-purple-300 animate-pulse'
                  : 'bg-gradient-to-r from-slate-800 to-slate-800/80 hover:from-purple-900/40 hover:to-slate-800 border-slate-700 hover:border-purple-800/50 text-slate-200'
              }`}
            >
              {calibrating === d.id ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  <span>Calibrating...</span>
                </>
              ) : (
                <>
                  <Sliders className="w-3.5 h-3.5 text-purple-400" />
                  <span>Calibrate Sensor Offset</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
