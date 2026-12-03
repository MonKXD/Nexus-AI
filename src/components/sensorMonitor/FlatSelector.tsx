import React from 'react';
import { Building2, Radio, CheckCircle, Flame, Droplets, Gauge, Zap } from 'lucide-react';
import { ESP32SensorData, FlatSensorInfo } from '../../types/sensorReadings';

interface FlatSelectorProps {
  flats: FlatSensorInfo[];
  selectedFlatId: string; // 'all' or flat id ('flat-101', etc.)
  onSelectFlat: (id: string) => void;
  getFlatData: (flat: FlatSensorInfo) => ESP32SensorData | null;
}

export const FlatSelector: React.FC<FlatSelectorProps> = ({
  flats,
  selectedFlatId,
  onSelectFlat,
  getFlatData,
}) => {
  return (
    <div id="flat-selector-container" className="space-y-3">
      {/* View Switcher / Tab Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-2 sm:p-2.5 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
          {/* All Flats Grid View Button */}
          <button
            id="tab-all-flats"
            onClick={() => onSelectFlat('all')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
              selectedFlatId === 'all'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>All 4 Flats (Overview)</span>
          </button>

          {/* Individual Flat Buttons */}
          {flats.map((flat) => {
            const isSelected = selectedFlatId === flat.id;
            return (
              <button
                key={flat.id}
                id={`tab-${flat.id}`}
                onClick={() => onSelectFlat(flat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                    : 'bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border border-slate-700/70'
                }`}
              >
                <span>{flat.name}</span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                    isSelected
                      ? 'bg-slate-950/80 text-cyan-300'
                      : flat.assignedCategory === 'FIRE'
                      ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                      : flat.assignedCategory === 'WATER'
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                      : flat.assignedCategory === 'PRESSURE'
                      ? 'bg-indigo-950 text-indigo-400 border border-indigo-500/40'
                      : 'bg-amber-950 text-amber-400 border border-amber-500/40'
                  }`}
                >
                  {flat.assignedCategory === 'FIRE' && <Flame className="h-2.5 w-2.5" />}
                  {flat.assignedCategory === 'WATER' && <Droplets className="h-2.5 w-2.5" />}
                  {flat.assignedCategory === 'PRESSURE' && <Gauge className="h-2.5 w-2.5" />}
                  {flat.assignedCategory === 'ELECTRICITY' && <Zap className="h-2.5 w-2.5" />}
                  {flat.assignedCategory}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-400 px-2 flex items-center gap-2 sm:self-center flex-wrap">
          <span className="flex items-center gap-1 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span> F101: Fire
          </span>
          <span className="flex items-center gap-1 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span> F102: Water
          </span>
          <span className="flex items-center gap-1 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span> F201: Pressure
          </span>
          <span className="flex items-center gap-1 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span> F202: Power
          </span>
        </div>
      </div>

      {/* Mini Overview Metric Cards Strip (Summary across all 4 flats) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {flats.map((flat) => {
          const flatData = getFlatData(flat);
          const isSelected = selectedFlatId === flat.id || selectedFlatId === 'all';

          return (
            <div
              key={`summary-${flat.id}`}
              onClick={() => onSelectFlat(flat.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                isSelected && selectedFlatId !== 'all'
                  ? 'bg-slate-900 border-cyan-400/80 ring-2 ring-cyan-400/50 shadow-lg'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-slate-100">{flat.name}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-emerald-400" />
                  {flat.assignedCategoryLabel.split(' ')[0]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {/* Fire Metric */}
                <div
                  className={`p-1.5 rounded border ${
                    flat.assignedCategory === 'FIRE'
                      ? 'bg-rose-950/40 border-rose-500/40'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Flame className="h-3 w-3 text-rose-400" /> Fire
                    {flat.assignedCategory === 'FIRE' && (
                      <span className="text-[9px] text-rose-300 font-sans font-bold">●</span>
                    )}
                  </div>
                  <div
                    className={`font-bold mt-0.5 ${
                      flatData?.fireDetected ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                    }`}
                  >
                    {flatData?.fireDetected ? 'ALERT' : 'SAFE'}
                  </div>
                </div>

                {/* Water Metric */}
                <div
                  className={`p-1.5 rounded border ${
                    flat.assignedCategory === 'WATER'
                      ? 'bg-cyan-950/40 border-cyan-500/40'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Droplets className="h-3 w-3 text-cyan-400" /> Water
                    {flat.assignedCategory === 'WATER' && (
                      <span className="text-[9px] text-cyan-300 font-sans font-bold">●</span>
                    )}
                  </div>
                  <div className="font-bold text-slate-200 mt-0.5">
                    {flatData?.waterStoragePercentage !== null && flatData?.waterStoragePercentage !== undefined
                      ? `${Number(flatData.waterStoragePercentage).toFixed(0)}%`
                      : '0%'}
                  </div>
                </div>

                {/* Pressure Metric */}
                <div
                  className={`p-1.5 rounded border ${
                    flat.assignedCategory === 'PRESSURE'
                      ? 'bg-indigo-950/40 border-indigo-500/40'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Gauge className="h-3 w-3 text-indigo-400" /> Press
                    {flat.assignedCategory === 'PRESSURE' && (
                      <span className="text-[9px] text-indigo-300 font-sans font-bold">●</span>
                    )}
                  </div>
                  <div className="font-bold text-slate-200 mt-0.5">
                    {flatData?.pressureBar !== null && flatData?.pressureBar !== undefined
                      ? `${Number(flatData.pressureBar).toFixed(2)}b`
                      : '0.00b'}
                  </div>
                </div>

                {/* Power Metric */}
                <div
                  className={`p-1.5 rounded border ${
                    flat.assignedCategory === 'ELECTRICITY'
                      ? 'bg-amber-950/40 border-amber-500/40'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Zap className="h-3 w-3 text-amber-400" /> Power
                    {flat.assignedCategory === 'ELECTRICITY' && (
                      <span className="text-[9px] text-amber-300 font-sans font-bold">●</span>
                    )}
                  </div>
                  <div className="font-bold text-slate-200 mt-0.5">
                    {flatData?.powerKW !== null && flatData?.powerKW !== undefined
                      ? `${Number(flatData.powerKW).toFixed(2)}kW`
                      : '0.00kW'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
