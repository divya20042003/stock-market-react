import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setTimePeriod } from '../store/dashboardSlice';
import { BarChart2 } from 'lucide-react';

export const SalesPerformanceChart = () => {
  const dispatch = useDispatch();
  const { salesChart, timePeriod } = useSelector((state) => state.dashboard);

  const periods = ['Today', '7 Days', '30 Days', '6 Months', '1 Year'];

  // SVG coordinate calculations for smooth curves
  const width = 580;
  const height = 210;
  const paddingX = 40;
  const paddingY = 20;

  const maxVal = Math.max(...salesChart.map((d) => d.sales || 0), 10);
  const minVal = 0;

  const formatYLabel = (val) => {
    if (val >= 100000) return `₹ ${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹ ${(val / 1000).toFixed(1)}k`;
    if (val <= 0) return '₹ 0';
    return `₹ ${Math.round(val)}`;
  };

  const yLabels = [
    formatYLabel(maxVal),
    formatYLabel(maxVal * 0.75),
    formatYLabel(maxVal * 0.50),
    formatYLabel(maxVal * 0.25),
    '₹ 0',
  ];

  const pointsSales = salesChart.map((d, i) => {
    const x = paddingX + (i / Math.max(1, salesChart.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - (((d.sales || 0) - minVal) / Math.max(1, maxVal - minVal)) * (height - paddingY * 2);
    return { x, y, ...d };
  });

  const pointsOrders = salesChart.map((d, i) => {
    const x = paddingX + (i / Math.max(1, salesChart.length - 1)) * (width - paddingX * 2);
    const maxOrders = Math.max(...salesChart.map((o) => o.orders || 0), 5);
    const y = height - paddingY - (((d.orders || 0) - minVal) / Math.max(1, maxOrders - minVal)) * (height - paddingY * 2);
    return { x, y, ...d };
  });

  const createSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y} L ${width - paddingX} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? 0 : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const salesPath = createSmoothPath(pointsSales);
  const ordersPath = createSmoothPath(pointsOrders);

  const salesAreaPath = pointsSales.length > 0 
    ? `${salesPath} L ${pointsSales[pointsSales.length - 1].x} ${height - paddingY} L ${pointsSales[0].x} ${height - paddingY} Z`
    : '';

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700/80 transition-all">
      {/* Header with Title, Period Tabs, and Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Sales Performance</h2>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex items-center bg-[#0B1120] p-0.5 rounded-lg border border-slate-800">
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => dispatch(setTimePeriod(p))}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                timePeriod === p
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50"></span>
            <span>Sales</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50"></span>
            <span>Orders</span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Line Graph */}
      <div className="relative w-full overflow-x-auto">
        <div className="flex">
          {/* Y-Axis Labels */}
          <div className="w-14 h-[210px] flex flex-col justify-between text-[11px] text-slate-400 font-medium py-3 text-right pr-2 select-none">
            {yLabels.map((lbl, idx) => (
              <span key={idx}>{lbl}</span>
            ))}
          </div>

          {/* Chart SVG */}
          <div className="flex-1 relative">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-[210px] overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((frac, idx) => {
                const y = paddingY + frac * (height - paddingY * 2);
                return (
                  <line
                    key={idx}
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Sales Area Fill */}
              <path d={salesAreaPath} fill="url(#salesGradient)" />

              {/* Sales Curve (Blue) */}
              <path
                d={salesPath}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Orders Curve (Cyan/Teal) */}
              <path
                d={ordersPath}
                fill="none"
                stroke="#14B8A6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Sales Dots */}
              {pointsSales.map((pt, i) => (
                <circle
                  key={`s-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  className="fill-[#0B1120] stroke-blue-500 stroke-2 hover:r-5 cursor-pointer transition-all"
                />
              ))}

              {/* Orders Dots */}
              {pointsOrders.map((pt, i) => (
                <circle
                  key={`o-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.5"
                  className="fill-[#0B1120] stroke-teal-400 stroke-2 hover:r-4 cursor-pointer transition-all"
                />
              ))}
            </svg>

            {/* X-Axis Labels */}
            <div className="flex justify-between px-10 text-[11px] text-slate-400 font-medium select-none -mt-1">
              {salesChart.map((d, i) => (
                <span key={i}>{d.label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
