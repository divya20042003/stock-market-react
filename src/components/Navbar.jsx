import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, setTimePeriod, toggleSidebar, toggleTheme, setActiveTab } from '../store/dashboardSlice';
import { 
  TrendingUp, 
  Search, 
  Calendar, 
  ChevronDown, 
  Bell,
  AlertTriangle,
  CreditCard,
  Package,
  CheckCircle2,
  X,
  Menu,
  Sun,
  Moon,
  LogOut,
  KeyRound
} from 'lucide-react';

export const Navbar = ({ onLogout, adminUser = 'Admin' }) => {
  const dispatch = useDispatch();
  const { searchQuery, timePeriod, allProducts = [], orders = [], lowStock = [], theme = 'dark' } = useSelector((state) => state.dashboard);

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [dismissedNotifs, setDismissedNotifs] = useState([]);
  const notifRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute live system alerts
  const lowStockAlerts = (allProducts.length > 0 ? allProducts : lowStock)
    .filter(p => (p.stock || 0) <= 15)
    .map(p => ({
      id: `stock-${p.id}`,
      type: 'stock',
      title: `Low Stock: ${p.name}`,
      description: `Only ${p.stock || 0} unit(s) left in inventory. Re-order soon!`,
      time: 'Stock Alert',
      severity: (p.stock || 0) <= 5 ? 'critical' : 'warning'
    }));

  const pendingPaymentAlerts = orders
    .filter(o => Number(o.balance || 0) > 0)
    .map(o => ({
      id: `pay-${o.id}`,
      type: 'payment',
      title: `Pending Payment: ${o.customer || 'Customer'}`,
      description: `₹${Number(o.balance).toLocaleString('en-IN')} remaining due for ${o.id}`,
      time: o.date || 'Payment Due',
      severity: 'warning'
    }));

  const activeAlerts = [...lowStockAlerts, ...pendingPaymentAlerts].filter(
    a => !dismissedNotifs.includes(a.id)
  );

  const handleDismissAlert = (id, e) => {
    e.stopPropagation();
    setDismissedNotifs(prev => [...prev, id]);
  };

  const handleClearAll = () => {
    setDismissedNotifs(activeAlerts.map(a => a.id));
  };

  return (
    <header className="h-16 px-3 sm:px-6 bg-[#0B1120] border-b border-slate-800/80 flex items-center justify-between sticky top-0 z-40">
      {/* Left: 3-Lines Hamburger Menu Button & Brand Title */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* 3 Icons / 3 Lines Toggle Button */}
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          className="p-2 -ml-1 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:bg-slate-700/80 transition-all cursor-pointer border border-slate-700/40 lg:hidden"
          title="Open Menu (3 Lines)"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-blue-400" />
        </button>

        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shadow-sm shadow-blue-500/20 shrink-0">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
          </div>
          <div>
            <div className="text-white font-bold text-sm sm:text-base tracking-wide flex items-center gap-1.5 whitespace-nowrap">
              Product Market
            </div>
            <div className="text-[10px] text-slate-400 font-medium tracking-wider hidden sm:block">
              Track • Manage • Grow
            </div>
          </div>
        </div>
      </div>

      {/* Center Search Bar (Responsive) */}
      <div className="flex-1 max-w-xl mx-2 sm:mx-6 hidden sm:block">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search products, categories, or orders..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="w-full bg-[#10192E] border border-slate-700/60 rounded-lg pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500/80 transition-colors"
          />
        </div>
      </div>

      {/* Right User & Utility Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Date Display (Hidden on smaller screens) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#10192E] border border-slate-700/60 text-xs text-slate-300 font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
        </div>

        {/* Time Filter Dropdown (Hidden on mobile) */}
        <div className="relative hidden md:block">
          <button 
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#10192E] border border-slate-700/60 text-xs text-slate-200 font-medium hover:border-slate-600 transition-colors cursor-pointer"
          >
            <span>{timePeriod}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Dark / Light Mode Toggle Button */}
        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer text-xs font-medium ${
            theme === 'light'
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 hover:bg-amber-500/25 shadow-sm'
              : 'bg-[#10192E] border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-amber-400'
          }`}
          aria-label="Toggle Dark/Light Mode"
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-4 h-4 text-indigo-600 transition-transform duration-200 hover:scale-110" />
              <span className="hidden sm:inline font-semibold text-slate-700">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-200 hover:rotate-45" />
              <span className="hidden sm:inline font-semibold text-slate-300">Light</span>
            </>
          )}
        </button>

        {/* Notification Bell with Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            title="System Notifications & Alerts"
            className={`relative p-2 rounded-lg border transition-all cursor-pointer ${
              isNotifOpen
                ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                : 'bg-[#10192E] border-slate-700/60 hover:border-slate-600 text-slate-300'
            }`}
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-rose-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-[#0B1120] animate-pulse">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {/* Notification Popup Dropdown */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-96 bg-[#10192E] border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Dropdown Header */}
              <div className="p-3.5 bg-[#0B1120] border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-400" />
                  <span className="text-white font-bold text-xs">Live System Alerts</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">
                    {activeAlerts.length}
                  </span>
                </div>
                {activeAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[10px] text-slate-400 hover:text-white cursor-pointer hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Alerts List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 text-xs">
                {activeAlerts.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                    <div className="font-semibold text-slate-300">All Caught Up!</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      No low stock alerts or pending customer balance dues at this time.
                    </div>
                  </div>
                ) : (
                  activeAlerts.map((alert) => (
                    <div 
                      key={alert.id}
                      className="p-3 hover:bg-slate-800/30 transition-colors flex items-start justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                          alert.type === 'stock'
                            ? (alert.severity === 'critical' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' : 'bg-amber-500/15 text-amber-400 border border-amber-500/20')
                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {alert.type === 'stock' ? (
                            <Package className="w-3.5 h-3.5" />
                          ) : (
                            <CreditCard className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs">{alert.title}</div>
                          <div className="text-slate-400 text-[11px] mt-0.5 leading-snug">{alert.description}</div>
                          <div className="text-[9px] text-slate-500 font-mono mt-1">{alert.time}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDismissAlert(alert.id, e)}
                        title="Dismiss notification"
                        className="text-slate-500 hover:text-slate-300 p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Dropdown Footer */}
              <div className="p-2.5 bg-[#0B1120] border-t border-slate-800 text-center">
                <span className="text-[10px] text-slate-500">
                  Alerts dynamically track inventory stock &amp; customer balances.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center ring-2 ring-blue-500/30 uppercase">
            {adminUser.charAt(0) || 'A'}
          </div>
          <div className="text-left hidden md:block">
            <div className="text-xs font-semibold text-white leading-tight capitalize">{adminUser}</div>
            <div className="text-[10px] text-slate-400">Super Admin</div>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setActiveTab('Settings'))}
            title="Change Admin Password"
            className="ml-1 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Password</span>
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="ml-1 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
