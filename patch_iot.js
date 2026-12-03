import fs from 'fs';
let code = fs.readFileSync('src/components/modules/IoTManagement.tsx', 'utf8');

code = code.replace("import React from 'react';", "import React, { useState } from 'react';");

code = code.replace(
  "export const IoTManagement: React.FC<IoTManagementProps> = ({\n  devices,\n  onTriggerCalibration,\n}) => {",
  `export const IoTManagement: React.FC<IoTManagementProps> = ({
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
  };`
);

const oldButton = `<button
              id={\`btn-calibrate-\${d.id}\`}
              onClick={() => onTriggerCalibration(d.id)}
              className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center space-x-1 transition"
            >
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span>Calibrate Sensor Offset</span>
            </button>`;

const newButton = `<button
              id={\`btn-calibrate-\${d.id}\`}
              onClick={() => handleCalibrate(d.id)}
              disabled={calibrating === d.id}
              className={\`w-full py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center space-x-2 transition shadow-sm border \${
                calibrating === d.id
                  ? 'bg-purple-900/50 border-purple-800 text-purple-300 animate-pulse'
                  : 'bg-gradient-to-r from-slate-800 to-slate-800/80 hover:from-purple-900/40 hover:to-slate-800 border-slate-700 hover:border-purple-800/50 text-slate-200'
              }\`}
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
            </button>`;

code = code.replace(oldButton, newButton);

fs.writeFileSync('src/components/modules/IoTManagement.tsx', code);
