import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_BASE = 'http://localhost:8080/api';

export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const [metricsRes, salesRes, topRes, catRes, newlyRes, recentRes, moveRes, lowStockRes, highlightsRes, ordersRes, txnsRes, productsRes] = await Promise.allSettled([
        fetch(`${API_BASE}/dashboard/metrics`),
        fetch(`${API_BASE}/dashboard/sales-performance`),
        fetch(`${API_BASE}/dashboard/top-products`),
        fetch(`${API_BASE}/dashboard/category-performance`),
        fetch(`${API_BASE}/dashboard/newly-listed`),
        fetch(`${API_BASE}/dashboard/recent-products`),
        fetch(`${API_BASE}/dashboard/market-movement`),
        fetch(`${API_BASE}/dashboard/low-stock`),
        fetch(`${API_BASE}/dashboard/market-highlights`),
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/sales/transactions`),
        fetch(`${API_BASE}/products`),
      ]);

      const result = {};
      if (metricsRes.status === 'fulfilled' && metricsRes.value.ok) result.metrics = await metricsRes.value.json();
      if (salesRes.status === 'fulfilled' && salesRes.value.ok) result.sales = await salesRes.value.json();
      if (topRes.status === 'fulfilled' && topRes.value.ok) result.topProducts = await topRes.value.json();
      if (catRes.status === 'fulfilled' && catRes.value.ok) result.categoryPerformance = await catRes.value.json();
      if (newlyRes.status === 'fulfilled' && newlyRes.value.ok) result.newlyListed = await newlyRes.value.json();
      if (recentRes.status === 'fulfilled' && recentRes.value.ok) result.recentProducts = await recentRes.value.json();
      if (moveRes.status === 'fulfilled' && moveRes.value.ok) result.marketMovement = await moveRes.value.json();
      if (lowStockRes.status === 'fulfilled' && lowStockRes.value.ok) result.lowStock = await lowStockRes.value.json();
      if (highlightsRes.status === 'fulfilled' && highlightsRes.value.ok) result.highlights = await highlightsRes.value.json();
      if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) result.orders = await ordersRes.value.json();
      if (txnsRes.status === 'fulfilled' && txnsRes.value.ok) result.transactions = await txnsRes.value.json();
      if (productsRes.status === 'fulfilled' && productsRes.value.ok) result.allProducts = await productsRes.value.json();

      return result;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addProductToDb = createAsyncThunk(
  'dashboard/addProductToDb',
  async (productData, { dispatch }) => {
    try {
      await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      dispatch(fetchDashboardData());
      return productData;
    } catch (e) {
      console.error('Failed to add product to DB:', e);
      throw e;
    }
  }
);

export const addStockToDb = createAsyncThunk(
  'dashboard/addStockToDb',
  async (stockData, { dispatch }) => {
    try {
      await fetch(`${API_BASE}/products/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockData),
      });
      dispatch(fetchDashboardData());
      return stockData;
    } catch (e) {
      console.error('Failed to add stock to DB:', e);
      throw e;
    }
  }
);

export const deleteProductFromDb = createAsyncThunk(
  'dashboard/deleteProductFromDb',
  async (productId, { dispatch }) => {
    try {
      await fetch(`${API_BASE}/products?id=${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      });
      dispatch(fetchDashboardData());
      return productId;
    } catch (e) {
      console.error('Failed to delete product from DB:', e);
      throw e;
    }
  }
);

export const updatePriceInDb = createAsyncThunk(
  'dashboard/updatePriceInDb',
  async (priceData, { dispatch }) => {
    try {
      await fetch(`${API_BASE}/products/price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(priceData),
      });
      dispatch(fetchDashboardData());
      return priceData;
    } catch (e) {
      console.error('Failed to update price in DB:', e);
      throw e;
    }
  }
);

export const addCategoryToDb = createAsyncThunk(
  'dashboard/addCategoryToDb',
  async (categoryData, { dispatch }) => {
    try {
      await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData),
      });
      dispatch(fetchDashboardData());
      return categoryData;
    } catch (e) {
      console.error('Failed to add category to DB:', e);
      throw e;
    }
  }
);

