import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  closeProductDetailsModal, 
  recordProductSale, 
  updateSizeStockInDb, 
  addSizeToProductInDb,
  deleteSizeFromProductInDb,
  fetchProductSalesHistory,
  updateProductCategoryInDb,
  updateProductProfitMarginInDb,
  addStockToDb 
} from '../store/dashboardSlice';
import { getLocalDateString, getLocalYesterdayString } from '../utils/dateUtils';
import { 
  X, 
  Calendar, 
  Clock, 
  Package, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowRight, 
  Sparkles, 
  Save, 
  Tag, 
  History, 
  TrendingUp, 
  Filter, 
  TrendingDown, 
  ShieldCheck, 
  BarChart3, 
  Check, 
  Trash2,
  DollarSign
} from 'lucide-react';
import { ProductIcon } from './ProductIcon';

export const ProductDetailsModal = () => {
  const dispatch = useDispatch();
  const product = useSelector((state) => state.dashboard.selectedProductForDetails);
  const historyData = useSelector((state) => state.dashboard.productSalesHistory);
  const categoriesList = useSelector((state) => state.dashboard.categoryPerformance) || [];

  // Compute dates: Today & Yesterday in YYYY-MM-DD
  const todayYmd = getLocalDateString(new Date());
  const yesterdayYmd = getLocalYesterdayString();

  // Active date filter state: defaults to 'all' (All Dates)
  const [selectedDate, setSelectedDate] = useState('all');

  // Sales input states
  const [saleQuantity, setSaleQuantity] = useState('1');
  const [selectedSizeForSale, setSelectedSizeForSale] = useState('');
  const [saleDateInput, setSaleDateInput] = useState(todayYmd);
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [saleSuccessMessage, setSaleSuccessMessage] = useState('');

  // Size editing states: { [sizeName]: number }
  const [sizeStockEdits, setSizeStockEdits] = useState({});
  const [savingSize, setSavingSize] = useState('');
  const [sizeSuccessMessage, setSizeSuccessMessage] = useState('');

  // Add new size variant states
  const [showAddSizeForm, setShowAddSizeForm] = useState(false);
  const [newSizeName, setNewSizeName] = useState('');
  const [newSizeStock, setNewSizeStock] = useState('50');

  // Profit Margin and Est. Amount editing states (MUST be declared at top-level)
  const [marginInput, setMarginInput] = useState('25.0');
  const [estAmountInput, setEstAmountInput] = useState('0');
  const [isSavingMargin, setIsSavingMargin] = useState(false);
  const [marginSuccessMsg, setMarginSuccessMsg] = useState('');

  // Extra Stock Addition states (Recorded as separate records)
  const [showAddStockSection, setShowAddStockSection] = useState(false);
  const [extraStockQty, setExtraStockQty] = useState('30');
  const [extraStockSize, setExtraStockSize] = useState('All Sizes');
  const [extraStockDate, setExtraStockDate] = useState(todayYmd);
  const [extraStockNote, setExtraStockNote] = useState('Stock Replenishment');
  const [isSubmittingAddStock, setIsSubmittingAddStock] = useState(false);
  const [addStockSuccessMsg, setAddStockSuccessMsg] = useState('');

  // Per-size Extra Stock inputs & dynamic extra size additions
  const [extraStockSizesList, setExtraStockSizesList] = useState([]);
  const [extraStockSizeQtys, setExtraStockSizeQtys] = useState({});
  const [newExtraDetailSizeInput, setNewExtraDetailSizeInput] = useState('');

  useEffect(() => {
    if (product) {
      const existingSizes = Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes.map(s => s.name || s.size)
        : ['30', '32', '34', '36', '38', '40'];
      setExtraStockSizesList(existingSizes);
      setExtraStockSizeQtys({});
    }
  }, [product?.id, showAddStockSection]);

  const handleExtraStockSizeQtyChange = (sz, val) => {
    const updated = { ...extraStockSizeQtys, [sz]: val };
    setExtraStockSizeQtys(updated);
    const sum = Object.values(updated).reduce((acc, q) => acc + (parseInt(q) || 0), 0);
    if (sum > 0) {
      setExtraStockQty(String(sum));
      const breakdownStr = Object.entries(updated)
        .filter(([_, q]) => (parseInt(q) || 0) > 0)
        .map(([sName, q]) => `${sName}: ${q}`)
        .join(', ');
      setExtraStockSize(breakdownStr);
    }
  };

  const handleAddExtraDetailSize = () => {
    const trimmed = newExtraDetailSizeInput.trim().toUpperCase();
    if (trimmed && !extraStockSizesList.includes(trimmed)) {
      setExtraStockSizesList([...extraStockSizesList, trimmed]);
      setNewExtraDetailSizeInput('');
    }
  };

  // Synchronize when product changes: always open with 'all' (All Dates)
  useEffect(() => {
    if (product) {
      setSelectedDate('all');
      const m = product.profitMargin || 25.0;
      const amt = product.estProfitAmount || ((product.price || 0) * (m / 100));
      setMarginInput(String(m));
      setEstAmountInput(String(Number(amt).toFixed(2)));
    }
  }, [product?.id, product?.profitMargin, product?.estProfitAmount, product?.price]);

  // Fetch sales & stock history whenever product or selectedDate changes
  useEffect(() => {
    if (product?.id) {
      dispatch(fetchProductSalesHistory({ 
        productId: product.id, 
        date: selectedDate === 'all' ? 'all' : (selectedDate || todayYmd) 
      }));
    }
  }, [product?.id, selectedDate, dispatch, todayYmd]);

  if (!product) return null;

  const initialStock = product.initialStock || ((product.stock || 0) + (product.todaySold || 0));
  const currentStock = product.stock || 0;
  const todaySold = product.todaySold || 0;
  const revenue = product.revenue || 0;
  const price = product.price || 0;
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];

  // Calculate percentage of remaining stock
  const remainingPct = initialStock > 0 ? Math.round((currentStock / initialStock) * 100) : 0;
  const soldPct = initialStock > 0 ? Math.round((todaySold / initialStock) * 100) : 0;

  // Format today's date
  const now = new Date();
  const currentDateStr = now.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  }) + ', ' + now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  });

  const listedDateStr = product.createdAt || '12 Sep 2026, 10:00 AM';

  // Values resolved for the selected date
  const isAllTime = selectedDate === 'all';
  const isYesterday = selectedDate === yesterdayYmd;
  const isToday = selectedDate === todayYmd;

  const dateStockBalance = isAllTime 
    ? currentStock 
    : (historyData?.stockAsOfDate ?? currentStock);

  const dateUnitsSold = isAllTime 
    ? (historyData?.soldOnDate ?? todaySold) 
    : (historyData?.soldOnDate ?? 0);

  const dateRevenue = (historyData?.revenueOnDate !== undefined && historyData?.revenueOnDate !== null)
    ? historyData.revenueOnDate 
    : revenue;

  const dateOpeningStock = isAllTime
    ? initialStock
    : (historyData?.stockStartOfDate ?? (dateStockBalance + dateUnitsSold));

  // Handle Recording a Sale
  const handleRecordSale = async (e) => {
    e.preventDefault();
    const qty = parseInt(saleQuantity || 0);
    if (qty <= 0) return;
    if (qty > currentStock) {
      alert(`Cannot sell ${qty} units. Only ${currentStock} units available in stock!`);
      return;
    }

    setIsSubmittingSale(true);
    setSaleSuccessMessage('');
    try {
      await dispatch(recordProductSale({
        productId: product.id,
        quantity: qty,
        size: selectedSizeForSale || (sizes[0]?.name || ''),
        saleDate: saleDateInput || todayYmd
      })).unwrap();
      
      const targetDateName = (saleDateInput === todayYmd) 
        ? 'today' 
        : (saleDateInput === yesterdayYmd) 
        ? 'yesterday' 
        : `on ${saleDateInput}`;

      setSaleSuccessMessage(`Successfully recorded ${qty} unit(s) sold ${targetDateName}! Stock deducted in PostgreSQL.`);
      setSaleQuantity('1');
      setTimeout(() => setSaleSuccessMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to record sale');
    } finally {
      setIsSubmittingSale(false);
    }
  };

  // Handle Individual Size Stock Update
  const handleSaveSizeStock = async (sizeName) => {
    const newStockVal = sizeStockEdits[sizeName] !== undefined 
      ? parseInt(sizeStockEdits[sizeName]) 
      : sizes.find(s => s.name === sizeName)?.stock || 0;

    if (newStockVal < 0) return;

    setSavingSize(sizeName);
    setSizeSuccessMessage('');
    try {
      await dispatch(updateSizeStockInDb({
        productId: product.id,
        size: sizeName,
        stock: newStockVal
      })).unwrap();

      setSizeSuccessMessage(`Stock for size "${sizeName}" updated to ${newStockVal} units!`);
      setTimeout(() => setSizeSuccessMessage(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to update size stock');
    } finally {
      setSavingSize('');
    }
  };

  // Handle Adding New Size Variant
  const handleAddSizeVariant = async (e) => {
    e.preventDefault();
    if (!newSizeName.trim()) return;
    const stockVal = parseInt(newSizeStock || 0);

    try {
      await dispatch(addSizeToProductInDb({
        productId: product.id,
        size: newSizeName.trim().toUpperCase(),
        stock: stockVal
      })).unwrap();

      setNewSizeName('');
      setNewSizeStock('50');
      setShowAddSizeForm(false);
      setSizeSuccessMessage(`Added size "${newSizeName.trim().toUpperCase()}" with ${stockVal} units!`);
      setTimeout(() => setSizeSuccessMessage(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to add size');
    }
  };

  // Handle Deleting Size Variant
  const handleDeleteSize = async (sizeName, sizeId) => {
    if (!product?.id) return;
    if (window.confirm(`Are you sure you want to delete size variant "${sizeName}"? This will remove this size and recalculate total product stock.`)) {
      try {
        await dispatch(deleteSizeFromProductInDb({
          productId: product.id,
          size: sizeName,
          sizeId: sizeId
        })).unwrap();
        setSizeSuccessMessage(`Size variant "${sizeName}" deleted successfully!`);
        setTimeout(() => setSizeSuccessMessage(''), 4000);
      } catch (err) {
        alert(err.message || 'Failed to delete size variant');
      }
    }
  };

  // Handle Adding Extra Stock (Saved as a separate inward record)
  const handleAddExtraStock = async (e) => {
    e.preventDefault();
    const qty = parseInt(extraStockQty || 0);
    if (qty <= 0) return;
    setIsSubmittingAddStock(true);
    try {
      await dispatch(addStockToDb({
        productId: product.id,
        productName: product.name,
        quantity: qty,
        sizeBreakdown: extraStockSize,
        additionDate: extraStockDate || todayYmd,
        supplier: 'Store Replenishment',
        note: extraStockNote || 'Extra Stock Inward'
      })).unwrap();

      setAddStockSuccessMsg(`Successfully added +${qty} units! Recorded as a separate inward event.`);
      setTimeout(() => setAddStockSuccessMsg(''), 4000);
      setShowAddStockSection(false);
      setExtraStockSizeQtys({});

      // Refresh product sales & stock history
      dispatch(fetchProductSalesHistory({ 
        productId: product.id, 
        date: selectedDate === 'all' ? 'all' : (selectedDate || todayYmd) 
      }));
    } catch (err) {
      alert(err.message || 'Failed to add stock');
    } finally {
      setIsSubmittingAddStock(false);
    }
  };

  const handleMarginChange = (val) => {
    setMarginInput(val);
    const m = parseFloat(val) || 0;
    if (product?.price) {
      setEstAmountInput((product.price * (m / 100)).toFixed(2));
    }
  };

  const handleEstAmountChange = (val) => {
    setEstAmountInput(val);
    const amt = parseFloat(val) || 0;
    if (product?.price && product.price > 0) {
      setMarginInput(((amt / product.price) * 100).toFixed(1));
    }
  };

  const handleSaveProfitMargin = async (e) => {
    e?.preventDefault();
    if (!product?.id) return;
    const m = parseFloat(marginInput) || 25.0;
    const amt = parseFloat(estAmountInput) || (product.price * (m / 100));
    const cost = Math.max(0, (product.price || 0) - amt);

    try {
      setIsSavingMargin(true);
      await dispatch(updateProductProfitMarginInDb({
        productId: product.id,
        profitMargin: m,
        estProfitAmount: amt,
        costPrice: cost
      })).unwrap();

      setMarginSuccessMsg(`Est. Profit set to ${m}% (₹${Number(amt).toFixed(2)}/unit) successfully!`);
      setTimeout(() => setMarginSuccessMsg(''), 4000);
      dispatch(fetchProductSalesHistory({
        productId: product.id,
        date: selectedDate === 'all' ? 'all' : (selectedDate || todayYmd)
      }));
    } catch (err) {
      alert('Failed to save profit margin: ' + (err.message || err));
    } finally {
      setIsSavingMargin(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2 sm:p-4 md:p-6 overflow-y-auto">
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl w-full max-w-4xl shadow-2xl relative my-auto max-h-[96vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="p-3.5 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-[#131F37]">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20">
              <ProductIcon type={product.icon || product.name} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">{product.name}</h2>
                <div className="flex items-center gap-1 bg-[#0B1120] border border-blue-500/30 rounded px-1.5 py-0.5" title="Change category">
                  <span className="text-[10px] text-slate-400 font-medium">Cat:</span>
                  <select
                    value={product.category || 'General'}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      dispatch(updateProductCategoryInDb({
                        productId: product.id,
                        productName: product.name,
                        category: newCat
                      }));
                    }}
                    className="bg-transparent text-blue-400 text-[10px] font-bold focus:outline-none cursor-pointer"
                  >
                    {categoriesList.length === 0 ? (
                      <option value={product.category || 'General'}>{product.category || 'General'}</option>
                    ) : (
                      categoriesList.map(c => {
                        const val = c.name || c.category;
                        return <option key={c.id || val} value={val} className="bg-[#10192E] text-white">{val}</option>;
                      })
                    )}
                  </select>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {product.status || 'Active'}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
                <span>Product ID: <strong className="text-slate-300 font-mono">{product.id}</strong></span>
                <span>•</span>
                <span>Unit Price: <strong className="text-emerald-400 font-bold">₹ {Number(price).toLocaleString('en-IN')}</strong></span>
                <span>•</span>
                <span>Current Stock: <strong className="text-white font-bold">{currentStock}</strong></span>
                <span>•</span>
                <span>Est. Margin: <strong className="text-emerald-400 font-bold">{product.profitMargin || 25}% (₹{Number(product.estProfitAmount || (price * (product.profitMargin || 25)/100)).toFixed(0)}/unit)</strong></span>
              </div>
            </div>
          </div>

          <button
            onClick={() => dispatch(closeProductDetailsModal())}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-300">

          {/* 1. Date Filter & Historical Ledger Toolbar */}
          <div className="bg-[#111C33] border border-blue-500/30 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Date-Wise Stock &amp; Sales Filter</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    {isAllTime 
                      ? 'All Time Activity' 
                      : isYesterday 
                      ? 'Yesterday ' 
                      : isToday 
                      ? 'Today' 
                      : (historyData?.targetDateLabel || selectedDate)}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Choose any date to see how much stock was there up to that date and how much sold on that day.
                </div>
              </div>
            </div>

            {/* Date Selection Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDate(todayYmd)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedDate === todayYmd
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate(yesterdayYmd)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedDate === yesterdayYmd
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                Yesterday
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedDate === 'all'
                    ? 'bg-blue-600 text-white shadow-sm font-bold'
                    : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                All Dates
              </button>

              <div className="flex items-center gap-1.5 bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1">
                <span className="text-[10px] text-slate-400 font-medium">Custom Date:</span>
                <input
                  type="date"
                  value={selectedDate === 'all' ? '' : selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* 2. Date-Specific Inspection Cards: Stock As Of Date & Sold On Date */}
          <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-white">
                  Metrics As Of: {isAllTime ? 'All Time' : (historyData?.targetDateLabel || selectedDate)}
                  {isToday && <span className="ml-1.5 text-emerald-400 font-medium">(Today)</span>}
                  {isYesterday && <span className="ml-1.5 text-amber-400 font-medium">(Yesterday)</span>}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Unit Price: <strong className="text-emerald-400 font-bold">₹ {Number(price).toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {/* 4 Metric Cards for Selected Date */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Stock as of this date */}
              <div className="bg-[#10192E] border border-blue-500/30 p-3.5 rounded-xl">
                <div className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider">
                  Stock Balance As Of Date
                </div>
                <div className="text-xl font-extrabold text-white mt-1">
                  {dateStockBalance}
                  <span className="text-xs font-normal text-slate-400 ml-1">units</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  {isYesterday ? 'Yesterday stock' : 'Remaining balance on this date'}
                </div>
              </div>

              {/* Sold on this date */}
              <div className="bg-[#10192E] border border-rose-500/30 p-3.5 rounded-xl">
                <div className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider">
                  Units Sold On Date
                </div>
                <div className="text-xl font-extrabold text-rose-400 mt-1">
                  {dateUnitsSold > 0 ? `-${dateUnitsSold}` : '0'}
                  <span className="text-xs font-normal text-slate-400 ml-1">units</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  {isYesterday ? 'Yesterday sales' : 'Units sold on this date'}
                </div>
              </div>

              {/* Revenue on this date */}
              <div className="bg-[#10192E] border border-emerald-500/30 p-3.5 rounded-xl">
                <div className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                  <span>{isAllTime ? 'Total Revenue (Excl. GST)' : 'Revenue On Date (Excl. GST)'}</span>
                  <span className="text-[9px] bg-emerald-500/15 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30 font-bold">
                    Net (Without GST)
                  </span>
                </div>
                <div className="text-xl font-extrabold text-emerald-400 mt-1">
                  ₹ {Number(dateRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between border-t border-emerald-500/20 pt-1">
                  <span className="text-emerald-300/80">Est. Profit ({product.profitMargin || 25}%):</span>
                  <span className="font-bold text-emerald-300">
                    ₹ {((Number(dateRevenue) * (product.profitMargin || 25)) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Opening Stock on date */}
              <div className="bg-[#10192E] border border-slate-800 p-3.5 rounded-xl">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Opening Stock
                </div>
                <div className="text-xl font-extrabold text-white mt-1">
                  {dateOpeningStock}
                  <span className="text-xs font-normal text-slate-400 ml-1">units</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Stock before sales on date
                </div>
              </div>
            </div>

            {/* Estimated Profit Margin & Amount Configuration Card */}
            <div className="bg-[#111C33] border border-emerald-500/30 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">Estimated Profit Amount &amp; Margin Settings</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                    Custom per Product
                  </span>
                </div>
                {marginSuccessMsg && (
                  <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1 animate-in fade-in">
                    <Check className="w-3.5 h-3.5" />
                    <span>{marginSuccessMsg}</span>
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-400">
                Neengaley intha product-ku Estimated Profit Margin % or Est. Profit Amount (₹/unit) customize panni PostgreSQL-la save pannikalam:
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Margin % */}
                <div className="flex items-center gap-1.5 bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400 font-medium">Est. Margin:</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="100"
                    value={marginInput}
                    onChange={(e) => handleMarginChange(e.target.value)}
                    className="w-16 bg-[#10192E] border border-slate-600 rounded px-2 py-0.5 text-xs text-emerald-400 font-bold text-center outline-none focus:border-emerald-500"
                  />
                  <span className="text-xs font-bold text-emerald-400">%</span>
                </div>

                {/* Est Amount ₹ per unit */}
                <div className="flex items-center gap-1.5 bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400 font-medium">Est. Profit / Unit:</span>
                  <span className="text-xs font-bold text-emerald-400">₹</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={estAmountInput}
                    onChange={(e) => handleEstAmountChange(e.target.value)}
                    className="w-20 bg-[#10192E] border border-slate-600 rounded px-2 py-0.5 text-xs text-emerald-400 font-bold text-center outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1">
                  {[15, 20, 25, 30, 35, 40].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleMarginChange(String(pct))}
                      className={`px-2 py-1 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                        parseFloat(marginInput) === pct
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-[#0B1120] text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>

                {/* Save Button */}
                <button
                  type="button"
                  onClick={handleSaveProfitMargin}
                  disabled={isSavingMargin}
                  className="ml-auto px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isSavingMargin ? 'Saving...' : 'Save Est. Profit'}</span>
                </button>
              </div>
            </div>

            {/* Size-Wise Breakdown on this selected date */}
            <div className="p-3.5 bg-[#131F37] border border-slate-800 rounded-lg">
              <div className="text-[11px] font-semibold text-slate-300 mb-2.5 flex items-center justify-between">
                <span>Size-Wise Sales on {isAllTime ? 'All Dates' : (historyData?.targetDateLabel || selectedDate)}:</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {(historyData?.sizeBreakdown || []).length} size variant(s) recorded
                </span>
              </div>

              {(!historyData?.sizeBreakdown || historyData.sizeBreakdown.length === 0) ? (
                <div className="text-[11px] text-slate-500 py-1.5 italic">
                  No size-wise sales recorded on this date.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {historyData.sizeBreakdown.map((sb, idx) => (
                    <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B1120] border border-slate-700">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold font-mono text-[11px]">
                        Size {sb.size}
                      </span>
                      <span className="text-rose-400 font-bold text-xs">
                        {sb.sold} sold
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-emerald-400 font-semibold text-[11px]">
                        ₹ {Number(sb.revenue || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Detailed Transaction Logs on this Date */}
            {historyData?.historyLogs && historyData.historyLogs.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Detailed Sales Audit Ledger ({historyData.historyLogs.length} transaction{historyData.historyLogs.length > 1 ? 's' : ''})</span>
                  <span className="text-[10px] text-slate-400">Time-stamped stock snapshot audit</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800 text-[10px] font-medium uppercase">
                        <th className="pb-2">Time / Date</th>
                        <th className="pb-2">Size</th>
                        <th className="pb-2 text-center">Qty Sold</th>
                        <th className="pb-2 text-right">Unit Price</th>
                        <th className="pb-2 text-right">Total Amount</th>
                        <th className="pb-2 text-center">Stock Snapshot</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {historyData.historyLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-2 text-slate-300 font-mono text-[11px]">{log.time}</td>
                          <td className="py-2">
                            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-bold font-mono text-[10px]">
                              {log.sizeName}
                            </span>
                          </td>
                          <td className="py-2 text-center text-rose-400 font-bold">-{log.quantity}</td>
                          <td className="py-2 text-right text-slate-300">₹ {Number(log.unitPrice).toLocaleString('en-IN')}</td>
                          <td className="py-2 text-right text-emerald-400 font-semibold">₹ {Number(log.totalAmount).toLocaleString('en-IN')}</td>
                          <td className="py-2 text-center text-slate-400 text-[11px]">
                            <span className="text-slate-500">{log.stockBefore}</span>
                            <span className="mx-1 text-slate-600">→</span>
                            <span className="text-emerald-400 font-bold">{log.stockAfter}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Detailed Stock Additions / Inward Replenishments (Separate Records Tracking) */}
            <div className="space-y-3 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5" />
                  <span>Stock Additions &amp; Inward Ledger ({historyData?.stockAdditions?.length || 0} separate record{historyData?.stockAdditions?.length === 1 ? '' : 's'})</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddStockSection(!showAddStockSection)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 text-[11px] font-semibold transition-all cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddStockSection ? 'Cancel Addition' : '+ Add Extra Stock'}</span>
                </button>
              </div>

              {addStockSuccessMsg && (
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{addStockSuccessMsg}</span>
                </div>
              )}

              {/* Inline Form to Add Extra Stock */}
              {showAddStockSection && (
                <form onSubmit={handleAddExtraStock} className="p-3.5 bg-[#131F37] border border-emerald-500/30 rounded-xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span>Record New Stock Inward Batch</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      Live Inward &amp; Size Inventory Update
                    </span>
                  </div>

                  {/* Size-wise stock addition breakdown */}
                  <div className="bg-[#0B1120] border border-emerald-500/20 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Enter Extra Stock per Size</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        Auto-calculates Units to Add
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Intha intha size-ku evalo extra units inward aagutho enter pannunga. Units to Add auto-sum aagum:
                    </div>

                    {/* Size list inputs */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {extraStockSizesList.map((sz) => {
                        const existingSizeObj = sizes.find(s => (s.name || s.size) === sz);
                        const curStock = existingSizeObj ? existingSizeObj.stock : 0;
                        return (
                          <div key={sz} className="bg-[#10192E] border border-slate-700 rounded-lg p-2 focus-within:border-emerald-500 transition-colors">
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="font-bold text-white">Size {sz}</span>
                              <span className="text-[10px] text-slate-400">Stock: {curStock}</span>
                            </div>
                            <div className="flex items-center gap-1 mt-1.5 pt-1.5 border-t border-slate-800">
                              <span className="text-xs text-emerald-400 font-bold">+</span>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={extraStockSizeQtys[sz] !== undefined ? extraStockSizeQtys[sz] : ''}
                                onChange={(e) => handleExtraStockSizeQtyChange(sz, e.target.value)}
                                className="w-full bg-[#0B1120] border border-slate-700/80 rounded px-2 py-0.5 text-xs text-white font-bold text-center outline-none focus:border-emerald-400"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Extra Size Variant on the fly */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                      <input
                        type="text"
                        placeholder="+ Add Extra Size variant (e.g. 42, 44, XXL)"
                        value={newExtraDetailSizeInput}
                        onChange={(e) => setNewExtraDetailSizeInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddExtraDetailSize();
                          }
                        }}
                        className="flex-1 bg-[#10192E] border border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={handleAddExtraDetailSize}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Size</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] text-slate-300 font-semibold">Units to Add</label>
                        <span className="text-[10px] text-emerald-400 font-medium">Auto-summed</span>
                      </div>
                      <input
                        type="number"
                        min="1"
                        required
                        value={extraStockQty}
                        onChange={(e) => setExtraStockQty(e.target.value)}
                        className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-emerald-500"
                        placeholder="e.g. 30"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-300 font-semibold mb-1">Addition Date</label>
                      <input
                        type="date"
                        required
                        value={extraStockDate}
                        onChange={(e) => setExtraStockDate(e.target.value)}
                        className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-300 font-semibold mb-1">Size Breakdown (Audited)</label>
                      <input
                        type="text"
                        value={extraStockSize}
                        onChange={(e) => setExtraStockSize(e.target.value)}
                        placeholder="e.g. All Sizes or 34: 10, 36: 20"
                        className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-300 font-semibold mb-1">Batch Note / Source</label>
                    <input
                      type="text"
                      value={extraStockNote}
                      onChange={(e) => setExtraStockNote(e.target.value)}
                      placeholder="e.g. Factory delivery batch, extra stock from main warehouse"
                      className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={isSubmittingAddStock}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-semibold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                    >
                      {isSubmittingAddStock ? 'Saving Record...' : 'Confirm & Save Stock Addition'}
                    </button>
                  </div>
                </form>
              )}

              {/* Table of Separate Stock Additions */}
              {(!historyData?.stockAdditions || historyData.stockAdditions.length === 0) ? (
                <div className="text-[11px] text-slate-500 italic py-1">
                  No stock addition records found on this date. Click "+ Add Extra Stock" above to record a new batch.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800 text-[10px] font-medium uppercase">
                        <th className="pb-2">Time / Date</th>
                        <th className="pb-2 text-center">Qty Added</th>
                        <th className="pb-2">Size Breakdown</th>
                        <th className="pb-2 text-center">Stock Change</th>
                        <th className="pb-2">Batch / Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {historyData.stockAdditions.map((add) => (
                        <tr key={add.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-2 text-slate-300 font-mono text-[11px]">{add.time}</td>
                          <td className="py-2 text-center">
                            <span className="px-2 py-0.5 rounded font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 text-xs">
                              +{add.quantity}
                            </span>
                          </td>
                          <td className="py-2 text-slate-300 font-medium">
                            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono text-[10px]">
                              {add.sizeBreakdown || 'All Sizes'}
                            </span>
                          </td>
                          <td className="py-2 text-center text-slate-400 text-[11px]">
                            <span className="text-slate-500">{add.stockBefore}</span>
                            <span className="mx-1 text-slate-600">→</span>
                            <span className="text-blue-400 font-bold">{add.stockAfter}</span>
                          </td>
                          <td className="py-2 text-slate-400 text-[11px]">
                            <span className="text-slate-300 font-medium">{add.supplier}</span>
                            {add.note && <div className="text-[10px] text-slate-500">{add.note}</div>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* 3. Lifecycle Timeline (From Listed Date to Current Date) */}
          <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                <Clock className="w-4 h-4" />
                <span>Product Market Lifecycle &amp; Timeline</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Tracked from first listed date to today
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center relative">
              {/* Start: First Added Date */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0 text-blue-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">First Listed / Added Date</div>
                  <div className="text-xs font-bold text-white mt-0.5">{listedDateStr}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Initial Units Stocked: {initialStock}</div>
                </div>
              </div>

              {/* End: Current Date */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/60 border border-emerald-500/30">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Current Market Status (Today)</div>
                  <div className="text-xs font-bold text-white mt-0.5">{currentDateStr}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Remaining Units Available: <strong className="text-emerald-400">{currentStock}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Visual Stock Consumption Bar */}
          <div className="bg-[#0B1120] border border-slate-800 p-3.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Inventory Consumption (Sold vs Remaining)</span>
              <span className="font-semibold text-slate-400">
                {currentStock} units remaining out of {initialStock}
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden flex">
              <div 
                className="bg-emerald-500 h-full transition-all duration-500" 
                style={{ width: `${remainingPct}%` }}
                title={`Remaining: ${currentStock} (${remainingPct}%)`}
              />
              <div 
                className="bg-rose-500/80 h-full transition-all duration-500" 
                style={{ width: `${soldPct}%` }}
                title={`Sold: ${todaySold} (${soldPct}%)`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                <span>Available: {currentStock}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>
                <span>Sold: {todaySold}</span>
              </span>
            </div>
          </div>

          {/* 5. Manual Sales Entry Panel (With Sale Date Picker) */}
          <div className="bg-[#111C33] border border-blue-500/30 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
                <ShoppingCart className="w-4 h-4" />
                <span>Record Sale (Manual Input with Date &amp; Stock Deduction)</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Decrements stock &amp; logs historical date live
              </span>
            </div>

            {saleSuccessMessage && (
              <div className="mb-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{saleSuccessMessage}</span>
              </div>
            )}

            <form onSubmit={handleRecordSale} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Sale Date
                </label>
                <input
                  type="date"
                  required
                  value={saleDateInput}
                  onChange={(e) => setSaleDateInput(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Units Sold
                </label>
                <input
                  type="number"
                  min="1"
                  max={currentStock}
                  required
                  value={saleQuantity}
                  onChange={(e) => setSaleQuantity(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  placeholder="Count (e.g. 5)"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Size Variant
                </label>
                <select
                  value={selectedSizeForSale}
                  onChange={(e) => setSelectedSizeForSale(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {sizes.length === 0 ? (
                    <option value="">General (All Sizes)</option>
                  ) : (
                    sizes.map((s) => (
                      <option key={s.id || s.name} value={s.name || s.size}>
                        Size {s.name || s.size} (Stock: {s.stock})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={isSubmittingSale || currentStock <= 0}
                  className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-semibold text-xs shadow-md shadow-blue-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Minus className="w-4 h-4" />
                  <span>{isSubmittingSale ? 'Processing...' : 'Record Sale & Deduct'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* 6. Size-Wise Stock Breakdown & Individual Size Updates */}
          <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                <Layers className="w-4 h-4" />
                <span>Size-Wise Stock Breakdown &amp; Individual Size Updates</span>
              </div>

              <button
                type="button"
                onClick={() => setShowAddSizeForm(!showAddSizeForm)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[11px] font-semibold border border-amber-500/30 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>{showAddSizeForm ? 'Cancel' : '+ Add New Size'}</span>
              </button>
            </div>

            {sizeSuccessMessage && (
              <div className="mb-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{sizeSuccessMessage}</span>
              </div>
            )}

            {/* Inline Form to Add New Size */}
            {showAddSizeForm && (
              <form onSubmit={handleAddSizeVariant} className="mb-4 p-3 bg-[#131F37] rounded-lg border border-amber-500/20 flex flex-wrap items-end gap-3 animate-in fade-in">
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-[10px] text-slate-300 font-semibold mb-1">New Size Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. XXL, UK 11"
                    value={newSizeName}
                    onChange={(e) => setNewSizeName(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="flex-1 min-w-[100px]">
                  <label className="block text-[10px] text-slate-300 font-semibold mb-1">Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newSizeStock}
                    onChange={(e) => setNewSizeStock(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Save Size Variant
                </button>
              </form>
            )}

            {/* Table of Sizes */}
            {sizes.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No size breakdown configured. Click "+ Add New Size" to split stock by size.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800 font-medium">
                      <th className="pb-2">Size Variant</th>
                      <th className="pb-2 text-center">Available Stock</th>
                      <th className="pb-2 text-center">Units Sold</th>
                      <th className="pb-2 text-center">Status</th>
                      <th className="pb-2 text-right">Update Stock</th>
                      <th className="pb-2 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {sizes.map((s, idx) => {
                      const sName = s.name || s.size;
                      const editedStock = sizeStockEdits[sName] !== undefined 
                        ? sizeStockEdits[sName] 
                        : s.stock;

                      return (
                        <tr key={s.id || idx} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-2.5">
                            <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-bold font-mono">
                              {sName}
                            </span>
                          </td>

                          {/* Available Stock with +/- Controls */}
                          <td className="py-2.5 text-center">
                            <div className="inline-flex items-center gap-1.5 bg-[#15233e] border border-slate-700 rounded-lg p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const currentVal = parseInt(editedStock || 0);
                                  if (currentVal > 0) {
                                    setSizeStockEdits({ ...sizeStockEdits, [sName]: currentVal - 1 });
                                  }
                                }}
                                className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              
                              <input
                                type="number"
                                min="0"
                                value={editedStock}
                                onChange={(e) => setSizeStockEdits({ ...sizeStockEdits, [sName]: parseInt(e.target.value || 0) })}
                                className="w-14 text-center bg-transparent text-white font-bold text-xs focus:outline-none"
                              />

                              <button
                                type="button"
                                onClick={() => {
                                  const currentVal = parseInt(editedStock || 0);
                                  setSizeStockEdits({ ...sizeStockEdits, [sName]: currentVal + 1 });
                                }}
                                className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>

                          <td className="py-2.5 text-center text-slate-400 font-medium">
                            {s.sold || 0}
                          </td>

                          <td className="py-2.5 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              s.stock <= 0 
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                : s.stock < 20
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {s.stock <= 0 ? 'Out of Stock' : s.stock < 20 ? 'Low Stock' : 'In Stock'}
                            </span>
                          </td>

                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              disabled={savingSize === sName}
                              onClick={() => handleSaveSizeStock(sName)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-semibold text-[11px] shadow-sm transition-all cursor-pointer"
                            >
                              <Save className="w-3 h-3" />
                              <span>{savingSize === sName ? 'Saving...' : 'Save Stock'}</span>
                            </button>
                          </td>

                          <td className="py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteSize(sName, s.id)}
                              title={`Delete size variant ${sName}`}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#131F37] flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Daily logs and stock history are permanently synced with PostgreSQL <strong className="text-white">product_sales_history</strong>
          </span>
          <button
            onClick={() => dispatch(closeProductDetailsModal())}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );
};
