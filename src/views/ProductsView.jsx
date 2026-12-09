import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  openModal, 
  deleteProductFromDb, 
  deleteProduct, 
  openProductDetailsModal,
  fetchProductsWithDateFilter,
  updateProductCategoryInDb 
} from '../store/dashboardSlice';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  ArrowUpRight, 
  ArrowDownRight, 
  Edit3, 
  PackagePlus,
  Trash2,
  AlertTriangle,
  Layers,
  Eye,
  ShoppingCart,
  Calendar,
  Clock
} from 'lucide-react';
import { ProductIcon } from '../components/ProductIcon';
import { getLocalDateString, getLocalYesterdayString } from '../utils/dateUtils';

export const ProductsView = () => {
  const dispatch = useDispatch();
  const allProducts = useSelector((state) => state.dashboard.allProducts);
  const recentProducts = useSelector((state) => state.dashboard.recentProducts);
  const categoriesList = useSelector((state) => state.dashboard.categoryPerformance) || [];
  
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  // Date filter state for products table
  const todayYmd = getLocalDateString(new Date());
  const yesterdayYmd = getLocalYesterdayString();
  const [activeDateFilter, setActiveDateFilter] = useState(''); // '' = All Dates

  const handleSelectDateFilter = (dateStr) => {
    setActiveDateFilter(dateStr);
    dispatch(fetchProductsWithDateFilter(dateStr));
  };

  const productCatalog = Array.isArray(allProducts) ? allProducts : (recentProducts || []);
  const categories = ['All', ...categoriesList.map(c => c.name || c.category)];

  const filtered = productCatalog.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = (p.name || '').toLowerCase().includes(localSearch.toLowerCase()) ||
                        (p.category || '').toLowerCase().includes(localSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const isYesterday = activeDateFilter === yesterdayYmd;
  const isToday = activeDateFilter === todayYmd;

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Product Catalog &amp; Market Inventory</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor real-time listings, pricing tiers, and inventory volumes. Click any product to view date-wise stock &amp; sales breakdown.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => dispatch(openModal('manageCategories'))}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#15233e] hover:bg-amber-900/30 border border-amber-500/30 text-amber-400 text-xs font-semibold transition-all cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>Manage Categories</span>
          </button>

          <button
            onClick={() => dispatch(openModal('addProduct'))}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Date Filter Toolbar */}
      <div className="bg-[#111C33] border border-blue-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
            <Calendar className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-white">Date-Wise Ledger:</span>
          <span className="text-[11px] text-slate-400">
            {activeDateFilter === '' 
              ? 'Showing current stock' 
              : isYesterday 
              ? 'Showing stock & sales for Yesterday' 
              : isToday 
              ? 'Showing stock & sales for Today' 
              : `Showing stock & sales for ${activeDateFilter}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectDateFilter('')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeDateFilter === ''
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            All Dates
          </button>

          <button
            type="button"
            onClick={() => handleSelectDateFilter(todayYmd)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeDateFilter === todayYmd
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => handleSelectDateFilter(yesterdayYmd)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeDateFilter === yesterdayYmd
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            Yesterday
          </button>

          <div className="flex items-center gap-1.5 bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1">
            <span className="text-[10px] text-slate-400 font-medium">Custom:</span>
            <input
              type="date"
              value={activeDateFilter}
              onChange={(e) => handleSelectDateFilter(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 bg-[#0B1120] border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Local Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by product name..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-[#0B1120] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800/80 font-medium">
                <th className="pb-3">Product Name (Click for Details)</th>
                <th className="pb-3">Category</th>
                <th className="pb-3 text-right">Market Price</th>
                <th className="pb-3 text-center">
                  {activeDateFilter ? 'Available Stock As Of Date' : 'Available Stock (Remaining)'}
                </th>
                <th className="pb-3 text-center">
                  {activeDateFilter ? 'Sold On This Date' : 'Sold Units'}
                </th>
                <th className="pb-3 text-right">Revenue On Date (Excl. GST)</th>
                <th className="pb-3 text-center">Status</th>
                <th className="pb-3 text-right">Trend</th>
                <th className="pb-3 text-center">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <div className="w-12 h-12 rounded-full bg-slate-800/60 border border-slate-700/60 flex items-center justify-center mb-3">
                        <AlertTriangle className="w-6 h-6 text-slate-500" />
                      </div>
                      <p className="text-sm font-semibold text-slate-300">No data found</p>
                      <p className="text-xs text-slate-500 mt-1">There are no products in the database matching your criteria.</p>
                      <button
                        onClick={() => dispatch(openModal('addProduct'))}
                        className="mt-4 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                      >
                        + Add New Product
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                const isPositive = item.trend >= 0;
                const initStock = item.initialStock || ((item.stock || 0) + (item.todaySold || 0));
                const displayStock = item.stockAsOfDate !== undefined ? item.stockAsOfDate : item.stock;
                const displaySold = item.soldOnDate !== undefined ? item.soldOnDate : item.todaySold;

                return (
                  <tr 
                    key={item.id || idx} 
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                  >
                    <td 
                      className="py-3"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <div className="flex items-center gap-3">
                        <ProductIcon type={item.icon || item.name} />
                        <div>
                          <div className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                            <span>{item.name}</span>
                            <Eye className="w-3 h-3 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div className="text-[10px] text-slate-500">
                            ID: {item.id} • Listed: {item.createdAt ? item.createdAt.split(',')[0] : 'Today'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td 
                      className="py-3 text-slate-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={item.category || 'General'}
                        onChange={(e) => {
                          const newCat = e.target.value;
                          dispatch(updateProductCategoryInDb({ 
                            productId: item.id, 
                            productName: item.name, 
                            category: newCat 
                          }));
                        }}
                        className="bg-[#0B1120] border border-slate-700/90 hover:border-blue-500/60 text-blue-400 font-semibold rounded-md px-2 py-1 text-xs cursor-pointer focus:outline-none focus:border-blue-500 transition-colors"
                        title="Click to change product category"
                      >
                        {categoriesList.length === 0 ? (
                          <option value={item.category || 'General'}>{item.category || 'General'}</option>
                        ) : (
                          categoriesList.map(c => {
                            const val = c.name || c.category;
                            return <option key={c.id || val} value={val} className="bg-[#10192E] text-white">{val}</option>;
                          })
                        )}
                      </select>
                    </td>
                    <td 
                      className="py-3 text-right font-bold text-slate-200"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <div>₹ {item.price ? Number(item.price).toLocaleString('en-IN') : '1,999'}</div>
                      <div className="text-[10px] text-emerald-400 font-normal mt-0.5">
                        Est. Margin: <span className="font-bold">{item.profitMargin || 25}%</span>
                      </div>
                    </td>
                    <td 
                      className="py-3 text-center"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <div>
                        <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          displayStock < 20 
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {displayStock} Units
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {activeDateFilter ? (isYesterday ? 'Yesterday Stock' : 'Balance on date') : `Initial: ${initStock} | Sold: ${item.todaySold}`}
                        </div>
                      </div>
                    </td>
                    <td 
                      className="py-3 text-center text-slate-300 font-medium"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <span className="font-semibold text-rose-400">
                        {displaySold > 0 ? `-${displaySold}` : '0'}
                      </span>
                    </td>
                    <td 
                      className="py-3 text-right font-medium cursor-pointer"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      {(() => {
                        const rev = activeDateFilter 
                          ? (item.revenueOnDate || 0) 
                          : (item.revenue || 0);
                        const margin = item.profitMargin || 25;
                        const profit = (rev * margin) / 100;
                        return (
                          <div>
                            <div className="text-emerald-400 font-bold">
                              ₹ {Number(rev).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className="text-[10px] text-emerald-300/80 font-medium mt-0.5">
                              Est. Profit: <span className="font-bold text-emerald-300">₹ {Number(profit).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </td>
                    <td 
                      className="py-3 text-center"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.status || 'Active'}
                      </span>
                    </td>
                    <td 
                      className="py-3 text-right"
                      onClick={() => dispatch(openProductDetailsModal(item))}
                    >
                      <span className={`inline-flex items-center gap-0.5 font-semibold ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        +{item.trendRate || item.trend || 10}%
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(openProductDetailsModal(item));
                          }}
                          title="View Details, Lifecycle & Sizes"
                          className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(openProductDetailsModal(item));
                          }}
                          title="Record Sale (Deduct Stock)"
                          className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(openModal('addStock'));
                          }}
                          title="Add Stock"
                          className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        >
                          <PackagePlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(openModal('updatePrice'));
                          }}
                          title="Update Price"
                          className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Are you sure you want to delete "${item.name}" from PostgreSQL database?`)) {
                              dispatch(deleteProduct(item.id));
                              dispatch(deleteProductFromDb(item.id));
                            }
                          }}
                          title="Delete Product from Database"
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
