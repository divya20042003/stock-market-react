import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardData, closeSidebar } from './store/dashboardSlice';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './components/LoginPage';
import { clearAuthSession, getAuthToken, getAuthUser, verifySession } from './utils/auth';
import { DashboardView } from './views/DashboardView';
import { ProductsView } from './views/ProductsView';
import { MarketView } from './views/MarketView';
import { InventoryView } from './views/InventoryView';
import { SalesView } from './views/SalesView';
import { OrdersView } from './views/OrdersView';
import { ReportsView } from './views/ReportsView';
import { AiInsightsView } from './views/AiInsightsView';
import { SettingsView } from './views/SettingsView';
import { DatabaseTablesView } from './views/DatabaseTablesView';
import { Modals } from './components/Modals';
import { ProductDetailsModal } from './components/ProductDetailsModal';

export default function App() {
  const dispatch = useDispatch();
  const activeTab = useSelector((state) => state.dashboard.activeTab);
  const isSidebarOpen = useSelector((state) => state.dashboard.isSidebarOpen);
  const theme = useSelector((state) => state.dashboard.theme || 'dark');
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [authChecked, setAuthChecked] = useState(() => !getAuthToken());
  const [adminUser, setAdminUser] = useState(() => getAuthUser());

  useEffect(() => {
    // Synchronize HTML root class with active theme
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    if (getAuthToken()) {
      verifySession().then((valid) => {
        if (!mounted) return;
        setIsAuthenticated(valid);
        if (valid) setAdminUser(getAuthUser());
        setAuthChecked(true);
      });
    } else {
      setAuthChecked(true);
    }

    const handleUnauthorized = () => {
      setIsAuthenticated(false);
    };
    window.addEventListener('pm:unauthorized', handleUnauthorized);
    return () => {
      mounted = false;
      window.removeEventListener('pm:unauthorized', handleUnauthorized);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    // Fetch live dashboard metrics from Java REST API
    dispatch(fetchDashboardData());

    // Auto-refresh periodically to keep dates, times, and order counts synchronized
    const timer = setInterval(() => {
      dispatch(fetchDashboardData());
    }, 10000);
    return () => clearInterval(timer);
  }, [dispatch, activeTab, isAuthenticated]);

  const handleLoginSuccess = (username) => {
    setAdminUser(username || 'Admin');
    setIsAuthenticated(true);
    setAuthChecked(true);
  };

  const handleLogout = () => {
    clearAuthSession();
    setIsAuthenticated(false);
  };

  const renderCurrentView = () => {
    switch (activeTab) {
      case 'Products':
        return <ProductsView />;
      case 'Market View':
        return <MarketView />;
      case 'Inventory':
        return <InventoryView />;
      case 'Sales':
        return <SalesView />;
      case 'Orders':
        return <OrdersView />;
      case 'Reports':
        return <ReportsView />;

      case 'Database Tables':
        return <DatabaseTablesView />;
      case 'Settings':
        return <SettingsView />;
      case 'Dashboard':
      default:
        return <DashboardView />;
    }
  };

  if (!authChecked) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-[#F1F5F9] text-slate-800' : 'bg-[#0B1120] text-slate-300'}`}>
        <div className="text-sm font-medium animate-pulse">Verifying admin session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} theme={theme} />;
  }

  return (
    <div className={`min-h-screen ${theme === 'light' ? 'bg-[#F1F5F9] text-slate-800' : 'bg-[#0B1120] text-slate-100'} flex flex-col font-sans transition-colors duration-200`}>
      {/* Top Navbar with 3-Lines (Hamburger) Toggle */}
      <Navbar onLogout={handleLogout} adminUser={adminUser} />

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Desktop Sidebar (visible on lg screens, hidden on mobile) */}
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        {/* Mobile Slide-Over Sidebar Drawer */}
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop Blur Overlay */}
            <div 
              className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
              onClick={() => dispatch(closeSidebar())}
            />
            {/* Drawer Panel */}
            <div className="relative flex-1 flex flex-col max-w-[280px] w-full bg-[#0B1120] border-r border-slate-800 z-10 shadow-2xl animate-in slide-in-from-left duration-200 h-full">
              <Sidebar isMobile={true} onClose={() => dispatch(closeSidebar())} />
            </div>
          </div>
        )}

        {/* Dynamic Panels Area (Responsive Padding) */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-6 min-w-0 max-w-full">
          {renderCurrentView()}
        </main>
      </div>

      {/* Global Interactive Modal Dialogs */}
      <Modals />
      <ProductDetailsModal />
    </div>
  );
}
