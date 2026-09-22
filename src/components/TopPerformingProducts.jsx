import { Trophy, ArrowUpRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab } from '../store/dashboardSlice';
import { ProductIcon } from './ProductIcon';

export const TopPerformingProducts = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.dashboard.topPerformingProducts);

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700/80 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">Top Performing Products</h2>
        </div>
        <button 
          onClick={() => dispatch(setActiveTab('Products'))}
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
              <th className="pb-3 w-8">#</th>
              <th className="pb-3">Product</th>
              <th className="pb-3 text-right">Sold</th>
              <th className="pb-3 text-right">Revenue</th>
              <th className="pb-3 text-right">Growth</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {products.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-xs text-slate-500">
                  No data found
                </td>
              </tr>
            ) : (
              products.map((item, idx) => (
                <tr key={item.id || idx} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-2.5 text-slate-400 font-semibold">{idx + 1}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-3">
                      <ProductIcon type={item.icon || item.name} />
                      <span className="font-semibold text-slate-200">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-right font-medium text-slate-300">{item.sold}</td>
                  <td className="py-2.5 text-right font-medium text-slate-200">
                    {typeof item.revenue === 'number'
                      ? (item.revenue >= 100000 ? `₹ ${(item.revenue / 100000).toFixed(2)}L` : `₹ ${Number(item.revenue).toLocaleString('en-IN')}`)
                      : item.revenue}
                  </td>
                  <td className="py-2.5 text-right">
                    <span className="inline-flex items-center gap-0.5 text-emerald-400 font-semibold">
                      <ArrowUpRight className="w-3 h-3" />
                      +{item.growth}%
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
