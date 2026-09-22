import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab } from '../store/dashboardSlice';
import { ProductIcon } from './ProductIcon';

export const ProductMarketMovement = () => {
  const dispatch = useDispatch();
  const movements = useSelector((state) => state.dashboard.marketMovement);

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Product Market Movement</h2>
        </div>
        <button 
          onClick={() => dispatch(setActiveTab('Market View'))}
          className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
        >
          View All
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 border-b border-slate-800/80 font-medium">
              <th className="pb-3">Product</th>
              <th className="pb-3 text-right">Today</th>
              <th className="pb-3 text-right">7 Days</th>
              <th className="pb-3 text-right">30 Days</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {movements.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-8 text-center text-xs text-slate-500">
                  No data found
                </td>
              </tr>
            ) : (
              movements.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-2.5">
                    <div className="flex items-center gap-2.5">
                      <ProductIcon type={item.icon || item.name} />
                      <span className="font-semibold text-slate-200">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-right font-semibold text-emerald-400">
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />
                      +{item.today}%
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-semibold text-emerald-400">
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />
                      +{item.sevenDays}%
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-semibold text-emerald-400">
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />
                      +{item.thirtyDays}%
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
