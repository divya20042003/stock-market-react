import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  closeModal, 
  addNewProduct, 
  addStockQuantity, 
  updateProductPrice,
  addProductToDb,
  addStockToDb,
  updatePriceInDb,
  addCategoryToDb,
  deleteCategoryFromDb,
  addNewCategory,
  deleteCategory
} from '../store/dashboardSlice';
import { X, Plus, Package, Tag, FileText, CheckCircle2, Layers, Trash2 } from 'lucide-react';
import { getLocalDateString } from '../utils/dateUtils';

export const Modals = () => {
  const dispatch = useDispatch();
  const activeModal = useSelector((state) => state.dashboard.activeModal);
  const recentProducts = useSelector((state) => state.dashboard.recentProducts);
  const allProducts = useSelector((state) => state.dashboard.allProducts) || [];
  const categoriesList = useSelector((state) => state.dashboard.categoryPerformance) || [];
  const productsList = (allProducts && allProducts.length > 0) ? allProducts : recentProducts;

  // Form states
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(recentProducts[0]?.name || '');
  const [quantityToAdd, setQuantityToAdd] = useState('50');
  const [stockAdditionDate, setStockAdditionDate] = useState(getLocalDateString(new Date()));
  const [stockSizeBreakdown, setStockSizeBreakdown] = useState('All Sizes');
  const [stockSupplier, setStockSupplier] = useState('Main Warehouse / Factory');
  const [stockNote, setStockNote] = useState('Stock Replenishment');
  const [updatedPrice, setUpdatedPrice] = useState('1999');

  // Category Form states
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');
  const [newCatPercent, setNewCatPercent] = useState('10');

  // Size helper for default suggestions based on category
  const getDefaultSizesForCategory = (cat) => {
    const c = (cat || '').toUpperCase();
    if (c.includes('BRA') || c.includes('INNER') || c.includes('LINGERIE')) {
      return ['30', '32', '34', '36', '38', '40'];
    }
    if (c.includes('SHIRT') || c.includes('TSHIRT') || c.includes('DRESS') || c.includes('CLOTH') || c.includes('APPAREL') || c.includes('FASHION')) {
      return ['S', 'M', 'L', 'XL', 'XXL'];
    }
    if (c.includes('FOOTWEAR') || c.includes('SHOE')) {
      return ['6', '7', '8', '9', '10'];
    }
    return ['30', '32', '34', '36', '38', '40'];
  };

  // Add Product Size Breakdown states
  const [productSizesList, setProductSizesList] = useState(['30', '32', '34', '36', '38', '40']);
  const [productSizeQtys, setProductSizeQtys] = useState({});
  const [newCustomSizeInput, setNewCustomSizeInput] = useState('');

  // Add Stock Size Breakdown states
  const currentRestockProduct = productsList.find(p => p.name === selectedProduct || p.id === selectedProduct) || productsList[0];
  const [restockSizesList, setRestockSizesList] = useState([]);
  const [restockSizeQtys, setRestockSizeQtys] = useState({});
  const [newExtraRestockSizeInput, setNewExtraRestockSizeInput] = useState('');

  // Update product sizes list when category changes
  useEffect(() => {
    const defaultSizes = getDefaultSizesForCategory(category);
    setProductSizesList(defaultSizes);
    setProductSizeQtys({});
  }, [category]);

  // Synchronize restock sizes list when selectedProduct or activeModal changes
  useEffect(() => {
    if (currentRestockProduct) {
      const existingSizes = Array.isArray(currentRestockProduct.sizes) && currentRestockProduct.sizes.length > 0
        ? currentRestockProduct.sizes.map(s => s.name || s.size)
        : getDefaultSizesForCategory(currentRestockProduct.category);
      setRestockSizesList(existingSizes);
      setRestockSizeQtys({});
    }
  }, [selectedProduct, currentRestockProduct?.id, activeModal]);

  const handleProductSizeQtyChange = (sz, val) => {
    const updated = { ...productSizeQtys, [sz]: val };
    setProductSizeQtys(updated);
    const sum = Object.values(updated).reduce((acc, q) => acc + (parseInt(q) || 0), 0);
    if (sum > 0) {
      setStock(String(sum));
    }
  };

  const handleAddCustomSizeToProduct = () => {
    const trimmed = newCustomSizeInput.trim().toUpperCase();
    if (trimmed && !productSizesList.includes(trimmed)) {
      setProductSizesList([...productSizesList, trimmed]);
      setNewCustomSizeInput('');
    }
  };

  const handleRestockSizeQtyChange = (sz, val) => {
    const updated = { ...restockSizeQtys, [sz]: val };
    setRestockSizeQtys(updated);
    const sum = Object.values(updated).reduce((acc, q) => acc + (parseInt(q) || 0), 0);
    if (sum > 0) {
      setQuantityToAdd(String(sum));
      const breakdownStr = Object.entries(updated)
        .filter(([_, q]) => (parseInt(q) || 0) > 0)
        .map(([sName, q]) => `${sName}: ${q}`)
        .join(', ');
      setStockSizeBreakdown(breakdownStr);
    }
  };

  const handleAddExtraRestockSize = () => {
    const trimmed = newExtraRestockSizeInput.trim().toUpperCase();
    if (trimmed && !restockSizesList.includes(trimmed)) {
      setRestockSizesList([...restockSizesList, trimmed]);
      setNewExtraRestockSizeInput('');
    }
  };

  // Keep category in sync with available categories
  useEffect(() => {
    if (categoriesList.length > 0) {
      const validNames = categoriesList.map(c => c.name || c.category);
      if (!category || !validNames.includes(category)) {
        setCategory(validNames[0]);
      }
    }
  }, [categoriesList, activeModal]);

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#10192E] border border-slate-700/80 rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200 my-auto">
        {/* Close Button */}
        <button
          onClick={() => dispatch(closeModal())}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal 1: Add New Product */}
        {activeModal === 'addProduct' && (
          <div>
            <div className="flex items-center gap-2.5 mb-4 text-blue-400">
              <Plus className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Add New Product</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              List a new product to start tracking market trends, inventory, and sales.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!productName.trim()) return;
                let targetCategory = category;
                if (isCreatingNewCategory && inlineCatName.trim()) {
                  targetCategory = inlineCatName.trim();
                  const payload = {
                    name: targetCategory,
                    color: '#8B5CF6',
                    percentage: 10,
                    revenue: '₹ 0',
                    trendRate: 5.0
                  };
                  dispatch(addCategoryToDb(payload));
                  dispatch(addNewCategory(payload));
                }

                if (!targetCategory || targetCategory.trim() === '') {
                  targetCategory = categoriesList[0]?.name || categoriesList[0]?.category || 'General';
                }

                const sizeBreakdownStr = Object.entries(productSizeQtys)
                  .filter(([_, q]) => (parseInt(q) || 0) > 0)
                  .map(([sz, q]) => `${sz}: ${q}`)
                  .join(', ');

                dispatch(addProductToDb({ 
                  name: productName.trim(), 
                  category: targetCategory, 
                  price: parseFloat(price || 0), 
                  stock: parseInt(stock || 0),
                  sizeBreakdown: sizeBreakdownStr || undefined
                }));
                dispatch(addNewProduct({ 
                  name: productName.trim(), 
                  category: targetCategory, 
                  price: parseFloat(price || 0), 
                  stock: parseInt(stock || 0) 
                }));
                setProductName('');
                setPrice('');
                setStock('');
                setProductSizeQtys({});
                setInlineCatName('');
                setIsCreatingNewCategory(false);
                dispatch(closeModal());
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wireless Mouse Pro"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">Category</label>
                    <button
                      type="button"
                      onClick={() => setIsCreatingNewCategory(!isCreatingNewCategory)}
                      className="text-[10px] text-blue-400 hover:text-blue-300 underline font-medium cursor-pointer"
                    >
                      {isCreatingNewCategory ? 'Choose Existing' : '+ New Category'}
                    </button>
                  </div>

                  {isCreatingNewCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="e.g. BRA, Fashion"
                      value={inlineCatName}
                      onChange={(e) => setInlineCatName(e.target.value)}
                      className="w-full bg-[#0B1120] border border-amber-500/60 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  ) : (
                    <select
                      value={category || (categoriesList[0]?.name || categoriesList[0]?.category || 'General')}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      {categoriesList.length === 0 ? (
                        <option value="General">General</option>
                      ) : (
                        categoriesList.map((c) => {
                          const val = c.name || c.category;
                          return <option key={c.id || val} value={val}>{val}</option>;
                        })
                      )}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="1499"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">Total Initial Stock Units</label>
                  <span className="text-[10px] text-blue-400 font-medium">Auto-summed from sizes below</span>
                </div>
                <input
                  type="number"
                  required
                  placeholder="e.g. 100"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white font-bold placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Size-wise Initial Stock Breakdown */}
              <div className="bg-[#0B1120] border border-blue-500/30 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <div className="flex items-center gap-1.5 text-blue-400 font-semibold text-xs">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Enter Stock per Size</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Auto-calculates total stock
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Intha intha size la evalo units irukunu enter pannunga (Total stock automatically sum aagum):
                </div>

                {/* Grid of sizes */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {productSizesList.map((sz) => (
                    <div key={sz} className="bg-[#10192E] border border-slate-700/80 rounded-lg p-1.5 text-center focus-within:border-blue-500 transition-colors">
                      <div className="text-[10px] font-bold text-slate-300 font-mono">Size {sz}</div>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={productSizeQtys[sz] !== undefined ? productSizeQtys[sz] : ''}
                        onChange={(e) => handleProductSizeQtyChange(sz, e.target.value)}
                        className="w-full text-center bg-transparent text-white font-bold text-xs outline-none mt-1 py-0.5 border-t border-slate-800"
                      />
                    </div>
                  ))}
                </div>

                {/* Add Extra Size Variant */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                  <input
                    type="text"
                    placeholder="+ New size (e.g. 42, XXL)"
                    value={newCustomSizeInput}
                    onChange={(e) => setNewCustomSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSizeToProduct();
                      }
                    }}
                    className="flex-1 bg-[#10192E] border border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder-slate-500 outline-none focus:border-blue-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSizeToProduct}
                    className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Size</span>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/30 transition-all cursor-pointer"
                >
                  List Product in Market
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal 2: Add Stock */}
        {activeModal === 'addStock' && (
          <div>
            <div className="flex items-center gap-2.5 mb-4 text-emerald-400">
              <Package className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Add Inventory Stock (Separate Record Audit)</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Replenish units for products. Every addition is saved permanently as a separate audited inward record.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const prodObj = productsList.find(p => p.name === selectedProduct || p.id === selectedProduct) || productsList[0];
                const qty = parseInt(quantityToAdd || 0);
                if (qty <= 0) return;
                dispatch(addStockToDb({ 
                  productId: prodObj?.id,
                  productName: prodObj?.name || selectedProduct, 
                  quantity: qty,
                  sizeBreakdown: stockSizeBreakdown,
                  additionDate: stockAdditionDate,
                  supplier: stockSupplier,
                  note: stockNote
                }));
                dispatch(addStockQuantity({ productName: prodObj?.name || selectedProduct, quantity: quantityToAdd }));
                setRestockSizeQtys({});
                dispatch(closeModal());
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {productsList.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (Current Stock: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              {/* Enter Extra Stock per Size */}
              <div className="bg-[#0B1120] border border-emerald-500/30 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Enter Extra Stock per Size</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    Auto-sums Quantity to Add
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Intha intha size-ku evalo units add pannanumo enter pannunga. Quantity auto-update aagum:
                </div>

                {/* Size list inputs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {restockSizesList.map((sz) => {
                    const existingSizeObj = currentRestockProduct?.sizes?.find(s => (s.name || s.size) === sz);
                    const currentStockForSize = existingSizeObj ? existingSizeObj.stock : 0;
                    return (
                      <div key={sz} className="bg-[#10192E] border border-slate-700 rounded-lg p-2 focus-within:border-emerald-500 transition-colors">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="font-bold text-white">Size {sz}</span>
                          <span className="text-[10px] text-slate-400">Stock: {currentStockForSize}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1.5 pt-1.5 border-t border-slate-800">
                          <span className="text-xs text-emerald-400 font-bold">+</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={restockSizeQtys[sz] !== undefined ? restockSizeQtys[sz] : ''}
                            onChange={(e) => handleRestockSizeQtyChange(sz, e.target.value)}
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
                    value={newExtraRestockSizeInput}
                    onChange={(e) => setNewExtraRestockSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddExtraRestockSize();
                      }
                    }}
                    className="flex-1 bg-[#10192E] border border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddExtraRestockSize}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Size</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">Total Quantity to Add</label>
                    <span className="text-[10px] text-emerald-400 font-medium">Auto-summed</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantityToAdd}
                    onChange={(e) => setQuantityToAdd(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Addition Date</label>
                  <input
                    type="date"
                    required
                    value={stockAdditionDate}
                    onChange={(e) => setStockAdditionDate(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Size Breakdown (Audited Inward)</label>
                <input
                  type="text"
                  placeholder="e.g. All Sizes, or 32: 10, 34: 20"
                  value={stockSizeBreakdown}
                  onChange={(e) => setStockSizeBreakdown(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
                <div className="text-[10px] text-slate-500 mt-1">Specify sizes e.g. "32: 10, 34: 20" or keep "All Sizes"</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Supplier / Source</label>
                  <input
                    type="text"
                    value={stockSupplier}
                    onChange={(e) => setStockSupplier(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Batch Note</label>
                  <input
                    type="text"
                    value={stockNote}
                    onChange={(e) => setStockNote(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  Confirm &amp; Record Stock Addition
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal 3: Update Price */}
        {activeModal === 'updatePrice' && (
          <div>
            <div className="flex items-center gap-2.5 mb-4 text-purple-400">
              <Tag className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Update Product Price</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Adjust competitive market pricing for listed items.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const prod = selectedProduct || recentProducts[0]?.name;
                const pr = parseFloat(updatedPrice || 0);
                dispatch(updatePriceInDb({ productName: prod, newPrice: pr }));
                dispatch(updateProductPrice({ productName: prod, newPrice: updatedPrice }));
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  {recentProducts.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Market Price (₹)</label>
                <input
                  type="number"
                  required
                  value={updatedPrice}
                  onChange={(e) => setUpdatedPrice(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md shadow-purple-600/30 transition-all"
                >
                  Save New Price
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal 4: View Reports */}
        {activeModal === 'viewReports' && (
          <div>
            <div className="flex items-center gap-2.5 mb-3 text-blue-400">
              <FileText className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Product Market Reports</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Generated executive analytical summary for today's market performance.
            </p>

            <div className="space-y-2.5 text-xs bg-[#0B1120] p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Total Market Volume:</span>
                <span className="font-bold text-white">₹ 4,85,620</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Top Growth Category:</span>
                <span className="font-bold text-emerald-400">Electronics (+18%)</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Order Conversion Rate:</span>
                <span className="font-bold text-blue-400">68.4%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Inventory Health Status:</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Optimal (48,320 Units)
                </span>
              </div>
            </div>

            <div className="mt-4 pt-2">
              <button
                onClick={() => dispatch(closeModal())}
                className="w-full py-2 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all"
              >
                Close Summary
              </button>
            </div>
          </div>
        )}

        {/* Modal 5: Manage Categories */}
        {activeModal === 'manageCategories' && (
          <div>
            <div className="flex items-center gap-2.5 mb-2 text-amber-400">
              <Layers className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Manage Categories</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Add new categories or delete existing categories stored directly in PostgreSQL.
            </p>

            {/* List of Current Categories */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Active Categories ({categoriesList.length})
              </label>
              <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                {categoriesList.length === 0 ? (
                  <div className="text-xs text-slate-500 py-3 text-center bg-[#0B1120] rounded-lg border border-slate-800">
                    No categories found
                  </div>
                ) : (
                  categoriesList.map((cat, idx) => (
                    <div 
                      key={cat.id || idx} 
                      className="flex items-center justify-between p-2 rounded-lg bg-[#0B1120] border border-slate-800/90 hover:border-slate-700 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <span 
                          className="w-3 h-3 rounded-full shrink-0 shadow-sm" 
                          style={{ backgroundColor: cat.color || cat.color_hex || '#3B82F6' }}
                        />
                        <span className="text-xs font-semibold text-white">{cat.name || cat.category}</span>
                        <span className="text-[10px] text-slate-400">({cat.percentage || 0}%)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const catName = cat.name || cat.category;
                          const catTarget = cat.id || catName;
                          if (window.confirm(`Are you sure you want to delete category "${catName}" from PostgreSQL?`)) {
                            dispatch(deleteCategory(catTarget));
                            dispatch(deleteCategoryFromDb(catTarget));
                          }
                        }}
                        title={`Delete ${cat.name || cat.category}`}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Form to Add New Category */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCatName.trim()) return;
                const payload = {
                  name: newCatName.trim(),
                  color: newCatColor,
                  percentage: parseInt(newCatPercent || 10),
                  revenue: '₹ 0.50L',
                  trendRate: 5.0
                };
                dispatch(addCategoryToDb(payload));
                dispatch(addNewCategory(payload));
                setCategory(newCatName.trim());
                setNewCatName('');
                setNewCatPercent('10');
              }}
              className="space-y-3 pt-3 border-t border-slate-800"
            >
              <div className="text-xs font-bold text-slate-200">+ Add New Category</div>
              <div>
                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Smart Wearables)"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Color Palette */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Color Tag</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#EF4444', '#F97316'].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setNewCatColor(col)}
                      className={`w-5 h-5 rounded-full transition-transform ${newCatColor === col ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'}`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-5 h-5 rounded-full cursor-pointer bg-transparent border-none p-0 ml-1"
                    title="Custom Color"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Market Share %</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={newCatPercent}
                  onChange={(e) => setNewCatPercent(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-md shadow-amber-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category to Database</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
