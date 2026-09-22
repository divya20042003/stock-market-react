import React from 'react';
import { Zap, Sparkles, TrendingUp, AlertCircle, Lightbulb, Check } from 'lucide-react';

export const AiInsightsView = () => {
  const insights = [
    {
      title: 'Smart Watch X1 High Velocity Spike',
      confidence: '96% Confidence',
      badge: 'High Demand Alert',
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      description: 'Historical velocity indicates Smart Watch X1 inventory (500 units) will deplete within 4.2 days if the current +24.5% daily surge continues.',
      recommendation: 'Recommend immediate purchase order of +400 units to avoid stockout by weekend.',
    },
    {
      title: 'Optimal Price Elasticity for Running Shoes',
      confidence: '89% Confidence',
      badge: 'Pricing Opportunity',
      badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      description: 'Market trend analysis shows customer willingness-to-pay for Shoes category grew by +16.7%.',
      recommendation: 'Raising price from ₹ 2,299 to ₹ 2,449 will increase net profit margin by 6.4% without dampening order volume.',
    },
    {
      title: 'Declining Category Re-allocation: Old Headphone',
      confidence: '92% Confidence',
      badge: 'Liquidation Advice',
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      description: 'Old Headphone has trended downward (-12.4% today, -15.2% 30-day). Remaining 12 units risk becoming dead inventory.',
      recommendation: 'Apply a flash discount promo to liquidate final units and reallocate working capital to Wireless Earbuds.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
          AI Market Intelligence &amp; Predictive Insights
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Machine-learning forecasts, demand trajectory projections, and smart pricing recommendations.
        </p>
      </div>

      {/* AI Recommendations Cards */}
      <div className="space-y-4">
        {insights.map((ins, idx) => (
          <div
            key={idx}
            className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-blue-500/40 transition-all group"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-white">{ins.title}</h2>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${ins.badgeColor}`}>
                  {ins.badge}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {ins.confidence}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mt-2 mb-3">
              {ins.description}
            </p>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#0B1120] border border-blue-500/20 text-xs text-blue-200">
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">AI Suggestion: </span>
                {ins.recommendation}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
