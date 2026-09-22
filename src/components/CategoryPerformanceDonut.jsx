import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { openModal } from '../store/dashboardSlice';
import { PieChart, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

export const CategoryPerformanceDonut = () => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.dashboard.categoryPerformance) || [];
  const metrics = useSelector((state) => state.dashboard.metrics) || {};

  const totalSalesFormatted = (metrics.todaySales && metrics.todaySales >= 100000)
    ? `₹ ${(metrics.todaySales / 100000).toFixed(2)}L`
    : `₹ ${Number(metrics.todaySales || 0).toLocaleString('en-IN')}`;

  // Calculate SVG donut slices
  const radius = 60;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercentage = 0;

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Category Performance</h2>
        </div>
        <button 
          onClick={() => dispatch(openModal('manageCategories'))}
          className="text-xs text-amber-400 hover:text-amber-300 font-medium transition-colors cursor-pointer flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20"
        >
          <Layers className="w-3 h-3" />
          <span>Manage</span>
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">
          No data found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Donut Chart with Center Text */}
          <div className="md:col-span-5 flex items-center justify-center relative py-2">
            <svg viewBox="0 0 160 160" className="w-36 h-36 -rotate-90">
              {categories.map((cat, idx) => {
                const strokeDasharray = `${(cat.percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercentage / 100) * circumference);
                cumulativePercentage += cat.percentage;

                return (
                  <circle
                    key={idx}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="transparent"
                    stroke={cat.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all hover:opacity-85 cursor-pointer"
                  />
                );
              })}
            </svg>

            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Total Sales</span>
              <span className="text-sm font-bold text-white mt-0.5">{totalSalesFormatted}</span>
            </div>
          </div>

          {/* Legend with % and Revenues */}
          <div className="md:col-span-7 space-y-2">
            {categories.map((cat, idx) => {
              const isPositive = cat.trend >= 0;
              return (
                <div key={idx} className="flex items-center justify-between text-xs hover:bg-slate-800/20 px-2 py-1 rounded-md">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }}></span>
                    <span className="font-medium text-slate-200">{cat.category}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-semibold w-8 text-right">{cat.percentage}%</span>
                    <span className="text-slate-300 font-medium w-14 text-right">{cat.revenue}</span>
                    <span className={`flex items-center gap-0.5 font-semibold text-[11px] w-12 text-right justify-end ${
                      isPositive ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {Math.abs(cat.trend)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
