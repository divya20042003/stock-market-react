import { AlertTriangle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab } from '../store/dashboardSlice';
import { ProductIcon } from './ProductIcon';

export const LowStockAlert = () => {
  const dispatch = useDispatch();
  const alerts = useSelector((state) => state.dashboard.lowStockAlerts);

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">Low Stock Alert</h2>
        </div>
        <button 
          onClick={() => dispatch(setActiveTab('Inventory'))}
          className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
        >
          View All
        </button>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No data found
          </div>
        ) : (
          alerts.map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex items-center justify-between p-2 rounded-lg bg-[#0B1120]/60 border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center gap-3">
                <ProductIcon type={item.icon || item.name} />
                <div>
                  <div className="text-xs font-semibold text-slate-200">{item.name}</div>
                  <div className="text-[11px] text-slate-400">Only {item.remaining} units left</div>
                </div>
              </div>

              {/* Red Badge Pill */}
              <span className="w-6 h-6 rounded-md bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center border border-rose-500/30">
                {item.remaining}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
