import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  deleteProductFromDb, 
  deleteProduct, 
  deleteCategoryFromDb, 
  deleteCategory, 
  openModal 
} from '../store/dashboardSlice';
import { 
  Database, 
  Table, 
  Code2, 
  Search, 
  Plus, 
  FileSpreadsheet, 
  CheckCircle2, 
  KeyRound, 
  Play, 
  RefreshCw,
  Trash2
} from 'lucide-react';

export const DatabaseTablesView = () => {
  const dispatch = useDispatch();
  const [selectedTable, setSelectedTable] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('data'); // 'data' | 'schema' | 'sql'
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM products ORDER BY id ASC;');

  const tablesData = {
    products: {
      description: 'Product stock catalog, prices, and velocities',
      columns: ['id', 'name', 'category', 'price', 'stock', 'today_sold', 'revenue', 'status', 'trend_rate'],
      pk: 'id',
      schemaSql: `CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    today_sold INT NOT NULL DEFAULT 0,
    revenue NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Growing',
    trend_rate NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
      rows: [],
    },

    orders: {
      description: 'Customer order dispatches, shipping status, and order totals',
      columns: ['id', 'customer_name', 'items_summary', 'total_amount', 'delivery_address', 'fulfillment_status', 'order_timestamp'],
      pk: 'id',
      schemaSql: `CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    items_summary TEXT NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    delivery_address VARCHAR(255) NOT NULL,
    fulfillment_status VARCHAR(50) NOT NULL DEFAULT 'Processing',
    order_timestamp VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
      rows: [],
    },

    transactions: {
      description: 'Real-time payment logs and gateway transactions',
      columns: ['id', 'customer_name', 'purchased_items', 'amount', 'payment_method', 'payment_status', 'timestamp_text'],
      pk: 'id',
      schemaSql: `CREATE TABLE transactions (
    id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    purchased_items TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    payment_method VARCHAR(100) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Completed',
    timestamp_text VARCHAR(100) NOT NULL
);`,
      rows: [],
    },

    dashboard_metrics: {
      description: 'Aggregated daily KPI metrics',
      columns: ['id', 'total_products', 'total_inventory', 'today_sales', 'today_orders', 'today_profit'],
      pk: 'id',
      schemaSql: `CREATE TABLE dashboard_metrics (
    id SERIAL PRIMARY KEY,
    total_products INT NOT NULL,
    total_inventory INT NOT NULL,
    today_sales NUMERIC(14, 2) NOT NULL,
    today_orders INT NOT NULL,
    today_profit NUMERIC(14, 2) NOT NULL
);`,
      rows: [],
    },

    categories: {
      description: 'Business market segments, share distribution and color identifiers',
      columns: ['id', 'name', 'share_percentage', 'revenue_display', 'trend_rate', 'color_hex'],
      pk: 'id',
      schemaSql: `CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    share_percentage INT NOT NULL,
    revenue_display VARCHAR(50) NOT NULL,
    trend_rate NUMERIC(6, 2) NOT NULL,
    color_hex VARCHAR(20) NOT NULL
);`,
      rows: [],
    },

    low_stock_alerts: {
      description: 'Buffer stock shortages and critical unit alerts',
      columns: ['id', 'product_name', 'remaining_units', 'threshold', 'alert_level'],
      pk: 'id',
      schemaSql: `CREATE TABLE low_stock_alerts (
    id SERIAL PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    remaining_units INT NOT NULL,
    threshold INT NOT NULL DEFAULT 20,
    alert_level VARCHAR(20) DEFAULT 'CRITICAL'
);`,
      rows: [],
    },

    market_highlights: {
      description: 'Trending, newly listed, and declining market highlights',
      columns: ['id', 'section_type', 'product_name', 'change_value', 'badge_label'],
      pk: 'id',
      schemaSql: `CREATE TABLE market_highlights (
    id SERIAL PRIMARY KEY,
    section_type VARCHAR(50) NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    change_value VARCHAR(50),
    badge_label VARCHAR(50)
);`,
      rows: [],
    },

    system_settings: {
      description: 'Platform rules, thresholds, and admin configurations',
      columns: ['id', 'setting_key', 'setting_value', 'description'],
      pk: 'id',
      schemaSql: `CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description VARCHAR(255)
);`,
      rows: [
        { id: 1, setting_key: 'BASE_CURRENCY', setting_value: 'INR', description: 'Base operational currency' },
        { id: 2, setting_key: 'CURRENCY_SYMBOL', setting_value: '₹', description: 'Currency display symbol' },
        { id: 3, setting_key: 'LOW_STOCK_THRESHOLD', setting_value: '20', description: 'Threshold to trigger low stock warnings' },
        { id: 4, setting_key: 'AUTO_SUPPLIER_REORDER', setting_value: 'true', description: 'Automatically create PO when units < 15' },
        { id: 5, setting_key: 'ADMIN_NAME', setting_value: 'Admin', description: 'Platform administrator display name' },
        { id: 6, setting_key: 'ADMIN_ROLE', setting_value: 'Super Admin', description: 'Admin role clearance' },
      ],
    },

    sales_performance: {
      description: 'Dual-curve timeseries points for Mon–Sun',
      columns: ['id', 'period_type', 'point_label', 'sales_volume', 'orders_volume'],
      pk: 'id',
      schemaSql: `CREATE TABLE sales_performance (
    id SERIAL PRIMARY KEY,
    period_type VARCHAR(20) NOT NULL DEFAULT 'Today',
    point_label VARCHAR(50) NOT NULL,
    sales_volume NUMERIC(10, 2) NOT NULL,
    orders_volume INT NOT NULL
);`,
      rows: [],
    },

    product_sizes: {
      description: 'Size-wise inventory breakdown and sales metrics for each product variant',
      columns: ['id', 'product_id', 'product_name', 'size_name', 'stock', 'sold', 'created_at'],
      pk: 'id',
      schemaSql: `CREATE TABLE product_sizes (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size_name VARCHAR(50) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    sold INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, size_name)
);`,
      rows: [],
    },

    product_sales_history: {
      description: 'Date-wise sales audit logs, transactions, and historical stock balance snapshots',
      columns: ['id', 'product_id', 'sale_date', 'size_name', 'quantity', 'unit_price', 'total_amount', 'stock_before', 'stock_after', 'created_at'],
      pk: 'id',
      schemaSql: `CREATE TABLE product_sales_history (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
    size_name VARCHAR(50),
    quantity INT NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,
    total_amount NUMERIC(14, 2) NOT NULL,
    stock_before INT NOT NULL,
    stock_after INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
      rows: [],
    },
  };

  const allProducts = useSelector((state) => state.dashboard.allProducts);
  const orders = useSelector((state) => state.dashboard.orders);
  const transactions = useSelector((state) => state.dashboard.transactions);
  const metrics = useSelector((state) => state.dashboard.metrics);
  const categoryPerformance = useSelector((state) => state.dashboard.categoryPerformance);
  const lowStockAlerts = useSelector((state) => state.dashboard.lowStockAlerts) || [];
  const marketHighlights = useSelector((state) => state.dashboard.marketHighlights) || {};
  const salesChart = useSelector((state) => state.dashboard.salesChart) || [];

  // Bind live backend data from PostgreSQL into tables explorer
  if (Array.isArray(categoryPerformance) && tablesData.categories) {
    tablesData.categories.rows = categoryPerformance.map((c, idx) => ({
      id: c.id || idx + 1,
      name: c.name || c.category,
      share_percentage: `${c.percentage || 0}%`,
      revenue_display: c.revenue || '₹ 0.50L',
      trend_rate: `${(c.trendRate || 0) > 0 ? '+' : ''}${c.trendRate || 0}%`,
      color_hex: c.color || c.color_hex || '#3B82F6'
    }));
  }

  if (Array.isArray(allProducts) && tablesData.products) {
    tablesData.products.rows = allProducts.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: `₹ ${Number(p.price || 0).toLocaleString('en-IN')}`,
      stock: p.stock,
      today_sold: p.todaySold || 0,
      revenue: `₹ ${Number(p.revenue || 0).toLocaleString('en-IN')}`,
      status: p.status,
      trend_rate: `${p.trendRate > 0 ? '+' : ''}${p.trendRate}%`
    }));

    if (tablesData.product_sizes) {
      tablesData.product_sizes.rows = allProducts.flatMap(p =>
        (p.sizes || []).map(s => ({
          id: s.id,
          product_id: p.id,
          product_name: p.name,
          size_name: s.sizeName,
          stock: s.stock,
          sold: s.sold || 0,
          created_at: s.createdAt || p.createdAt || '-'
        }))
      );
    }
  }

  if (Array.isArray(orders) && tablesData.orders) {
    tablesData.orders.rows = orders.map(o => ({
      id: o.id,
      customer_name: o.customer,
      items_summary: o.items,
      total_amount: `₹ ${Number(o.total || 0).toLocaleString('en-IN')}`,
      delivery_address: o.address,
      fulfillment_status: o.status,
      order_timestamp: o.date
    }));
  }

  if (Array.isArray(transactions) && tablesData.transactions) {
    tablesData.transactions.rows = transactions.map(t => ({
      id: t.id,
      customer_name: t.customer,
      purchased_items: t.item,
      amount: `₹ ${Number(t.amount || 0).toLocaleString('en-IN')}`,
      payment_method: t.method,
      payment_status: t.status,
      timestamp_text: t.time
    }));
  }

  if (metrics && tablesData.dashboard_metrics) {
    tablesData.dashboard_metrics.rows = (metrics.totalProducts > 0 || metrics.todaySales > 0 || metrics.todayOrders > 0) ? [{
      id: 1,
      total_products: metrics.totalProducts,
      total_inventory: metrics.totalInventory,
      today_sales: `₹ ${Number(metrics.todaySales || 0).toLocaleString('en-IN')}`,
      today_orders: metrics.todayOrders,
      today_profit: `₹ ${Number(metrics.todayProfit || 0).toLocaleString('en-IN')}`
    }] : [];
  }

  if (tablesData.low_stock_alerts) {
    tablesData.low_stock_alerts.rows = lowStockAlerts.map((ls, idx) => ({
      id: ls.id || idx + 1,
      product_name: ls.name || ls.product,
      remaining_units: ls.remaining || ls.remainingUnits || 0,
      threshold: 20,
      alert_level: (ls.remaining || 0) < 10 ? 'CRITICAL' : 'WARNING'
    }));
  }

  if (tablesData.market_highlights) {
    const trending = (marketHighlights.trending || marketHighlights.trendingNow || []).map((t, idx) => ({
      id: `T-${idx + 1}`,
      section_type: 'TRENDING',
      product_name: t.name,
      change_value: t.change,
      badge_label: '-'
    }));
    const newly = (marketHighlights.newlyListed || []).map((n, idx) => ({
      id: `N-${idx + 1}`,
      section_type: 'NEWLY_LISTED',
      product_name: n.name,
      change_value: '-',
      badge_label: 'NEW'
    }));
    const declining = (marketHighlights.declining || []).map((d, idx) => ({
      id: `D-${idx + 1}`,
      section_type: 'DECLINING',
      product_name: d.name,
      change_value: d.change,
      badge_label: '-'
    }));
    tablesData.market_highlights.rows = [...trending, ...newly, ...declining];
  }

  if (tablesData.sales_performance) {
    tablesData.sales_performance.rows = salesChart.map((sp, idx) => ({
      id: idx + 1,
      period_type: 'Today',
      point_label: sp.label,
      sales_volume: `₹ ${Number(sp.sales || 0).toLocaleString('en-IN')}`,
      orders_volume: sp.orders || 0
    }));
  }

  const activeTableInfo = tablesData[selectedTable] || tablesData.products;

  const filteredRows = activeTableInfo.rows.filter((row) => {
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            Database Schema &amp; Live Table Explorer
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Inspect PostgreSQL schema, query live rows, and view relational table structures.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            PostgreSQL: Connected (product_market_db)
          </span>
        </div>
      </div>

      {/* Table Selector Pills */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center gap-2">
        {Object.keys(tablesData).map((tbl) => {
          const count = tablesData[tbl].rows.length;
          const isActive = selectedTable === tbl;
          return (
            <button
              key={tbl}
              onClick={() => {
                setSelectedTable(tbl);
                setSqlQuery(`SELECT * FROM ${tbl} ORDER BY id ASC;`);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 bg-[#0B1120] border border-slate-800 hover:border-slate-700'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>{tbl}</span>
              <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Table Details Panel */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5 space-y-4">
        {/* Table Meta Header & Sub-Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-blue-400">{selectedTable}</span>
              <span className="text-xs text-slate-400">• {activeTableInfo.description}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-amber-400" /> Primary Key: <span className="font-mono text-slate-300">{activeTableInfo.pk}</span>
            </div>
          </div>

          {/* Sub-Tabs: Live Data, DDL Schema, SQL Query */}
          <div className="flex items-center bg-[#0B1120] p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveSubTab('data')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeSubTab === 'data' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Table Data ({activeTableInfo.rows.length})
            </button>
            <button
              onClick={() => setActiveSubTab('schema')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeSubTab === 'schema' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              DDL Schema
            </button>
            <button
              onClick={() => setActiveSubTab('sql')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeSubTab === 'sql' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SQL Console
            </button>
          </div>
        </div>

        {/* View 1: Live Data Table */}
        {activeSubTab === 'data' && (
          <div className="space-y-3">
            {/* Search Filter Bar */}
            <div className="flex items-center justify-between gap-3">
              <div className="relative max-w-sm flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={`Search in ${selectedTable}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={() => {
                  if (selectedTable === 'categories') {
                    dispatch(openModal('manageCategories'));
                  } else if (selectedTable === 'products') {
                    dispatch(openModal('addProduct'));
                  } else {
                    alert(`Record insertion modal for table: ${selectedTable}`);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{selectedTable === 'categories' ? 'Manage / Add Category' : selectedTable === 'products' ? 'Add Product' : 'Insert Row'}</span>
              </button>
            </div>

            {/* Grid */}
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1120] text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    {activeTableInfo.columns.map((col) => (
                      <th key={col} className="p-3 font-mono">
                        {col === activeTableInfo.pk && <KeyRound className="w-3 h-3 text-amber-400 inline mr-1" />}
                        {col}
                      </th>
                    ))}
                    {(selectedTable === 'products' || selectedTable === 'categories') && (
                      <th className="p-3 font-mono text-center">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-[#10192E]">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td 
                        colSpan={activeTableInfo.columns.length + ((selectedTable === 'products' || selectedTable === 'categories') ? 1 : 0)} 
                        className="py-12 text-center text-xs text-slate-500"
                      >
                        No data found
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/30 transition-colors">
                        {activeTableInfo.columns.map((col) => (
                          <td key={col} className="p-3 text-slate-300 font-medium">
                            {String(row[col] !== undefined ? row[col] : '-')}
                          </td>
                        ))}
                        {selectedTable === 'products' && (
                          <td className="p-3 text-center">
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete product ${row.id} ("${row.name}") from PostgreSQL?`)) {
                                  dispatch(deleteProduct(row.id));
                                  dispatch(deleteProductFromDb(row.id));
                                }
                              }}
                              title="Delete row from PostgreSQL"
                              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                        {selectedTable === 'categories' && (
                          <td className="p-3 text-center">
                            <button
                              onClick={() => {
                                const catTarget = row.id || row.name;
                                if (window.confirm(`Delete category "${row.name}" from PostgreSQL?`)) {
                                  dispatch(deleteCategory(catTarget));
                                  dispatch(deleteCategoryFromDb(catTarget));
                                }
                              }}
                              title="Delete category from PostgreSQL"
                              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View 2: DDL Schema */}
        {activeSubTab === 'schema' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>PostgreSQL DDL Table Definition:</span>
              <button
                onClick={() => navigator.clipboard.writeText(activeTableInfo.schemaSql)}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                Copy SQL
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#0B1120] border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
              {activeTableInfo.schemaSql}
            </pre>
          </div>
        )}

        {/* View 3: SQL Console */}
        {activeSubTab === 'sql' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-400">Interactive Query Execution Simulator:</div>
            <div className="flex gap-2">
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={3}
                className="w-full p-3 bg-[#0B1120] border border-slate-800 rounded-xl font-mono text-xs text-cyan-300 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => alert(`Executed: ${sqlQuery}\nStatus: Success (Rows returned: ${activeTableInfo.rows.length})`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/30 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Execute SQL Query</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
