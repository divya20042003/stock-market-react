import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab, openModal, closeSidebar } from '../store/dashboardSlice';
import {
  LayoutDashboard,
  Layers,
  LineChart,
  Package,
  BarChart3,
  ShoppingBag,
  FileSpreadsheet,
  Zap,
  Settings,
  Database,
  Rocket,
  Plus,
  TrendingUp,
  X
} from 'lucide-react';

export const Sidebar = ({ isMobile = false, onClose }) => {
  const dispatch = useDispatch();
  const activeTab = useSelector((state) => state.dashboard.activeTab);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Products', icon: Layers },
    { name: 'Market View', icon: LineChart },
    { name: 'Inventory', icon: Package },
    { name: 'Sales', icon: BarChart3 },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Reports', icon: FileSpreadsheet },
    { name: 'AI Insights', icon: Zap },
    { name: 'Database Tables', icon: Database },
    { name: 'Settings', icon: Settings },
  ];

  const handleItemClick = (name) => {
    dispatch(setActiveTab(name));
    if (isMobile) {
      if (onClose) onClose();
      else dispatch(closeSidebar());
    }
  };

  const handleAddProductClick = () => {
    dispatch(openModal('addProduct'));
    if (isMobile) {
      if (onClose) onClose();
      else dispatch(closeSidebar());
    }
  };

  return (
    <aside className={`w-64 bg-[#0B1120] border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0 select-none ${
      isMobile ? 'h-full overflow-y-auto max-h-screen' : 'min-h-[calc(100vh-4rem)] overflow-y-auto'
    }`}>
      {/* Mobile Drawer Header with Close Button */}
      {isMobile && (
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shadow-sm">
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-bold text-sm text-white">Menu Navigation</span>
          </div>
          <button
            type="button"
            onClick={onClose || (() => dispatch(closeSidebar()))}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Navigation List */}
      <div className="space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;
          return (
            <button
              key={item.name}
              onClick={() => handleItemClick(item.name)}
              className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 active:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Promo Widget & Footer */}
      <div className="space-y-4 pt-4 mt-auto">
        {/* Add New Product Promo Box */}
        <div className="p-3.5 rounded-xl bg-[#10192E] border border-blue-500/20 relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-1.5 text-blue-400">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Rocket className="w-4 h-4" />
            </div>
            <span className="font-semibold text-xs text-white">Add New Product</span>
          </div>
          <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">
            List a new product and track real-time market growth!
          </p>
          <button
            onClick={handleAddProductClick}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Footer Graphic / Slogan */}
        <div className="text-center px-2 pb-1">
          <div className="flex items-center justify-center mb-1 text-blue-500/30">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div className="text-xs font-semibold text-slate-300">Better Insights</div>
          <div className="text-[10px] text-slate-500">Bigger Growth</div>
        </div>
      </div>
    </aside>
  );
};
