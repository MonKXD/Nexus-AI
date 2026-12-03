import fs from 'fs';
let code = fs.readFileSync('src/components/Header.tsx', 'utf8');

// Add VoiceCommand import
const importMatch = `import { Building2 } from 'lucide-react';`;
const voiceCommandImport = `import { VoiceCommand } from './VoiceCommand';`;

code = code.replace(
  `Building2\n} from 'lucide-react';`,
  `Building2\n} from 'lucide-react';\n${voiceCommandImport}`
);

// Add onVoiceCommand to props
code = code.replace(
  "  hardwareOnline: boolean;",
  "  hardwareOnline: boolean;\n  onVoiceCommand: (cmd: string) => void;"
);

code = code.replace(
  "  hardwareOnline,\n}) => {",
  "  hardwareOnline,\n  onVoiceCommand,\n}) => {"
);

// We need to add the sync state "syncStatus: 'SYNCED' | 'CACHED';" to HeaderProps
code = code.replace(
  "  hardwareOnline: boolean;\n  onVoiceCommand: (cmd: string) => void;",
  "  hardwareOnline: boolean;\n  syncStatus: 'SYNCED' | 'CACHED';\n  onVoiceCommand: (cmd: string) => void;"
);

code = code.replace(
  "  hardwareOnline,\n  onVoiceCommand,\n}) => {",
  "  hardwareOnline,\n  syncStatus,\n  onVoiceCommand,\n}) => {"
);

// Add VoiceCommand UI next to the AI Copilot button in Right Controls
const controlsMatch = `{/* AI Copilot Toggle */}`;
const newControls = `<VoiceCommand onCommand={onVoiceCommand} />\n        {/* AI Copilot Toggle */}`;
code = code.replace(controlsMatch, newControls);

// Change the hardware indicator to include Sync Status
const indicatorMatch = `<div className="flex items-center space-x-1.5">
            <span className={\`w-2 h-2 rounded-full \${hardwareOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}\`} />
            <span className="text-slate-300 font-mono text-[11px]">
              {hardwareOnline ? 'ESP32 HARDWARE SYNCED' : 'SIMULATED TELEMETRY'}
            </span>
          </div>`;

const newIndicator = `<div className="flex items-center space-x-1.5">
            <span className={\`w-2 h-2 rounded-full \${hardwareOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}\`} />
            <span className="text-slate-300 font-mono text-[11px]">
              {hardwareOnline ? 'ESP32 SYNCED' : 'SIMULATED'}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-800" />
          <div className="flex items-center space-x-1.5">
            <span className={\`w-2 h-2 rounded-full \${syncStatus === 'SYNCED' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500 animate-pulse'}\`} />
            <span className={\`font-mono text-[11px] \${syncStatus === 'SYNCED' ? 'text-slate-300' : 'text-amber-400 font-bold'}\`}>
              {syncStatus === 'CACHED' ? 'OFFLINE CACHE' : 'LIVE'}
            </span>
          </div>`;
          
code = code.replace(indicatorMatch, newIndicator);

fs.writeFileSync('src/components/Header.tsx', code);
