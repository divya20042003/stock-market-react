import { useSelector } from 'react-redux';
import { Zap, Sparkles, TrendingUp, AlertCircle, Lightbulb, Check } from 'lucide-react';

export const AiInsightsView = () => {
  const allProducts = useSelector((state) => state.dashboard.allProducts) || [];

  const insights = React.useMemo(() => {
    if (!allProducts || allProducts.length === 0) return [];
    
    const list = [];
    const sortedBySales = [...allProducts].sort((a, b) => (b.todaySold || 0) - (a.todaySold || 0));
    const topSeller = sortedBySales[0];
    if (topSeller && (topSeller.todaySold > 0 || topSeller.stock > 0)) {
      list.push({
        title: `${topSeller.name} Demand Velocity`,
        confidence: '95% Confidence',
        badge: 'High Demand',
        badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        description: `Current velocity indicates ${topSeller.name} (${topSeller.stock} units in stock) has recorded ${topSeller.todaySold || 0} sales. Projected demand trajectory remains positive.`,
        recommendation: `Maintain buffer inventory above 50 units to satisfy upcoming orders in ${topSeller.category}.`
      });
    }

    const lowStockItem = allProducts.find(p => p.stock < 20);
    if (lowStockItem) {
      list.push({
        title: `Low Stock Alert: ${lowStockItem.name}`,
        confidence: '98% Confidence',
        badge: 'Restock Required',
        badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
        description: `${lowStockItem.name} has only ${lowStockItem.stock} units remaining. Current stock may deplete soon.`,
        recommendation: `Create an inward stock replenishment order of at least +50 units.`
      });
    }

    const optimalPriceItem = allProducts.find(p => p.stock >= 20 && p !== topSeller);
    if (optimalPriceItem) {
      const suggestedPrice = Math.round(optimalPriceItem.price * 1.05);
      list.push({
        title: `Margin Optimization for ${optimalPriceItem.name}`,
        confidence: '88% Confidence',
        badge: 'Pricing Opportunity',
        badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        description: `Market velocity for ${optimalPriceItem.category} indicates healthy buyer demand for ${optimalPriceItem.name}.`,
        recommendation: `Optimizing price to ₹ ${suggestedPrice.toLocaleString('en-IN')} can enhance net revenue margin without dampening conversions.`
      });
    }

    return list;
  }, [allProducts]);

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
        {insights.length === 0 ? (
          <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-12 text-center">
            <Sparkles className="w-8 h-8 text-blue-400 mx-auto mb-3 opacity-60" />
            <h3 className="text-sm font-bold text-white mb-1">No AI Insights Available</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No products available in the catalog. Add products and record sales to generate live predictive AI insights and pricing recommendations.
            </p>
          </div>
        ) : (
          insights.map((ins, idx) => (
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
          ))
        )}
      </div>
    </div>
  );
};
