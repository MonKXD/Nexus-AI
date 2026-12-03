import React from 'react';

interface MetricTileProps {
  id?: string;
  label: string;
  value: string;
  unit?: string;
  subValue?: string;
  highlight?: boolean;
  accentColor?: 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'cyan' | 'neutral';
  icon?: React.ReactNode;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  id,
  label,
  value,
  unit,
  subValue,
  highlight,
  accentColor = 'neutral',
  icon,
}) => {
  const accentBorderMap = {
    sky: 'border-sky-500/20 hover:border-sky-500/40',
    emerald: 'border-emerald-500/20 hover:border-emerald-500/40',
    amber: 'border-amber-500/20 hover:border-amber-500/40',
    rose: 'border-rose-500/30 hover:border-rose-500/50',
    indigo: 'border-indigo-500/20 hover:border-indigo-500/40',
    cyan: 'border-cyan-500/20 hover:border-cyan-500/40',
    neutral: 'border-slate-800 hover:border-slate-700',
  };

  const accentBadgeMap = {
    sky: 'text-sky-400 bg-sky-950/40',
    emerald: 'text-emerald-400 bg-emerald-950/40',
    amber: 'text-amber-400 bg-amber-950/40',
    rose: 'text-rose-400 bg-rose-950/40',
    indigo: 'text-indigo-400 bg-indigo-950/40',
    cyan: 'text-cyan-400 bg-cyan-950/40',
    neutral: 'text-slate-400 bg-slate-800/60',
  };

  return (
    <div
      id={id}
      className={`relative p-4 rounded-xl bg-slate-900/70 border ${accentBorderMap[accentColor]} transition-colors duration-200 flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
        {icon && <div className={`p-1.5 rounded-lg ${accentBadgeMap[accentColor]}`}>{icon}</div>}
      </div>
      <div className="flex items-baseline gap-1.5 my-1">
        <span
          className={`font-semibold tracking-tight text-white ${
            highlight ? 'text-2xl sm:text-3xl font-mono' : 'text-xl sm:text-2xl font-mono'
          }`}
        >
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
      </div>
      {subValue && <p className="text-xs text-slate-500 mt-1 truncate">{subValue}</p>}
    </div>
  );
};
