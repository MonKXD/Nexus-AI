import fs from 'fs';
let code = fs.readFileSync('src/components/modules/IoTManagement.tsx', 'utf8');

const telemetryTimeMatch = `{d.batteryLevel && (
                <p className="flex justify-between">
                  <span className="text-slate-500">Battery Reserve:</span>
                  <span className="text-emerald-400">{d.batteryLevel}%</span>
                </p>
              )}`;
              
const telemetryTimeReplacement = `{d.batteryLevel && (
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
              )}`;

code = code.replace(telemetryTimeMatch, telemetryTimeReplacement);

fs.writeFileSync('src/components/modules/IoTManagement.tsx', code);
