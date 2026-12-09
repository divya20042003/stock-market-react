import React from 'react';
import { useSelector } from 'react-redux';
import { 
  Box, 
  Package, 
  IndianRupee, 
  ShoppingBag, 
  ShoppingCart,
  TrendingUp, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export const MetricCards = () => {
  const metrics = useSelector((state) => state.dashboard.metrics);

  const formatCurrency = (amount) => {
    return '₹ ' + Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatGrowth = (val) => {
    const num = Number(val || 0);
    if (num > 0) return { text: `+ ${num.toFixed(1)}%`, isPositive: true, isZero: false };
    if (num < 0) return { text: `${num.toFixed(1)}%`, isPositive: false, isZero: false };
    return { text: `0.0%`, isPositive: false, isZero: true };
  };

  const cards = [
    {
      title: 'Total Products',
      value: (metrics.totalProducts || 0).toLocaleString(),
      growthInfo: formatGrowth(metrics.totalProductsGrowth),
      subtext: `+${metrics.newProductsToday || 0} new today`,
      icon: Box,
      iconBg: 'bg-blue-600/20 text-blue-400 border border-blue-500/30',
    },
    {
      title: 'Total Inventory',
      value: (metrics.totalInventory || 0).toLocaleString(),
      growthInfo: formatGrowth(metrics.totalInventoryGrowth),
      subtext: `+${(metrics.newInventoryUnits || 0).toLocaleString()} units`,
      icon: Package,
      iconBg: 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30',
    },
    {
      title: "Today's Sales",
      value: formatCurrency(metrics.todaySales),
      growthInfo: formatGrowth(metrics.todaySalesGrowth),
      subtext: `Yesterday: ${formatCurrency(metrics.yesterdaySales)}`,
      icon: IndianRupee,
      iconBg: 'bg-purple-600/20 text-purple-400 border border-purple-500/30',
    },
    {
      title: "Today's Orders",
      value: (metrics.todayOrders || 0).toLocaleString(),
      growthInfo: formatGrowth(metrics.todayOrdersGrowth),
      subtext: `Yesterday: ${(metrics.yesterdayOrders || 0).toLocaleString()}`,
      icon: ShoppingBag,
      iconBg: 'bg-amber-600/20 text-amber-400 border border-amber-500/30',
    },
    {
      title: 'Overall Orders',
      value: (metrics.totalOrders ?? 0).toLocaleString(),
      growthInfo: { text: 'All-time', isPositive: true, isZero: false },
      subtext: `Overall lifetime orders`,
      icon: ShoppingCart,
      iconBg: 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30',
    },
    {
      title: "Today's Profit",
      value: formatCurrency(metrics.todayProfit),
      growthInfo: formatGrowth(metrics.todayProfitGrowth),
      subtext: `Yesterday: ${formatCurrency(metrics.yesterdayProfit)}`,
      icon: TrendingUp,
      iconBg: 'bg-pink-600/20 text-pink-400 border border-pink-500/30',
    },
    {
      title: 'Overall Profit',
      value: formatCurrency(metrics.totalProfit !== undefined ? metrics.totalProfit : metrics.todayProfit),
      growthInfo: { text: 'All-time', isPositive: true, isZero: false },
      subtext: `Overall lifetime earnings`,
      icon: Wallet,
      iconBg: 'bg-teal-600/20 text-teal-400 border border-teal-500/30',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Greeting Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          Good Morning, Admin! <span className="text-2xl">👋</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Here's what's happening in your product market today.
        </p>
      </div>

      {/* 7 Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-semibold ${
                  card.growthInfo.isPositive
                    ? 'text-emerald-400'
                    : card.growthInfo.isZero
                    ? 'text-slate-400'
                    : 'text-rose-400'
                }`}>
                  {card.growthInfo.isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : card.growthInfo.isZero ? null : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  <span>{card.growthInfo.text}</span>
                </div>
              </div>

              <div className="mt-3">
                <div className="text-xs text-slate-400 font-medium">{card.title}</div>
                <div className="text-lg font-bold text-white tracking-tight mt-0.5">
                  {card.value}
                </div>
              </div>

              <div className="mt-2 text-[11px] text-slate-500 border-t border-slate-800/60 pt-2 font-medium">
                {card.subtext}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
