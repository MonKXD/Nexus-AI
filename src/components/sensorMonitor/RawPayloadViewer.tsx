import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { ESP32SensorData } from '../../types/sensorReadings';

interface RawPayloadViewerProps {
  data: ESP32SensorData | null;
  databasePath: string;
}

export const RawPayloadViewer: React.FC<RawPayloadViewerProps> = ({ data, databasePath }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const formattedJson = data ? JSON.stringify(data, null, 2) : 'No payload received yet.';

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="raw-payload-container" className="rounded-2xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
      <button
        id="toggle-raw-payload-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <span>Real-time Firebase Snapshot ({databasePath})</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          <span>{isOpen ? 'Collapse Payload' : 'Inspect Raw JSON'}</span>
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60 text-xs">
            <span className="text-slate-500">Direct onValue snapshot data:</span>
            <button
              id="copy-payload-btn"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors font-sans text-xs cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>
          <pre
            id="raw-json-output"
            className="text-xs font-mono text-cyan-300/90 overflow-x-auto p-3 rounded-lg bg-slate-900/80 border border-slate-800/80 max-h-72"
          >
            {formattedJson}
          </pre>
        </div>
      )}
    </div>
  );
};