export const deleteCategoryFromDb = createAsyncThunk(
  'dashboard/deleteCategoryFromDb',
  async (categoryTarget, { dispatch }) => {
    try {
      const isNum = typeof categoryTarget === 'number' || (!isNaN(categoryTarget) && !isNaN(parseFloat(categoryTarget)));
      const param = isNum
        ? `id=${encodeURIComponent(categoryTarget)}`
        : `name=${encodeURIComponent(categoryTarget)}`;
      await fetch(`${API_BASE}/categories?${param}`, {
        method: 'DELETE',
      });
      dispatch(fetchDashboardData());
      return categoryTarget;
    } catch (e) {
      console.error('Failed to delete category from DB:', e);
      throw e;
    }
  }
);
export const recordProductSale = createAsyncThunk(
  'dashboard/recordProductSale',
  async ({ productId, quantity, size, saleDate }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/sale`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity, size, saleDate }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to record sale');
      }
      dispatch(fetchDashboardData());
      if (productId) {
        dispatch(fetchProductSalesHistory({ productId, date: saleDate }));
      }
      return { productId, quantity, size, saleDate };
    } catch (e) {
      console.error('Failed to record product sale:', e);
      throw e;
    }
  }
);

export const fetchProductSalesHistory = createAsyncThunk(
  'dashboard/fetchProductSalesHistory',
  async ({ productId, date }, { rejectWithValue }) => {
    try {
      const param = date ? `&date=${encodeURIComponent(date)}` : '';
      const res = await fetch(`${API_BASE}/products/history?productId=${encodeURIComponent(productId)}${param}`);
      if (!res.ok) throw new Error('Failed to fetch product history');
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch product history:', e);
      return rejectWithValue(e.message);
    }
  }
);

export const fetchProductsWithDateFilter = createAsyncThunk(
  'dashboard/fetchProductsWithDateFilter',
  async (date, { rejectWithValue }) => {
    try {
      const url = date ? `${API_BASE}/products?date=${encodeURIComponent(date)}` : `${API_BASE}/products`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch filtered products');
      return await res.json();
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateSizeStockInDb = createAsyncThunk(
  'dashboard/updateSizeStockInDb',
  async ({ productId, size, stock }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/size-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, size, stock }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update size stock');
      }
      dispatch(fetchDashboardData());
      return { productId, size, stock };
    } catch (e) {
      console.error('Failed to update size stock:', e);
      throw e;
    }
  }
);

export const addSizeToProductInDb = createAsyncThunk(
  'dashboard/addSizeToProductInDb',
  async ({ productId, size, stock }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/sizes/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, size, stock }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to add size variant');
      }
      dispatch(fetchDashboardData());
      return { productId, size, stock };
    } catch (e) {
      console.error('Failed to add size variant:', e);
      throw e;
    }
  }
);

export const deleteSizeFromProductInDb = createAsyncThunk(
  'dashboard/deleteSizeFromProductInDb',
  async ({ productId, size, sizeId }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/sizes/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, size, sizeId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to delete size variant');
      }
      dispatch(fetchDashboardData());
      return { productId, size, sizeId };
    } catch (e) {
      console.error('Failed to delete size variant:', e);
      throw e;
    }
  }
);

export const fetchStockAdditions = createAsyncThunk(
  'dashboard/fetchStockAdditions',
  async ({ fromDate = '', toDate = '', productId = '' } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (fromDate) params.append('fromDate', fromDate);
      if (toDate) params.append('toDate', toDate);
      if (productId) params.append('productId', productId);
      const qs = params.toString();
      const url = `${API_BASE}/reports/stock-additions${qs ? `?${qs}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch stock additions');
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch stock additions:', e);
      return rejectWithValue(e.message);
    }
  }
);

export const updateProductCategoryInDb = createAsyncThunk(
  'dashboard/updateProductCategoryInDb',
  async ({ productId, productName, category }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/category`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, productName, category }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update product category');
      }
      dispatch(fetchDashboardData());
      return { productId, productName, category };
    } catch (e) {
      console.error('Failed to update product category:', e);
      throw e;
    }
  }
);

export const createCustomerOrderToDb = createAsyncThunk(
  'dashboard/createCustomerOrderToDb',
  async ({ productId, customerName, quantity, size, sizes, address, status, paidAmount, billingType, paymentMethod, paymentNote }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          customerName,
          quantity,
          size,
          sizes: sizes || [],
          address,
          status,
          paidAmount,
          billingType: billingType || 'With Bill',
          paymentMethod: paymentMethod || 'Cash',
          paymentNote: paymentNote || ''
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to create order');
      }
      dispatch(fetchDashboardData());
      return { productId, customerName, quantity, size, sizes, address, status, paidAmount, billingType, paymentMethod, paymentNote };
    } catch (e) {
      console.error('Failed to create customer order:', e);
      throw e;
    }
  }
);

