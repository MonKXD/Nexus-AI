import React from 'react';
import { Droplets, Activity, Gauge, Waves, Database } from 'lucide-react';
import { MetricTile } from './MetricTile';
import { formatValue } from '../../utils/sensorFormat';

interface WaterCardProps {
  waterQuality?: string | null;
  flowRate?: number | null;
  flowRateLPM?: number | null;
  totalWater?: number | null;
  totalWaterConsumed?: number | null;
  totalWaterConsumedLiters?: number | null;
  waterStoragePercentage?: number | null;
  waterVolumeLiters?: number | null;
  waterStorageLiters?: number | null;
  waterVolumeM3?: number | null;
  tankCapacityLiters?: number | null;
  isAssignedCategory?: boolean;
}

export const WaterCard: React.FC<WaterCardProps> = ({
  waterQuality,
  flowRate,
  flowRateLPM,
  totalWater,
  totalWaterConsumed,
  totalWaterConsumedLiters,
  waterStoragePercentage,
  waterVolumeLiters,
  waterStorageLiters,
  waterVolumeM3,
  tankCapacityLiters,
  isAssignedCategory = true,
}) => {
  const displayFlowRate = flowRateLPM !== null && flowRateLPM !== undefined ? flowRateLPM : flowRate;
  const displayTotalWater =
    totalWaterConsumedLiters !== null && totalWaterConsumedLiters !== undefined
      ? totalWaterConsumedLiters
      : totalWaterConsumed !== null && totalWaterConsumed !== undefined
      ? totalWaterConsumed
      : totalWater;
  const displayVolumeLiters =
    waterStorageLiters !== null && waterStorageLiters !== undefined ? waterStorageLiters : waterVolumeLiters;
  const displayVolumeM3 =
    waterVolumeM3 !== null && waterVolumeM3 !== undefined
      ? waterVolumeM3
      : displayVolumeLiters !== null && displayVolumeLiters !== undefined
      ? displayVolumeLiters / 1000
      : undefined;
  const displayCapacity =
    tankCapacityLiters !== null && tankCapacityLiters !== undefined
      ? tankCapacityLiters
      : displayVolumeLiters !== null &&
        displayVolumeLiters !== undefined &&
        waterStoragePercentage !== null &&
        waterStoragePercentage !== undefined &&
        waterStoragePercentage > 0
      ? displayVolumeLiters / (waterStoragePercentage / 100)
      : undefined;

  return (
    <section
      id="water-monitoring-card"
      aria-labelledby="water-card-title"
      className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 sm:p-6 transition-colors flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-950/50 text-cyan-400 border border-cyan-500/30">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="water-card-title" className="text-sm font-semibold tracking-wide uppercase text-slate-300">
                Water Monitoring
              </h2>
              {isAssignedCategory ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                  Real Sensor
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wider">
                  Zeroed (0.0)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Live storage volume, flow rate & total consumption</p>
          </div>
        </div>

        {/* Water Quality Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Quality:</span>
          <span
            id="water-quality-badge"
            className="px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-cyan-950/60 text-cyan-300 border border-cyan-500/40"
          >
            {formatValue(waterQuality)}
          </span>
        </div>
      </div>

      {/* Primary Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
        {/* Storage Percentage Tile */}
        <div
          id="water-storage-tile"
          className="p-4 rounded-xl bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-medium uppercase tracking-wider">Water Storage Level</span>
            <Waves className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-3xl font-bold font-mono text-white">
              {formatValue(waterStoragePercentage, undefined, { maxDecimals: 1 })}
            </span>
            {waterStoragePercentage !== null && waterStoragePercentage !== undefined && (
              <span className="text-lg font-semibold text-cyan-400">%</span>
            )}
          </div>
          {/* Visual level bar */}
          <div className="w-full bg-slate-800 rounded-full h-2.5 mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${
                  waterStoragePercentage !== null && waterStoragePercentage !== undefined
                    ? Math.min(100, Math.max(0, Number(waterStoragePercentage)))
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-800">
            <span>
              Estimated Capacity:{' '}
              <strong className="text-slate-300 font-mono">
                {displayCapacity !== null && displayCapacity !== undefined
                  ? formatValue(displayCapacity, 'L', { maxDecimals: 0 })
                  : '--'}
              </strong>
            </span>
          </div>
        </div>

        {/* Water Volume Tile */}
        <div
          id="water-volume-tile"
          className="p-4 rounded-xl bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-medium uppercase tracking-wider">Water Volume in Tank</span>
            <Database className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-3xl font-bold font-mono text-white">
              {formatValue(displayVolumeLiters, undefined, { maxDecimals: 1 })}
            </span>
            <span className="text-lg font-semibold text-cyan-400">Liters</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-800">
            <span>Metric Cubed:</span>
            <span className="text-cyan-300 font-mono font-medium">
              {displayVolumeM3 !== null && displayVolumeM3 !== undefined
                ? `${formatValue(displayVolumeM3, undefined, { maxDecimals: 3 })} m³`
                : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* Secondary Flow & Consumption Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Flow Rate */}
        <MetricTile
          id="water-flow-rate-tile"
          label="Current Flow Rate"
          value={formatValue(displayFlowRate, undefined, { maxDecimals: 2 })}
          unit="L/min"
          accentColor="cyan"
          highlight
          icon={<Activity className="h-4 w-4" />}
          subValue={
            displayFlowRate === 0
              ? 'Idle (No active water flow detected)'
              : 'Active water dispensing'
          }
        />

        {/* Total Water Consumed */}
        <MetricTile
          id="total-water-tile"
          label="Total Water Consumed"
          value={formatValue(displayTotalWater, undefined, { maxDecimals: 2 })}
          unit="L"
          accentColor="cyan"
          highlight
          icon={<Gauge className="h-4 w-4" />}
          subValue="Cumulative volume measured by flow meter"
        />
      </div>
    </section>
  );
};
