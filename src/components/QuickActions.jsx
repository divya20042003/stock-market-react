import React from 'react';
import { useDispatch } from 'react-redux';
import { openModal } from '../store/dashboardSlice';
import { 
  Settings, 
  Plus, 
  PackagePlus, 
  Tag, 
  BarChart3,
  Layers
} from 'lucide-react';

export const QuickActions = () => {
  const dispatch = useDispatch();

  return (
    <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-4 h-4 text-slate-400" />
        <h2 className="text-sm font-bold text-white">Quick Actions</h2>
      </div>

      {/* 4 Action Buttons */}
      <div className="space-y-2.5">
        <button
          onClick={() => dispatch(openModal('addProduct'))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/30 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>

        <button
          onClick={() => dispatch(openModal('addStock'))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/30 transition-all active:scale-[0.98]"
        >
          <PackagePlus className="w-4 h-4" />
          <span>Add Stock</span>
        </button>

        <button
          onClick={() => dispatch(openModal('updatePrice'))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md shadow-purple-600/30 transition-all active:scale-[0.98]"
        >
          <Tag className="w-4 h-4" />
          <span>Update Price</span>
        </button>

        <button
          onClick={() => dispatch(openModal('viewReports'))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#15233e] hover:bg-blue-900/30 border border-blue-500/30 text-blue-400 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
        >
          <BarChart3 className="w-4 h-4" />
          <span>View Reports</span>
        </button>

        <button
          onClick={() => dispatch(openModal('manageCategories'))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#15233e] hover:bg-amber-900/30 border border-amber-500/30 text-amber-400 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
        >
          <Layers className="w-4 h-4" />
          <span>Manage Categories</span>
        </button>
      </div>
    </div>
  );
};
