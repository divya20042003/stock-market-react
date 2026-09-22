import React from 'react';
import { useSelector } from 'react-redux';
import { 
  Box, 
  Package, 
  IndianRupee, 
  ShoppingBag, 
  TrendingUp, 
  ArrowUpRight 
} from 'lucide-react';

export const MetricCards = () => {
  const metrics = useSelector((state) => state.dashboard.metrics);

  const formatCurrency = (amount) => {
    return '₹ ' + Number(amount).toLocaleString('en-IN');
  };

  const cards = [
    {
      title: 'Total Products',
      value: metrics.totalProducts.toLocaleString(),
      growth: `+ ${metrics.totalProductsGrowth}%`,
      subtext: `+${metrics.newProductsToday} new today`,
      icon: Box,
      iconBg: 'bg-blue-600/20 text-blue-400 border border-blue-500/30',
    },
    {
      title: 'Total Inventory',
      value: metrics.totalInventory.toLocaleString(),
      growth: `+ ${metrics.totalInventoryGrowth}%`,
      subtext: `+${metrics.newInventoryUnits.toLocaleString()} units`,
      icon: Package,
      iconBg: 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30',
    },
    {
      title: "Today's Sales",
      value: formatCurrency(metrics.todaySales),
      growth: `+ ${metrics.todaySalesGrowth}%`,
      subtext: `Yesterday: ${formatCurrency(metrics.yesterdaySales)}`,
      icon: IndianRupee,
      iconBg: 'bg-purple-600/20 text-purple-400 border border-purple-500/30',
    },
    {
      title: "Today's Orders",
      value: metrics.todayOrders.toLocaleString(),
      growth: `+ ${metrics.todayOrdersGrowth}%`,
      subtext: `Yesterday: ${metrics.yesterdayOrders.toLocaleString()}`,
      icon: ShoppingBag,
      iconBg: 'bg-amber-600/20 text-amber-400 border border-amber-500/30',
    },
    {
      title: "Today's Profit",
      value: formatCurrency(metrics.todayProfit),
      growth: `+ ${metrics.todayProfitGrowth}%`,
      subtext: `Yesterday: ${formatCurrency(metrics.yesterdayProfit)}`,
      icon: TrendingUp,
      iconBg: 'bg-pink-600/20 text-pink-400 border border-pink-500/30',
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

      {/* 5 Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                <div className="flex items-center gap-0.5 text-xs font-semibold text-emerald-400">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{card.growth}</span>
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
