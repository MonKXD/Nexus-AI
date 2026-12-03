import React, { useState, useMemo } from 'react';
import { Calendar, Clock, AlertCircle, TrendingDown, ChevronRight, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ForecastInvoice {
  id: string;
  month: string;
  dueDate: string;
  cycle: string;
  projectedAmount: number;
  maintenanceFee: number;
  estimatedUtilities: number;
  parkingAndAmenities: number;
  description: string;
  seasonalNote?: string;
  status: 'UPCOMING' | 'IMMINENT' | 'FAR';
}

interface PaymentForecastProps {
  currentResidentFlat: string;
  currentResidentName: string;
  outstandingAmount: number;
  onGenerateQrForUpcoming?: (amount: number, title: string, dueDate: string) => void;
}

export const PaymentForecast: React.FC<PaymentForecastProps> = ({
  currentResidentFlat,
  currentResidentName,
  outstandingAmount,
  onGenerateQrForUpcoming,
}) => {
  const [selectedForecastIndex, setSelectedForecastIndex] = useState<number | null>(null);

  // Generate the next 3 projected billing cycles relative to the current reference period (Sep 2026)
  const forecastItems: ForecastInvoice[] = useMemo(() => {
    // Current simulated date: 2026-09-01
    const baseDate = new Date('2026-09-01T00:00:00');

    return [
      {
        id: 'fc-01',
        month: 'September 2026',
        dueDate: '2026-09-10',
        cycle: 'Q2 Cycle 1',
        projectedAmount: 4850,
        maintenanceFee: 3200,
        estimatedUtilities: 1250,
        parkingAndAmenities: 400,
        description: 'Monthly common maintenance, monsoon drainage IoT pumps & water share',
        seasonalNote: 'Monsoon pump usage + solar grid rebate factored in',
        status: 'IMMINENT',
      },
      {
        id: 'fc-02',
        month: 'October 2026',
        dueDate: '2026-10-10',
        cycle: 'Q3 Cycle 2 (Diwali Prep)',
        projectedAmount: 4950,
        maintenanceFee: 3200,
        estimatedUtilities: 1350,
        parkingAndAmenities: 400,
        description: 'Festival lighting grid maintenance, clubhouse festive sanitization & elevator load checks',
        seasonalNote: 'Festive common area lighting & elevator preventive tuning',
        status: 'UPCOMING',
      },
      {
        id: 'fc-03',
        month: 'November 2026',
        dueDate: '2026-11-10',
        cycle: 'Q3 Cycle 3 (Winter)',
        projectedAmount: 4720,
        maintenanceFee: 3200,
        estimatedUtilities: 1120,
        parkingAndAmenities: 400,
        description: 'Winter HVAC chiller cooling optimization, water softener recharge & garden automation',
        seasonalNote: 'Lower seasonal HVAC chiller consumption estimated (-12%)',
        status: 'FAR',
      },
    ];
  }, []);

  // Helper to compute countdown
  const getCountdown = (targetDateStr: string) => {
    const today = new Date('2026-09-01T12:00:00');
    const target = new Date(targetDateStr + 'T23:59:59');
    const diffMs = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return { text: 'Due Today', isUrgent: true, color: 'text-red-400 bg-red-950/80 border-red-700/60' };
    } else if (diffDays <= 10) {
      return { text: `${diffDays} Days Left`, isUrgent: true, color: 'text-amber-400 bg-amber-950/80 border-amber-700/60' };
    } else {
      return { text: `in ${diffDays} Days`, isUrgent: false, color: 'text-indigo-400 bg-indigo-950/80 border-indigo-700/60' };
    }
  };

  const totalQuarterlyForecast = forecastItems.reduce((acc, curr) => acc + curr.projectedAmount, 0);

  return (
    <div id="payment-forecast-widget" className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-xl relative overflow-hidden">
      {/* Decorative ambient background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10 border-b border-slate-800/80 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Calendar className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              Payment Forecast & Upcoming Invoices
              <span className="text-[10px] font-mono font-bold bg-indigo-950/90 text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-800/50">
                Next 3 Cycles
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Automated predictive budgeting for <strong className="text-slate-200">Flat {currentResidentFlat}</strong> based on IoT utility trends and society maintenance schedules.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-left sm:text-right bg-slate-950/70 px-3.5 py-1.5 rounded-xl border border-slate-800 font-mono">
            <span className="text-[10px] text-slate-500 uppercase block font-semibold">3-Month Projected Total</span>
            <span className="text-sm font-bold text-emerald-400">₹{totalQuarterlyForecast.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* 3 Forecast Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 relative z-10">
        {forecastItems.map((item, idx) => {
          const countdown = getCountdown(item.dueDate);
          const isSelected = selectedForecastIndex === idx;

          return (
            <div
              key={item.id}
              onClick={() => setSelectedForecastIndex(isSelected ? null : idx)}
              className={`rounded-xl p-4 transition-all duration-200 border cursor-pointer relative overflow-hidden flex flex-col justify-between space-y-3 ${
                isSelected
                  ? 'bg-slate-800/90 border-indigo-500 shadow-lg shadow-indigo-950/40'
                  : 'bg-slate-950/60 hover:bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Card top line */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white font-mono">{item.month}</span>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${countdown.color}`}>
                  <Clock className="w-2.5 h-2.5" />
                  {countdown.text}
                </span>
              </div>

              {/* Main Due Date & Amount */}
              <div className="space-y-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">Due: {item.dueDate}</span>
                  <span className="text-xl font-bold font-mono text-white">
                    ₹{item.projectedAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (item.maintenanceFee / item.projectedAmount) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Breakdown Tags */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/60">
                <div>
                  <span className="text-slate-500">Fixed Maint:</span> <span className="text-slate-300 font-bold">₹{item.maintenanceFee}</span>
                </div>
                <div>
                  <span className="text-slate-500">Est. Utility:</span> <span className="text-amber-400 font-bold">₹{item.estimatedUtilities}</span>
                </div>
              </div>

              {/* Seasonal info note */}
              {item.seasonalNote && (
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 text-[10px] text-indigo-300 flex items-start gap-1.5">
                  <Sparkles className="w-3 h-3 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{item.seasonalNote}</span>
                </div>
              )}

              {/* Quick Action Button */}
              {onGenerateQrForUpcoming && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onGenerateQrForUpcoming(item.projectedAmount, `${item.month} Projected Dues`, item.dueDate);
                  }}
                  className="w-full py-1.5 px-2.5 bg-slate-800 hover:bg-indigo-600/80 text-slate-200 hover:text-white rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1 border border-slate-700 hover:border-indigo-500"
                >
                  <span>Pre-Pay / Generate QR</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