export const updateOrderInDb = createAsyncThunk(
  'dashboard/updateOrderInDb',
  async ({ orderId, customerName, items, total, paidAmount, balanceAmount, paymentStatus, status, address, billingType, paymentMethod, paymentNote }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/orders/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          customerName,
          items,
          total,
          paidAmount,
          balanceAmount,
          paymentStatus,
          status,
          address,
          billingType,
          paymentMethod: paymentMethod || 'Cash',
          paymentNote: paymentNote || ''
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update order');
      }
      dispatch(fetchDashboardData());
      return { orderId, customerName, items, total, paidAmount, balanceAmount, paymentStatus, status, address, billingType, paymentMethod, paymentNote };
    } catch (e) {
      console.error('Failed to update order:', e);
      throw e;
    }
  }
);

export const fetchCustomerHistory = createAsyncThunk(
  'dashboard/fetchCustomerHistory',
  async (customerName, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/orders?customer=${encodeURIComponent(customerName)}`);
      if (!res.ok) throw new Error('Failed to fetch customer history');
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch customer history:', e);
      return rejectWithValue(e.message);
    }
  }
);

export const recordOrderPaymentInDb = createAsyncThunk(
  'dashboard/recordOrderPaymentInDb',
  async ({ orderId, customerName, paymentDate, amount, paymentMethod, note }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/orders/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, customerName, paymentDate, amount, paymentMethod, note }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to record payment installment');
      }
      dispatch(fetchDashboardData());
      return { orderId, customerName, paymentDate, amount, paymentMethod, note };
    } catch (e) {
      console.error('Failed to record payment installment:', e);
      throw e;
    }
  }
);

export const updateProductProfitMarginInDb = createAsyncThunk(
  'dashboard/updateProductProfitMarginInDb',
  async ({ productId, profitMargin, estProfitAmount, costPrice }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/products/profit-margin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, profitMargin, estProfitAmount, costPrice }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update profit margin');
      }
      dispatch(fetchDashboardData());
      return { productId, profitMargin, estProfitAmount, costPrice };
    } catch (e) {
      console.error('Failed to update profit margin:', e);
      throw e;
    }
  }
);

export const deleteOrderFromDb = createAsyncThunk(
  'dashboard/deleteOrderFromDb',
  async (orderId, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/orders?id=${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete order');
      }
      dispatch(fetchDashboardData());
      return orderId;
    } catch (e) {
      console.error('Failed to delete order:', e);
      throw e;
    }
  }
);

export const clearAllOrdersFromDb = createAsyncThunk(
  'dashboard/clearAllOrdersFromDb',
  async (_, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to clear orders');
      }
      dispatch(fetchDashboardData());
      return true;
    } catch (e) {
      console.error('Failed to clear orders:', e);
      throw e;
    }
  }
);


export const deleteTransactionFromDb = createAsyncThunk(
  'dashboard/deleteTransactionFromDb',
  async ({ txnId, restoreStock = true }, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/sales/transactions?id=${encodeURIComponent(txnId)}&restoreStock=${restoreStock}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete transaction');
      }
      dispatch(fetchDashboardData());
      return { txnId, restoreStock };
    } catch (e) {
      console.error('Failed to delete transaction:', e);
      throw e;
    }
  }
);

export const clearAllTransactionsFromDb = createAsyncThunk(
  'dashboard/clearAllTransactionsFromDb',
  async (_, { dispatch }) => {
    try {
      const res = await fetch(`${API_BASE}/sales/transactions?id=all`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to clear transactions');
      }
      dispatch(fetchDashboardData());
      return true;
    } catch (e) {
      console.error('Failed to clear transactions:', e);
      throw e;
    }
  }
);


const initialState = {
  activeTab: 'Dashboard',
  isSidebarOpen: false,
  theme: (typeof window !== 'undefined' && localStorage.getItem('theme')) || 'dark',
  timePeriod: 'Today',
  searchQuery: '',
  activeModal: null, // 'addProduct' | 'addStock' | 'updatePrice' | 'viewReports' | null
  selectedProductForDetails: null, // Selected product object for full details/timeline/size modal

  metrics: {
    totalProducts: 0,
    totalProductsGrowth: 0,
    newProductsToday: 0,
    totalInventory: 0,
    totalInventoryGrowth: 0,
    newInventoryUnits: 0,
    todaySales: 0,
    todaySalesGrowth: 0,
    yesterdaySales: 0,
    todayOrders: 0,
    todayOrdersGrowth: 0,
    yesterdayOrders: 0,
    todayProfit: 0,
    todayProfitGrowth: 0,
    yesterdayProfit: 0,
  },

  salesChart: [],

  topPerformingProducts: [],

  categoryPerformance: [],

  newlyListedProducts: [],

  recentProducts: [],

  marketMovement: [],

  lowStockAlerts: [],

  marketHighlights: {
    trending: [],
    newlyListed: [],
    declining: [],
  },

  orders: [],

  transactions: [],

  allProducts: [],

  backendStatus: 'checking', // 'connected' | 'offline' | 'checking'

  // Date-wise sales & stock history
  productSalesHistory: null,
  stockAdditions: [],
  selectedProductDetailsDate: '', // Specific date selected in product modal ('', 'YYYY-MM-DD', 'all')
  selectedGlobalDateFilter: '',   // Date filter selected in products table
};

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setTimePeriod: (state, action) => {
      state.timePeriod = action.payload;
      // Dynamically simulate time period shifts on the sales chart
      if (action.payload === 'Today') {
        state.salesChart = [
          { label: 'Mon', sales: 4.2, orders: 2.1 },
          { label: 'Tue', sales: 5.8, orders: 3.2 },
          { label: 'Wed', sales: 4.8, orders: 2.8 },
          { label: 'Thu', sales: 6.2, orders: 4.1 },
          { label: 'Fri', sales: 6.9, orders: 4.5 },
          { label: 'Sat', sales: 7.8, orders: 5.6 },
          { label: 'Sun', sales: 9.6, orders: 6.8 },
        ];
      } else if (action.payload === '7 Days') {
        state.salesChart = [
          { label: '12 Sep', sales: 3.8, orders: 1.9 },
          { label: '13 Sep', sales: 4.5, orders: 2.4 },
          { label: '14 Sep', sales: 5.2, orders: 3.1 },
          { label: '15 Sep', sales: 6.0, orders: 3.8 },
          { label: '16 Sep', sales: 6.8, orders: 4.2 },
          { label: '17 Sep', sales: 7.4, orders: 5.0 },
          { label: '18 Sep', sales: 9.2, orders: 6.4 },
        ];
      } else if (action.payload === '30 Days') {
        state.salesChart = [
          { label: 'W1', sales: 18.5, orders: 12.0 },
          { label: 'W2', sales: 24.2, orders: 15.6 },
          { label: 'W3', sales: 29.8, orders: 18.2 },
          { label: 'W4', sales: 35.4, orders: 22.8 },
        ];
      } else if (action.payload === '6 Months') {
        state.salesChart = [
          { label: 'Apr', sales: 42.0, orders: 28.0 },
          { label: 'May', sales: 54.5, orders: 34.0 },
          { label: 'Jun', sales: 49.2, orders: 31.0 },
          { label: 'Jul', sales: 65.0, orders: 42.0 },
          { label: 'Aug', sales: 78.4, orders: 51.2 },
          { label: 'Sep', sales: 88.6, orders: 59.0 },
        ];
      } else {
        state.salesChart = [
          { label: '2021', sales: 120, orders: 80 },
          { label: '2022', sales: 185, orders: 110 },
          { label: '2023', sales: 240, orders: 150 },
          { label: '2024', sales: 310, orders: 195 },
          { label: '2025', sales: 420, orders: 260 },
        ];
      }
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    openModal: (state, action) => {
      state.activeModal = action.payload;
    },
    closeModal: (state) => {
      state.activeModal = null;
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    openSidebar: (state) => {
      state.isSidebarOpen = true;
    },
    closeSidebar: (state) => {
      state.isSidebarOpen = false;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', state.theme);
      } catch (e) {}
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      try {
        localStorage.setItem('theme', state.theme);
      } catch (e) {}
    },
    addNewProduct: (state, action) => {
      const product = action.payload;
      state.metrics.totalProducts += 1;
      state.metrics.newProductsToday += 1;
      state.metrics.totalInventory += parseInt(product.stock || 0);
      
      const newEntry = {
        id: 'new-' + Date.now(),
        name: product.name,
        category: product.category || 'Electronics',
        price: parseFloat(product.price || 999),
        stock: parseInt(product.stock || 50),
        sales: 0,
        tag: 'Just Listed',
        icon: 'box',
      };
      state.newlyListedProducts.unshift(newEntry);
      state.recentProducts.unshift({
        id: newEntry.id,
        name: newEntry.name,
        category: newEntry.category,
        stock: newEntry.stock,
        todaySold: 0,
        status: 'Growing',
        trend: 10.0,
        icon: 'box',
      });
      state.activeModal = null;
    },
    addStockQuantity: (state, action) => {
      const { productName, quantity } = action.payload;
      const qty = parseInt(quantity || 0);
      state.metrics.totalInventory += qty;
      state.metrics.newInventoryUnits += qty;
      
      // Update in recent products if found
      const p = state.recentProducts.find(item => item.name.toLowerCase() === productName.toLowerCase());
      if (p) p.stock += qty;
      
      // Remove from low stock if replenished
      state.lowStockAlerts = state.lowStockAlerts.filter(item => item.name.toLowerCase() !== productName.toLowerCase());
      state.activeModal = null;
    },
    updateProductPrice: (state, action) => {
      const { productName, newPrice } = action.payload;
      const price = parseFloat(newPrice || 0);
      const nl = state.newlyListedProducts.find(item => item.name.toLowerCase() === productName.toLowerCase());
      if (nl) nl.price = price;
      state.activeModal = null;
    },
    deleteProduct: (state, action) => {
      const productId = action.payload;
      state.allProducts = state.allProducts.filter(p => p.id !== productId);
      state.recentProducts = state.recentProducts.filter(p => p.id !== productId);
      state.newlyListedProducts = state.newlyListedProducts.filter(p => p.id !== productId);
      state.topPerformingProducts = state.topPerformingProducts.filter(p => p.id !== productId);
      if (state.metrics.totalProducts > 0) state.metrics.totalProducts -= 1;
    },
    addNewCategory: (state, action) => {
      const { name, color, percentage, revenue, trendRate } = action.payload;
      state.categoryPerformance.push({
        id: Date.now(),
        category: name,
        name: name,
        percentage: parseInt(percentage || 10),
        revenue: revenue || '₹ 0.50L',
        trendRate: parseFloat(trendRate || 5.0),
        trend: parseFloat(trendRate || 5.0),
        color: color || '#3B82F6',
      });
      state.activeModal = null;
    },
    deleteCategory: (state, action) => {
      const target = action.payload;
      state.categoryPerformance = state.categoryPerformance.filter(
        c => String(c.id) !== String(target) && c.name !== target && c.category !== target
      );
    },
    openProductDetailsModal: (state, action) => {
      state.selectedProductForDetails = action.payload;
    },
    closeProductDetailsModal: (state) => {
      state.selectedProductForDetails = null;
      state.productSalesHistory = null;
    },
    setSelectedGlobalDateFilter: (state, action) => {
      state.selectedGlobalDateFilter = action.payload;
    },
    setSelectedProductDetailsDate: (state, action) => {
      state.selectedProductDetailsDate = action.payload;
    },
    clearProductSalesHistory: (state) => {
      state.productSalesHistory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.backendStatus = 'connected';
        if (action.payload.metrics) state.metrics = { ...state.metrics, ...action.payload.metrics };
        if (action.payload.sales && Array.isArray(action.payload.sales)) state.salesChart = action.payload.sales;
        if (action.payload.topProducts && Array.isArray(action.payload.topProducts)) state.topPerformingProducts = action.payload.topProducts;
        if (action.payload.categoryPerformance && Array.isArray(action.payload.categoryPerformance)) state.categoryPerformance = action.payload.categoryPerformance;
        if (action.payload.newlyListed && Array.isArray(action.payload.newlyListed)) state.newlyListedProducts = action.payload.newlyListed;
        if (action.payload.recentProducts && Array.isArray(action.payload.recentProducts)) state.recentProducts = action.payload.recentProducts;
        if (action.payload.marketMovement && Array.isArray(action.payload.marketMovement)) state.marketMovement = action.payload.marketMovement;
        if (action.payload.orders && Array.isArray(action.payload.orders)) state.orders = action.payload.orders;
        if (action.payload.transactions && Array.isArray(action.payload.transactions)) state.transactions = action.payload.transactions;
        if (action.payload.allProducts && Array.isArray(action.payload.allProducts)) {
          state.allProducts = action.payload.allProducts;
          state.recentProducts = action.payload.allProducts.slice(0, 8);
          // Keep active product in modal synchronized with fresh data
          if (state.selectedProductForDetails) {
            const updated = action.payload.allProducts.find(p => p.id === state.selectedProductForDetails.id);
            if (updated) {
              state.selectedProductForDetails = updated;
            }
          }
        }
        if (action.payload.lowStock && Array.isArray(action.payload.lowStock)) {
          state.lowStockAlerts = action.payload.lowStock.map((ls, idx) => ({
            id: ls.id || `ls-${idx}`,
            name: ls.name || ls.product,
            remaining: ls.remaining || ls.remainingUnits || 0,
            icon: ls.icon || 'box'
          }));
        }
        if (action.payload.highlights) {
          const h = action.payload.highlights;
          state.marketHighlights = {
            trending: h.trending || h.trendingNow || state.marketHighlights.trending || [],
            newlyListed: h.newlyListed || state.marketHighlights.newlyListed || [],
            declining: h.declining || state.marketHighlights.declining || [],
          };
        }
      })
      .addCase(fetchProductSalesHistory.fulfilled, (state, action) => {
        state.productSalesHistory = action.payload;
      })
      .addCase(fetchProductsWithDateFilter.fulfilled, (state, action) => {
        state.allProducts = action.payload;
        state.recentProducts = action.payload.slice(0, 8);
      })
      .addCase(addProductToDb.fulfilled, (state) => {
        state.activeModal = null;
      })
      .addCase(addStockToDb.fulfilled, (state) => {
        state.activeModal = null;
      })
      .addCase(updatePriceInDb.fulfilled, (state) => {
        state.activeModal = null;
      })
      .addCase(addCategoryToDb.fulfilled, (state) => {
        state.activeModal = null;
      })
      .addCase(deleteCategoryFromDb.fulfilled, (state, action) => {
        const target = action.payload;
        state.categoryPerformance = state.categoryPerformance.filter(
          c => String(c.id) !== String(target) && c.name !== target && c.category !== target
        );
      })
      .addCase(deleteProductFromDb.fulfilled, (state, action) => {
        const productId = action.payload;
        state.allProducts = state.allProducts.filter(p => p.id !== productId);
        state.recentProducts = state.recentProducts.filter(p => p.id !== productId);
        state.newlyListedProducts = state.newlyListedProducts.filter(p => p.id !== productId);
        state.topPerformingProducts = state.topPerformingProducts.filter(p => p.id !== productId);
      })
      .addCase(updateProductProfitMarginInDb.fulfilled, (state, action) => {
        const { productId, profitMargin, estProfitAmount, costPrice } = action.payload;
        const updateProd = (p) => {
          if (p && p.id === productId) {
            if (profitMargin !== undefined) p.profitMargin = profitMargin;
            if (estProfitAmount !== undefined) p.estProfitAmount = estProfitAmount;
            if (costPrice !== undefined) p.costPrice = costPrice;
          }
        };
        state.allProducts.forEach(updateProd);
        state.recentProducts.forEach(updateProd);
        if (state.selectedProductForDetails && state.selectedProductForDetails.id === productId) {
          updateProd(state.selectedProductForDetails);
        }
      })
      .addCase(fetchStockAdditions.fulfilled, (state, action) => {
        state.stockAdditions = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchDashboardData.rejected, (state) => {
        state.backendStatus = 'offline';
      });
  },
});

export const {
  setActiveTab,
  setTimePeriod,
  setSearchQuery,
  openModal,
  closeModal,
  addNewProduct,
  addStockQuantity,
  updateProductPrice,
  deleteProduct,
  addNewCategory,
  deleteCategory,
  openProductDetailsModal,
  closeProductDetailsModal,
  setSelectedGlobalDateFilter,
  setSelectedProductDetailsDate,
  clearProductSalesHistory,
  toggleSidebar,
  openSidebar,
  closeSidebar,
  toggleTheme,
  setTheme,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
