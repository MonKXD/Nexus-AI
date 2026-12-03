import React from 'react';
import { Building2, Radio, Flame, Droplets, Gauge, Zap } from 'lucide-react';
import { ESP32SensorData, FlatSensorInfo } from '../../types/sensorReadings';
import { FireCard } from './FireCard';
import { WaterCard } from './WaterCard';
import { PressureCard } from './PressureCard';
import { ElectricalCard } from './ElectricalCard';
import { RawPayloadViewer } from './RawPayloadViewer';

interface FlatPanelProps {
  flat: FlatSensorInfo;
  data: ESP32SensorData | null;
  databasePath?: string;
  isMuted?: boolean;
  isTestingSiren?: boolean;
  onToggleMute?: () => void;
  onTestLoudAlarm?: () => void;
}

export const FlatPanel: React.FC<FlatPanelProps> = ({
  flat,
  data,
  databasePath,
  isMuted,
  isTestingSiren,
  onToggleMute,
  onTestLoudAlarm,
}) => {
  const isFireAssigned = flat.assignedCategory === 'FIRE';
  const isWaterAssigned = flat.assignedCategory === 'WATER';
  const isPressureAssigned = flat.assignedCategory === 'PRESSURE';
  const isElectricityAssigned = flat.assignedCategory === 'ELECTRICITY';

  const categoryColorMap = {
    FIRE: 'from-rose-950/40 via-slate-900/80 to-slate-900/50 border-rose-500/40 text-rose-300',
    WATER: 'from-cyan-950/40 via-slate-900/80 to-slate-900/50 border-cyan-500/40 text-cyan-300',
    PRESSURE: 'from-indigo-950/40 via-slate-900/80 to-slate-900/50 border-indigo-500/40 text-indigo-300',
    ELECTRICITY: 'from-amber-950/40 via-slate-900/80 to-slate-900/50 border-amber-500/40 text-amber-300',
  };

  return (
    <section
      id={`flat-panel-${flat.id}`}
      aria-labelledby={`flat-heading-${flat.id}`}
      className="rounded-2xl border border-slate-800 bg-slate-900/30 overflow-hidden shadow-xl"
    >
      {/* Flat Header Banner */}
      <div
        className={`px-5 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r ${categoryColorMap[flat.assignedCategory]}`}
      >
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center font-bold text-base shrink-0 shadow-inner">
            <Building2 className="h-5 w-5 text-slate-300" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id={`flat-heading-${flat.id}`}
                className="text-lg font-bold text-white tracking-tight"
              >
                {flat.name}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                {flat.floor} • {flat.unit}
              </span>
              <span
                id={`flat-assigned-badge-${flat.id}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase border shadow-sm ${
                  isFireAssigned
                    ? 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                    : isWaterAssigned
                    ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50'
                    : isPressureAssigned
                    ? 'bg-indigo-950/80 text-indigo-300 border-indigo-500/50'
                    : 'bg-amber-950/80 text-amber-300 border-amber-500/50'
                }`}
              >
                <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
                ASSIGNED: {flat.assignedCategoryLabel} (REAL FIREBASE READINGS)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {flat.description} • Remaining 3 categories set to zero.
            </p>
          </div>
        </div>

        {/* Quick Flat Summary Stats Pill */}
        <div className="flex items-center gap-2 text-xs font-mono self-start sm:self-center flex-wrap">
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-slate-300 ${
              isFireAssigned ? 'bg-rose-950/50 border-rose-500/40' : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-rose-400" />
            <span className="text-slate-500 text-[10px]">Fire:</span>
            <span className={data?.fireDetected ? 'text-rose-400 font-bold animate-pulse' : 'text-emerald-400'}>
              {data?.fireDetected ? 'ALERT' : 'SAFE'}
            </span>
          </div>

          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-slate-300 ${
              isWaterAssigned ? 'bg-cyan-950/50 border-cyan-500/40' : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <Droplets className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-slate-500 text-[10px]">Water:</span>
            <span className="text-cyan-300 font-semibold">
              {data?.waterStoragePercentage !== null && data?.waterStoragePercentage !== undefined
                ? `${Number(data.waterStoragePercentage).toFixed(1)}%`
                : '0.0%'}
            </span>
          </div>

          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-slate-300 ${
              isPressureAssigned ? 'bg-indigo-950/50 border-indigo-500/40' : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <Gauge className="h-3.5 w-3.5 text-indigo-400" />
            <span className="text-slate-500 text-[10px]">Press:</span>
            <span className="text-indigo-300 font-semibold">
              {data?.pressureBar !== null && data?.pressureBar !== undefined
                ? `${Number(data.pressureBar).toFixed(2)} bar`
                : '0.00 bar'}
            </span>
          </div>

          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-slate-300 ${
              isElectricityAssigned ? 'bg-amber-950/50 border-amber-500/40' : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-slate-500 text-[10px]">Power:</span>
            <span className="text-amber-300 font-semibold">
              {data?.powerKW !== null && data?.powerKW !== undefined
                ? `${Number(data.powerKW).toFixed(2)} kW`
                : '0.00 kW'}
            </span>
          </div>
        </div>
      </div>

      {/* Flat Content Body: All Dedicated Panels (Fire, Water, Pressure, Electrical) */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* 1. Fire Safety Card */}
        <FireCard
          fireDetected={data?.fireDetected}
          isMuted={isMuted}
          isTestingSiren={isTestingSiren}
          onToggleMute={onToggleMute}
          onTestLoudAlarm={onTestLoudAlarm}
          isAssignedCategory={isFireAssigned}
        />

        {/* 2. Water & Pressure Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WaterCard
            waterQuality={data?.waterQuality}
            flowRate={data?.flowRate}
            flowRateLPM={data?.flowRateLPM}
            totalWater={data?.totalWater}
            totalWaterConsumed={data?.totalWaterConsumed}
            totalWaterConsumedLiters={data?.totalWaterConsumedLiters}
            tankCapacityLiters={data?.tankCapacityLiters}
            waterStoragePercentage={data?.waterStoragePercentage}
            waterVolumeLiters={data?.waterVolumeLiters}
            waterStorageLiters={data?.waterStorageLiters}
            waterVolumeM3={data?.waterVolumeM3}
            isAssignedCategory={isWaterAssigned}
          />
          <PressureCard
            pressureBar={data?.pressureBar}
            isAssignedCategory={isPressureAssigned}
          />
        </div>

        {/* 3. Electrical Monitoring Card */}
        <ElectricalCard
          power={data?.power}
          powerKW={data?.powerKW}
          energy={data?.energy}
          totalEnergyKWh={data?.totalEnergyKWh}
          isAssignedCategory={isElectricityAssigned}
        />

        {/* 4. Optional Live Raw Payload Viewer only for inspection */}
        {databasePath && isFireAssigned && (
          <RawPayloadViewer data={data} databasePath={databasePath} />
        )}
      </div>
    </section>
  );
};
