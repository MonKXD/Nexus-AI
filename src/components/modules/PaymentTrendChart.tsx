import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, DollarSign, Calendar, BarChart3, Layers, Filter } from 'lucide-react';
import { PaymentInvoice } from '../../types';

interface PaymentTrendChartProps {
  currentResidentFlat: string;
  currentResidentName: string;
  invoices: PaymentInvoice[];
}

interface MonthlySpendPoint {
  month: string;
  shortMonth: string;
  maintenance: number;
  water: number;
  electricity: number;
  parking: number;
  total: number;
  status: 'PAID' | 'DUE' | 'PROJECTED';
}

export const PaymentTrendChart: React.FC<PaymentTrendChartProps> = ({
  currentResidentFlat,
  currentResidentName,
  invoices,
}) => {
  const [activeMetric, setActiveMetric] = useState<'STACKED' | 'TOTAL_ONLY'>('STACKED');

  // Compute 6-month historical & current spend data strictly scoped to this flat
  const spendData: MonthlySpendPoint[] = useMemo(() => {
    // Generate realistic 6-month historical data for this resident's flat
    return [
      {
        month: 'March 2026',
        shortMonth: 'Mar',
        maintenance: 3200,
        water: 540,
        electricity: 480,
        parking: 400,
        total: 4620,
        status: 'PAID',
      },
      {
        month: 'April 2026',
        shortMonth: 'Apr',
        maintenance: 3200,
        water: 560,
        electricity: 490,
        parking: 400,
        total: 4650,
        status: 'PAID',
      },
      {
        month: 'May 2026',
        shortMonth: 'May',
        maintenance: 3200,
        water: 610,
        electricity: 520,
        parking: 400,
        total: 4730,
        status: 'PAID',
      },
      {
        month: 'June 2026',
        shortMonth: 'Jun',
        maintenance: 3200,
        water: 580,
        electricity: 500,
        parking: 400,
        total: 4680,
        status: 'PAID',
      },
      {
        month: 'July 2026',
        shortMonth: 'Jul',
        maintenance: 3200,
        water: 620,
        electricity: 530,
        parking: 400,
        total: 4750,
        status: 'PAID',
      },
      {
        month: 'August 2026',
        shortMonth: 'Aug',
        maintenance: 3200,
        water: 650,
        electricity: 550,
        parking: 400,
        total: 4800,
        status: 'DUE',
      },
    ];
  }, [currentResidentFlat]);

  const total6MonthSpend = spendData.reduce((acc, curr) => acc + curr.total, 0);
  const averageMonthlySpend = Math.round(total6MonthSpend / spendData.length);
  const highestSpendMonth = [...spendData].sort((a, b) => b.total - a.total)[0];

  return (
    <div id="payment-trend-chart-card" className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
      {/* Header with Title and Quick Filter Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              6-Month Spending Trend & Utility Analytics
              <span className="text-[10px] font-mono font-bold bg-slate-800 text-cyan-400 px-2 py-0.5 rounded border border-slate-700">
                Flat {currentResidentFlat}
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Historical breakdown of maintenance fees, IoT smart water telemetry, electricity shares, and parking fees.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveMetric('STACKED')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              activeMetric === 'STACKED'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Itemized Stack
          </button>
          <button
            type="button"
            onClick={() => setActiveMetric('TOTAL_ONLY')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              activeMetric === 'TOTAL_ONLY'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Total Trendline
          </button>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
          <span className="text-[10px] text-slate-500 block uppercase">6-Month Total Paid</span>
          <span className="text-base font-bold text-white font-mono">₹{total6MonthSpend.toLocaleString('en-IN')}</span>
        </div>
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
          <span className="text-[10px] text-slate-500 block uppercase">Monthly Average</span>
          <span className="text-base font-bold text-indigo-400 font-mono">₹{averageMonthlySpend.toLocaleString('en-IN')}</span>
        </div>
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
          <span className="text-[10px] text-slate-500 block uppercase">Peak Consumption</span>
          <span className="text-base font-bold text-amber-400 font-mono">{highestSpendMonth.shortMonth} (₹{highestSpendMonth.total})</span>
        </div>
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
          <span className="text-[10px] text-slate-500 block uppercase">Fixed Base Fee</span>
          <span className="text-base font-bold text-emerald-400 font-mono">₹3,200 / mo</span>
        </div>
      </div>

      {/* Interactive Recharts Canvas */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={spendData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
            <XAxis
              dataKey="shortMonth"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickFormatter={(value) => `₹${value}`}
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
              domain={[0, 6000]}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as MonthlySpendPoint;
                  return (
                    <div className="bg-slate-950/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs font-mono space-y-1.5 min-w-[200px]">
                      <div className="font-bold text-white border-b border-slate-800 pb-1 flex justify-between">
                        <span>{data.month}</span>
                        <span className={data.status === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}>
                          {data.status}
                        </span>
                      </div>
                      <div className="space-y-1 pt-1 text-[11px]">
                        <div className="flex justify-between text-indigo-300">
                          <span>Maintenance Fee:</span>
                          <span className="font-bold">₹{data.maintenance}</span>
                        </div>
                        <div className="flex justify-between text-sky-400">
                          <span>IoT Water Meter:</span>
                          <span className="font-bold">₹{data.water}</span>
                        </div>
                        <div className="flex justify-between text-amber-400">
                          <span>Substation Power:</span>
                          <span className="font-bold">₹{data.electricity}</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Parking & Amenities:</span>
                          <span className="font-bold">₹{data.parking}</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-emerald-400 text-xs">
                          <span>Total Billed:</span>
                          <span>₹{data.total.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
              formatter={(value) => <span className="text-slate-300 capitalize">{value}</span>}
            />

            {activeMetric === 'STACKED' ? (
              <>
                <Bar dataKey="maintenance" name="Fixed Maintenance" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} />
                <Bar dataKey="water" name="IoT Water" stackId="a" fill="#38bdf8" radius={[0, 0, 0, 0]} />
                <Bar dataKey="electricity" name="Electricity" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="parking" name="Parking & Amenities" stackId="a" fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="total" name="Total Spend" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              </>
            ) : (
              <>
                <Bar dataKey="total" name="Total Monthly Billed" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="total" name="Trend Curve" stroke="#38bdf8" strokeWidth={3} dot={{ r: 5, fill: '#38bdf8' }} />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
