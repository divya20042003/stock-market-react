import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { openModal } from '../store/dashboardSlice';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  CheckCircle2, 
  Warehouse, 
  Boxes 
} from 'lucide-react';
import { ProductIcon } from '../components/ProductIcon';

export const InventoryView = () => {
  const dispatch = useDispatch();
  const metrics = useSelector((state) => state.dashboard.metrics);
  const lowStock = useSelector((state) => state.dashboard.lowStockAlerts) || [];
  const allProducts = useSelector((state) => state.dashboard.allProducts);
  const recentProducts = useSelector((state) => state.dashboard.recentProducts);
  const products = (Array.isArray(allProducts) && allProducts.length > 0)
    ? allProducts
    : (Array.isArray(recentProducts) ? recentProducts : []);
  const totalStockValue = products.reduce((acc, p) => acc + ((p.stock || 0) * (p.price || 0)), 0);
  const categoriesCount = new Set(products.map(p => p.category).filter(Boolean)).size;

  const formatStockValuation = (val) => {
    if (val >= 10000000) return `₹ ${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹ ${(val / 100000).toFixed(2)} Lakh`;
    return '₹ ' + Number(val).toLocaleString('en-IN');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-emerald-400" />
            Inventory &amp; Stock Operations
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Maintain optimal warehouse levels, manage buffer stocks, and resolve shortages.
          </p>
        </div>

        <button
          onClick={() => dispatch(openModal('addStock'))}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Restock Inventory</span>
        </button>
      </div>

      {/* Inventory Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium">Total Available Units</div>
          <div className="text-2xl font-bold text-white mt-1">
            {metrics.totalInventory.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">+{metrics.newInventoryUnits} units replenished today</div>
        </div>

        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium">Stock Value in Market</div>
          <div className="text-2xl font-bold text-blue-400 mt-1">
            {formatStockValuation(totalStockValue)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Across {categoriesCount} product {categoriesCount === 1 ? 'category' : 'categories'}</div>
        </div>

        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium">Critical Shortages</div>
          <div className="text-2xl font-bold text-rose-400 mt-1">
            {lowStock.length} Items
          </div>
          <div className="text-[11px] text-rose-400/80 mt-1">Units below reorder threshold (20)</div>
        </div>
      </div>

      {/* Low Stock Urgent Table */}
      <div className="bg-[#10192E] border border-rose-500/20 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4 text-rose-400 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Immediate Replenishment Queue</span>
        </div>

        {lowStock.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No low stock alerts found
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {lowStock.map((item, idx) => (
              <div key={idx} className="bg-[#0B1120] border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-3">
                  <ProductIcon type={item.icon || item.name} />
                  <div>
                    <div className="text-xs font-semibold text-white truncate">{item.name}</div>
                    <div className="text-[11px] text-rose-400 font-medium">Only {item.remaining} left</div>
                  </div>
                </div>

                <button
                  onClick={() => dispatch(openModal('addStock'))}
                  className="w-full py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 text-xs font-semibold transition-colors"
                >
                  Restock +100
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Inventory Table */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
        <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Boxes className="w-4 h-4 text-blue-400" />
          Warehouse Unit Allocation
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800/80 font-medium">
                <th className="pb-3">Product Name</th>
                <th className="pb-3">Category</th>
                <th className="pb-3 text-center">In-Stock Qty</th>
                <th className="pb-3 text-center">Reorder Level</th>
                <th className="pb-3 text-center">Status</th>
                <th className="pb-3 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-xs text-slate-500 font-medium">
                    No data found
                  </td>
                </tr>
              ) : (
                products.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <ProductIcon type={item.icon || item.name} />
                        <span className="font-semibold text-slate-200">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-400">{item.category}</td>
                    <td className="py-3 text-center font-bold text-slate-200">{item.stock}</td>
                    <td className="py-3 text-center text-slate-400">25 Units</td>
                    <td className="py-3 text-center">
                      {item.stock < 20 ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1 w-fit mx-auto">
                          <CheckCircle2 className="w-3 h-3" /> Healthy
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => dispatch(openModal('addStock'))}
                        className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        + Add Units
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
