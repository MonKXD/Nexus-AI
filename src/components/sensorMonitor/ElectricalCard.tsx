import React from 'react';
import { Zap, Power, BatteryCharging } from 'lucide-react';
import { MetricTile } from './MetricTile';
import { formatValue } from '../../utils/sensorFormat';

interface ElectricalCardProps {
  power?: number | null;
  powerKW?: number | null;
  energy?: number | null;
  totalEnergyKWh?: number | null;
  isAssignedCategory?: boolean;
}

export const ElectricalCard: React.FC<ElectricalCardProps> = ({
  power,
  powerKW,
  energy,
  totalEnergyKWh,
  isAssignedCategory = true,
}) => {
  const displayKW =
    powerKW !== null && powerKW !== undefined
      ? powerKW
      : power !== null && power !== undefined
      ? power / 1000
      : undefined;

  const displayWatts =
    power !== null && power !== undefined
      ? power
      : powerKW !== null && powerKW !== undefined
      ? powerKW * 1000
      : undefined;

  const displayEnergy =
    totalEnergyKWh !== null && totalEnergyKWh !== undefined
      ? totalEnergyKWh
      : energy !== null && energy !== undefined
      ? energy
      : undefined;

  return (
    <section
      id="electrical-monitoring-card"
      aria-labelledby="electrical-card-title"
      className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 sm:p-6 transition-colors"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-950/50 text-amber-400 border border-amber-500/30">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="electrical-card-title" className="text-sm font-semibold tracking-wide uppercase text-slate-300">
                Electrical Monitoring
              </h2>
              {isAssignedCategory ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                  Real Sensor
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wider">
                  Zeroed (0.0)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Live active power load & cumulative energy consumption</p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-slate-800 text-amber-300 border border-slate-700">
          POWER TELEMETRY
        </span>
      </div>

      {/* 2 Core Electrical Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <MetricTile
          id="electrical-power-tile"
          label="Active Power"
          value={formatValue(displayKW, undefined, { maxDecimals: 3 })}
          unit="kW"
          subValue={
            displayWatts !== null && displayWatts !== undefined
              ? `Equivalent: ${formatValue(displayWatts, 'W', { maxDecimals: 1 })}`
              : undefined
          }
          accentColor="amber"
          highlight
          icon={<Power className="h-4 w-4" />}
        />

        <MetricTile
          id="electrical-energy-tile"
          label="Total Energy Consumed"
          value={formatValue(displayEnergy, undefined, { maxDecimals: 3 })}
          unit="kWh"
          subValue="Cumulative power usage registered by sensor"
          accentColor="amber"
          highlight
          icon={<BatteryCharging className="h-4 w-4" />}
        />
      </div>
    </section>
  );
};
