import React from 'react';
import { useSelector } from 'react-redux';
import { 
  Zap, 
  Flame, 
  Sparkles, 
  TrendingDown, 
  MoreVertical 
} from 'lucide-react';
import { ProductIcon } from './ProductIcon';

export const MarketHighlights = () => {
  const highlights = useSelector((state) => state.dashboard.marketHighlights);

  const trendingItems = highlights?.trending || highlights?.trendingNow || [];
  const newlyListedItems = highlights?.newlyListed || [];
  const decliningItems = highlights?.declining || [];

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
          <h2 className="text-sm font-bold text-white">Market Highlights</h2>
        </div>
        <button className="text-slate-400 hover:text-white transition-colors">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4 text-xs">
        {/* 1. Trending Now */}
        <div>
          <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-2">
            <Flame className="w-3.5 h-3.5 fill-amber-400" />
            <span>Trending Now</span>
          </div>
          <div className="space-y-2">
            {trendingItems.length === 0 ? (
              <div className="text-[11px] text-slate-500 py-1">No data found</div>
            ) : (
              trendingItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between hover:bg-slate-800/20 p-1 rounded-lg">
                  <div className="flex items-center gap-2.5">
                    <ProductIcon type={item.icon || item.name} />
                    <span className="font-medium text-slate-200">{item.name}</span>
                  </div>
                  <span className="font-semibold text-emerald-400">{item.change}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Newly Listed */}
        <div className="border-t border-slate-800/60 pt-3">
          <div className="flex items-center gap-1.5 text-yellow-400 font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Newly Listed</span>
          </div>
          <div className="space-y-2">
            {newlyListedItems.length === 0 ? (
              <div className="text-[11px] text-slate-500 py-1">No data found</div>
            ) : (
              newlyListedItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between hover:bg-slate-800/20 p-1 rounded-lg">
                  <div className="flex items-center gap-2.5">
                    <ProductIcon type={item.icon || item.name} />
                    <span className="font-medium text-slate-200">{item.name}</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                    NEW
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 3. Declining */}
        <div className="border-t border-slate-800/60 pt-3">
          <div className="flex items-center gap-1.5 text-rose-400 font-semibold mb-2">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Declining</span>
          </div>
          <div className="space-y-2">
            {decliningItems.length === 0 ? (
              <div className="text-[11px] text-slate-500 py-1">No data found</div>
            ) : (
              decliningItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between hover:bg-slate-800/20 p-1 rounded-lg">
                  <div className="flex items-center gap-2.5">
                    <ProductIcon type={item.icon || item.name} />
                    <span className="font-medium text-slate-200">{item.name}</span>
                  </div>
                  <span className="font-semibold text-rose-400">{item.change}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
