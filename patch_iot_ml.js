import fs from 'fs';
let code = fs.readFileSync('src/components/modules/IoTManagement.tsx', 'utf8');

// Add icons
code = code.replace(
  "  BatteryCharging\n} from 'lucide-react';",
  "  BatteryCharging,\n  BrainCircuit,\n  CalendarClock,\n  Wrench\n} from 'lucide-react';"
);

// Add Predictive Maintenance Section
const deviceListStart = `{/* Device List */}`;
const predictiveSection = `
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
              <div key={\`pred-\${d.id}\`} className="bg-slate-950 rounded-xl p-3 border border-slate-800 flex flex-col space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-xs font-bold text-white">{d.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{d.controller}</div>
                  </div>
                  <div className={\`px-2 py-0.5 rounded text-[9px] font-bold font-mono border \${statusColor}\`}>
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
`;

code = code.replace(deviceListStart, predictiveSection + "\n      " + deviceListStart);

fs.writeFileSync('src/components/modules/IoTManagement.tsx', code);
