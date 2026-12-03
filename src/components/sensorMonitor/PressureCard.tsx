import React from 'react';
import { Gauge, CheckCircle2 } from 'lucide-react';
import { formatValue } from '../../utils/sensorFormat';

interface PressureCardProps {
  pressureBar: number | null | undefined;
  isAssignedCategory?: boolean;
}

export const PressureCard: React.FC<PressureCardProps> = ({
  pressureBar,
  isAssignedCategory = true,
}) => {
  const psiEquivalent =
    pressureBar !== null && pressureBar !== undefined ? pressureBar * 14.50377 : undefined;
  const kpaEquivalent =
    pressureBar !== null && pressureBar !== undefined ? pressureBar * 100 : undefined;
  const isPressurized = pressureBar !== null && pressureBar !== undefined && pressureBar > 0.1;

  return (
    <section
      id="pressure-monitoring-card"
      aria-labelledby="pressure-card-title"
      className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 sm:p-6 transition-colors flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-950/50 text-indigo-400 border border-indigo-500/30">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="pressure-card-title" className="text-sm font-semibold tracking-wide uppercase text-slate-300">
                Pressure Monitoring
              </h2>
              {isAssignedCategory ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                  Real Sensor
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wider">
                  Zeroed (0.0)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Live line pressure transducer</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            id="pressure-status-badge"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
              isPressurized
                ? 'bg-indigo-950/60 text-indigo-300 border-indigo-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <CheckCircle2 className="h-3 w-3 text-indigo-400" />
            <span>{isPressurized ? 'Line Active' : 'Depressurized'}</span>
          </span>
          <span className="px-2 py-1 rounded-md text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
            BAR
          </span>
        </div>
      </div>

      {/* Main Large Reading */}
      <div
        id="pressure-bar-primary-tile"
        className="p-5 sm:p-6 rounded-xl bg-slate-900/80 border border-indigo-500/30 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="font-medium uppercase tracking-wider">System Line Pressure</span>
          <Gauge className="h-4 w-4 text-indigo-400" />
        </div>

        <div className="flex items-baseline gap-2.5 my-3">
          <span
            id="pressure-bar-value"
            className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight text-white"
          >
            {formatValue(pressureBar, undefined, { maxDecimals: 4 })}
          </span>
          <span className="text-xl font-semibold text-indigo-400">bar</span>
        </div>

        {/* Secondary Unit Equivalents (PSI & kPa) */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 mt-2">
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block uppercase tracking-wider">Equivalent PSI</span>
            <span className="text-base font-bold font-mono text-slate-200">
              {formatValue(psiEquivalent, 'psi', { maxDecimals: 2 })}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block uppercase tracking-wider">Equivalent kPa</span>
            <span className="text-base font-bold font-mono text-slate-200">
              {formatValue(kpaEquivalent, 'kPa', { maxDecimals: 1 })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
