import { Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab, openProductDetailsModal } from '../store/dashboardSlice';
import { ProductIcon } from './ProductIcon';

export const RecentProductsTable = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.dashboard.recentProducts);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'trending':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Trending
          </span>
        );
      case 'growing':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Growing
          </span>
        );
      case 'stable':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Stable
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Recent Products</h2>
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
              <th className="pb-3">Product</th>
              <th className="pb-3">Category</th>
              <th className="pb-3 text-center">Stock</th>
              <th className="pb-3 text-center">Today Sold</th>
              <th className="pb-3 text-center">Status</th>
              <th className="pb-3 text-right">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {products.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-xs text-slate-500">
                  No data found
                </td>
              </tr>
            ) : (
              products.map((item, idx) => {
                const isPositive = item.trend >= 0;
                return (
                  <tr 
                    key={item.id || idx} 
                    onClick={() => dispatch(openProductDetailsModal(item))}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <ProductIcon type={item.icon || item.name} />
                        <span className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-400">{item.category}</td>
                    <td className="py-2.5 text-center font-medium text-slate-300">{item.stock}</td>
                    <td className="py-2.5 text-center font-medium text-slate-300">{item.todaySold}</td>
                    <td className="py-2.5 text-center">{getStatusBadge(item.status)}</td>
                    <td className="py-2.5 text-right">
                      <span className={`inline-flex items-center gap-0.5 font-semibold ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        +{item.trend}%
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
