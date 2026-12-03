import React from 'react';
import { sendTelemetryUpdate, controlGate } from '../../services/api';
import {
  Microchip,
  Cpu,
  Droplets,
  Zap,
  Shield,
  Lightbulb,
  Radio,
  Play,
  Activity,
  Sparkles,
  Sliders
} from 'lucide-react';

interface PhysicalPrototypeViewProps {
  onSimulateLeakToggle: () => void;
  waterLeakActive: boolean;
  gateOpen: boolean;
  onToggleGate: (open: boolean) => void;
  flatLights: Record<string, boolean>;
  onToggleFlatLight: (flatKey: string) => void;
}

export const PhysicalPrototypeView: React.FC<PhysicalPrototypeViewProps> = ({
  onSimulateLeakToggle,
  waterLeakActive,
  gateOpen,
  onToggleGate,
  flatLights,
  onToggleFlatLight,
}) => {
  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Microchip className="w-6 h-6 text-orange-400" />
            <span>Miniature Physical Hardware Prototype Simulator</span>
          </h2>
          <p className="text-xs text-slate-400">
            Interactive control panel for the physical 3–5 Flat Community prototype (ESP32, Water Level, Solenoids, Servo Gate & LEDs)
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-orange-950/60 border border-orange-800/60 font-mono text-xs text-orange-300 font-bold flex items-center space-x-2">
          <Radio className="w-4 h-4 text-orange-400 animate-pulse" />
          <span>ESP32 Physical REST/WebSocket Endpoint Ready</span>
        </span>
      </div>

      {/* Hardware Prototype Component Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Module 1: Hydro Substation & Overhead Tank */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2.5 text-sky-400 font-bold text-sm border-b border-slate-800 pb-2">
            <Droplets className="w-5 h-5" />
            <span>ESP32 #1: Water Tank & Flow Sensors</span>
          </div>

          <div className="space-y-2 text-xs">
            <p className="text-slate-400">Controls ultrasonic level sensor, solenoid valves, and pipe flow meters.</p>

            <button
              id="btn-proto-toggle-leak"
              onClick={onSimulateLeakToggle}
              className={`w-full py-2.5 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition ${
                waterLeakActive
                  ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span>{waterLeakActive ? 'Clear Pipe Leak Anomaly' : 'Simulate Pipe Leak Event'}</span>
            </button>
          </div>
        </div>

        {/* Module 2: Smart Servo Main Gate */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2.5 text-amber-400 font-bold text-sm border-b border-slate-800 pb-2">
            <Shield className="w-5 h-5" />
            <span>ESP32 #2: Servo Gate & Camera Module</span>
          </div>

          <div className="space-y-2 text-xs">
            <p className="text-slate-400">Controls SG90 Servo Motor barrier arm, ultrasonic distance, and camera trigger.</p>

            <button
              id="btn-proto-toggle-gate"
              onClick={async () => {
                const next = !gateOpen;
                await controlGate(next ? 'OPEN' : 'CLOSE');
                onToggleGate(next);
              }}
              className={`w-full py-2.5 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition ${
                gateOpen
                  ? 'bg-amber-600 hover:bg-amber-500 text-slate-950'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>{gateOpen ? 'Servo Arm: 90° (OPEN)' : 'Servo Arm: 0° (CLOSED)'}</span>
            </button>
          </div>
        </div>

        {/* Module 3: Flat Miniature LED Grid */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2.5 text-orange-400 font-bold text-sm border-b border-slate-800 pb-2">
            <Lightbulb className="w-5 h-5" />
            <span>ESP32 #3: Miniature Flat LED Grid</span>
          </div>

          <div className="space-y-2 text-xs">
            <p className="text-slate-400">Controls physical LED indicators representing flat lights and power state.</p>

            <div className="grid grid-cols-2 gap-2">
              {Object.entries(flatLights).map(([flatKey, isOn]) => (
                <button
                  key={flatKey}
                  id={`btn-led-${flatKey}`}
                  onClick={() => onToggleFlatLight(flatKey)}
                  className={`py-2 px-3 rounded-xl font-mono text-[11px] font-bold flex items-center justify-between border transition ${
                    isOn
                      ? 'bg-amber-950 text-amber-300 border-amber-800 shadow-md shadow-amber-950/40'
                      : 'bg-slate-950 text-slate-500 border-slate-800'
                  }`}
                >
                  <span>{flatKey.toUpperCase()}</span>
                  <span className={`w-2 h-2 rounded-full ${isOn ? 'bg-amber-400 animate-pulse' : 'bg-slate-700'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
