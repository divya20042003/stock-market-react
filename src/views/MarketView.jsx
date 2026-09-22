import React from 'react';
import { useSelector } from 'react-redux';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Flame, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles 
} from 'lucide-react';
import { ProductIcon } from '../components/ProductIcon';

export const MarketView = () => {
  const movements = useSelector((state) => state.dashboard.marketMovement) || [];
  const highlights = useSelector((state) => state.dashboard.marketHighlights);
  const metrics = useSelector((state) => state.dashboard.metrics) || {};
  const allProducts = useSelector((state) => state.dashboard.allProducts) || [];

  // Determine top momentum asset from real products
  const topAsset = allProducts.length > 0
    ? [...allProducts].sort((a, b) => (b.todaySold || 0) - (a.todaySold || 0) || (b.revenue || 0) - (a.revenue || 0))[0]
    : null;

  const isSalesPositive = (metrics.todaySalesGrowth || 0) >= 0;
  const sentimentScore = allProducts.length === 0 ? 50.0 : Math.min(96.0, Math.max(40.0, 60.0 + (metrics.todaySalesGrowth || 0) / 5)).toFixed(1);
  const sentimentLabel = isSalesPositive ? 'Strong Bullish' : 'Moderate';

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-400" />
          Product Market Exchange &amp; Sentiment
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Real-time trade volatility, momentum indicators, and historical price changes.
        </p>
      </div>

      {/* Market Ticker Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Market Sentiment */}
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">Market Sentiment Index</div>
          <div className="text-2xl font-bold text-emerald-400 flex items-center gap-2">
            {sentimentScore} <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 font-medium">{sentimentLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            {isSalesPositive ? `+${metrics.todaySalesGrowth}%` : `${metrics.todaySalesGrowth}%`} demand momentum today
          </div>
        </div>

        {/* 24h Trading Volume */}
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">24h Market Volume</div>
          <div className="text-2xl font-bold text-white">
            ₹ {Number(metrics.todaySales || 0).toLocaleString('en-IN')}
          </div>
          <div className={`text-[11px] mt-2 flex items-center gap-1 font-medium ${isSalesPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isSalesPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {isSalesPositive ? `+${metrics.todaySalesGrowth}%` : `${metrics.todaySalesGrowth}%`} vs yesterday's ₹ {Number(metrics.yesterdaySales || 0).toLocaleString('en-IN')}
          </div>
        </div>

        {/* Top Momentum Asset */}
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">Top Momentum Asset</div>
          <div className="text-2xl font-bold text-blue-400 flex items-center gap-2 truncate">
            {topAsset ? topAsset.name : 'No asset yet'}
          </div>
          <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1 font-medium">
            <Flame className="w-3 h-3 text-amber-400 shrink-0" />
            {topAsset ? `+${topAsset.trendRate || topAsset.trend || 10}% Growth (${topAsset.todaySold || 0} sold)` : 'Awaiting market trades'}
          </div>
        </div>
      </div>

      {/* Detailed Market Movement Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Comprehensive Movement Board */}
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Detailed Asset Velocity
            </h2>
            <span className="text-[11px] text-slate-400">All Asset Classes</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800/80 font-medium">
                  <th className="pb-3">Asset Name</th>
                  <th className="pb-3 text-right">Today</th>
                  <th className="pb-3 text-right">7D Return</th>
                  <th className="pb-3 text-right">30D Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-xs text-slate-500">
                      No data found
                    </td>
                  </tr>
                ) : (
                  movements.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <ProductIcon type={item.icon || item.name} />
                          <span className="font-semibold text-slate-200">{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3 text-right font-semibold text-emerald-400">
                        +{item.today}%
                      </td>
                      <td className="py-3 text-right font-semibold text-emerald-400">
                        +{item.sevenDays}%
                      </td>
                      <td className="py-3 text-right font-semibold text-emerald-400">
                        +{item.thirtyDays}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Gainers & Top Losers Split */}
        <div className="space-y-5">
          {/* Gainers */}
          <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3 text-emerald-400 font-bold text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>Top Gainers Today</span>
            </div>
            <div className="space-y-2.5">
              {((highlights?.trending || highlights?.trendingNow || []).length === 0) ? (
                <div className="text-xs text-slate-500 py-3 text-center">No data found</div>
              ) : (
                (highlights?.trending || highlights?.trendingNow || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[#0B1120] border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <ProductIcon type={item.icon || item.name} />
                      <span className="text-xs font-semibold text-white">{item.name}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">{item.change}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Declining / Short Potential */}
          <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3 text-rose-400 font-bold text-sm">
              <TrendingDown className="w-4 h-4" />
              <span>Declining Assets (Correction Zone)</span>
            </div>
            <div className="space-y-2.5">
              {((highlights?.declining || []).length === 0) ? (
                <div className="text-xs text-slate-500 py-3 text-center">No data found</div>
              ) : (
                (highlights?.declining || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[#0B1120] border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <ProductIcon type={item.icon || item.name} />
                      <span className="text-xs font-semibold text-white">{item.name}</span>
                    </div>
                    <span className="text-xs font-bold text-rose-400">{item.change}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
