import { Package } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab } from '../store/dashboardSlice';
import { ProductIcon } from './ProductIcon';

export const NewlyListedProducts = () => {
  const dispatch = useDispatch();
  const newlyListed = useSelector((state) => state.dashboard.newlyListedProducts);

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Newly Listed Products</h2>
        </div>
        <button 
          onClick={() => dispatch(setActiveTab('Products'))}
          className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
        >
          View All
        </button>
      </div>

      {/* 3 Cards */}
      {newlyListed.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          No data found
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {newlyListed.slice(0, 3).map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-[#0B1120] border border-slate-800/90 rounded-xl p-3 flex flex-col justify-between relative hover:border-slate-700 transition-all group"
            >
              {/* NEW Badge */}
              <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded bg-blue-600/20 text-blue-400 text-[10px] font-bold border border-blue-500/30">
                NEW
              </span>

              {/* Product Icon / Image */}
              <div className="flex items-center justify-center my-2">
                <div className="w-14 h-14 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <ProductIcon type={item.icon || item.name} />
                </div>
              </div>

              {/* Product Info */}
              <div className="text-center mt-1">
                <div className="font-semibold text-white text-xs truncate">{item.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{item.category}</div>
              </div>

              {/* Price & Stock info */}
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px]">
                <span className="font-bold text-emerald-400">
                  ₹ {Number(item.price).toLocaleString('en-IN')}
                </span>
                <div className="text-right text-[10px] text-slate-400">
                  <div>Stock: <span className="text-slate-300 font-semibold">{item.stock}</span></div>
                  <div>Sales: <span className="text-slate-300 font-semibold">{item.sales || 0}</span></div>
                </div>
              </div>

              {/* Just Listed Tag */}
              <div className="mt-2.5 flex items-center justify-center">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/20">
                  Just Listed
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
