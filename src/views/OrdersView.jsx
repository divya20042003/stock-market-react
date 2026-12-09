import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  ShoppingBag, Truck, Clock, CheckCircle2, Plus, X, Package, User, 
  MapPin, Trash2, Edit2, CreditCard, DollarSign, Calendar, AlertCircle, Eye, Check,
  AlertTriangle, Lock, FileText, Receipt, Percent, Calculator, Tag,
  ArrowUpDown, ArrowUp, ArrowDown
} from 'lucide-react';
import { 
  fetchDashboardData,
  createCustomerOrderToDb, updateOrderInDb, deleteOrderFromDb, 
  clearAllOrdersFromDb, fetchCustomerHistory, recordOrderPaymentInDb,
  deleteOrderPaymentFromDb
} from '../store/dashboardSlice';
import { getLocalDateString } from '../utils/dateUtils';

export const OrdersView = () => {
  const dispatch = useDispatch();
  const metrics = useSelector((state) => state.dashboard.metrics) || {};
  const orders = useSelector((state) => state.dashboard.orders) || [];
  const allProducts = useSelector((state) => state.dashboard.allProducts) || [];

  // Always refresh orders and metrics when Orders page is mounted
  React.useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  const [statusFilter, setStatusFilter] = useState('All');
  const [timestampSort, setTimestampSort] = useState('desc'); // 'desc' (Newest first) | 'asc' (Oldest first)
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state for creating customer order
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeQuantities, setSizeQuantities] = useState({});
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [orderStatus, setOrderStatus] = useState('Processing');
  const [isWithBill, setIsWithBill] = useState(true);
  const [isWithoutBill, setIsWithoutBill] = useState(false);
  const [billCustomNote, setBillCustomNote] = useState(''); // starts empty, user types vera enna ennalum
  const [paidAmountInput, setPaidAmountInput] = useState('');
  const [unitPriceInput, setUnitPriceInput] = useState('');
  const [gstRateInput, setGstRateInput] = useState('0');
  const [createPaymentMethod, setCreatePaymentMethod] = useState('Cash');
  const [createPaymentNote, setCreatePaymentNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for Edit Order Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editIsWithBill, setEditIsWithBill] = useState(true);
  const [editIsWithoutBill, setEditIsWithoutBill] = useState(false);
  const [editBillCustomNote, setEditBillCustomNote] = useState('');
  const [editForm, setEditForm] = useState({
    id: '',
    customer: '',
    items: '',
    total: 0,
    paid: 0,
    balance: 0,
    paymentStatus: 'Paid',
    status: 'Processing',
    address: '',
    billingType: 'With Bill',
    paymentMethod: 'Cash',
    paymentNote: ''
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // State for Customer Details & History Modal
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [selectedCustomerName, setSelectedCustomerName] = useState('');
  const [customerLedger, setCustomerLedger] = useState(null);
  const [isLoadingLedger, setIsLoadingLedger] = useState(false);

  // State for Date-Wise Payment Installment Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    orderId: '',
    customerName: '',
    paymentDate: getLocalDateString(new Date()),
    amount: '',
    paymentMethod: 'Cash',
    note: ''
  });
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState('');
  
  // Alert Popup state for Overpayment / Limit Warning
  const [alertPopup, setAlertPopup] = useState({
    isOpen: false,
    title: '',
    message: '',
    maxAllowed: 0,
    attempted: 0,
    onAutoFix: null
  });

  // Delete Payment Receipt Confirmation Modal State (with Restock Checkbox)
  const [deletePaymentTarget, setDeletePaymentTarget] = useState(null);
  const [deletePaymentRestock, setDeletePaymentRestock] = useState(false);
  const [isDeletingPayment, setIsDeletingPayment] = useState(false);

  // Delete Order Confirmation Modal State (with Restock Checkbox)
  const [deleteOrderTarget, setDeleteOrderTarget] = useState(null);
  const [deleteOrderRestock, setDeleteOrderRestock] = useState(false);
  const [isDeletingOrder, setIsDeletingOrder] = useState(false);

  // Extract unique existing customers from orders for instant auto-populate
  const existingCustomers = React.useMemo(() => {
    const map = new Map();
    orders.forEach(o => {
      const name = (o.customer || '').trim();
      if (name) {
        const key = name.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            name,
            address: (o.address || '').trim(),
            lastDate: o.date || '',
            count: 1,
            totalDue: Number(o.balance || 0)
          });
        } else {
          const item = map.get(key);
          item.count += 1;
          item.totalDue += Number(o.balance || 0);
          if (!item.address && o.address) item.address = o.address.trim();
        }
      }
    });
    return Array.from(map.values());
  }, [orders]);

  // Choose default product & populate customer on modal open
  const handleOpenModal = () => {
    if (allProducts.length > 0) {
      const first = allProducts[0];
      setSelectedProductId(first.id);
      setSelectedSize(first.sizes && first.sizes.length > 0 ? first.sizes[0].size || first.sizes[0].name : '');
      const initSizes = {};
      if (first.sizes && first.sizes.length > 0) {
        first.sizes.forEach(s => {
          const sz = s.size || s.name;
          initSizes[sz] = 0;
        });
      }
      setSizeQuantities(initSizes);
      const defaultPrice = first.price || 0;
      setUnitPriceInput(String(defaultPrice));
      setGstRateInput('0');
      setPaidAmountInput('');
    } else {
      setUnitPriceInput('0');
      setGstRateInput('0');
      setPaidAmountInput('');
    }
    setQuantity(1);
    if (existingCustomers.length > 0) {
      setCustomerName(existingCustomers[0].name);
      setAddress(existingCustomers[0].address || 'Chennai, TN');
    } else {
      setCustomerName('');
      setAddress('Chennai, TN');
    }
    setOrderStatus('Processing');
    setIsWithBill(true);
    setIsWithoutBill(false);
    setBillCustomNote('');
    setCreatePaymentMethod('Cash');
    setCreatePaymentNote('');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const selectedProduct = allProducts.find(p => p.id === selectedProductId) || allProducts[0];
  const hasSizes = Boolean(selectedProduct?.sizes && selectedProduct.sizes.length > 0);
  const selectedSizeObj = selectedProduct?.sizes?.find(s => (s.size || s.name) === selectedSize);
  const availableStock = selectedSizeObj ? selectedSizeObj.stock : (selectedProduct?.stock || 0);

  const totalUnits = hasSizes
    ? Object.values(sizeQuantities).reduce((sum, q) => sum + (parseInt(q) || 0), 0)
    : (parseInt(quantity) || 0);

  const effectiveUnitPrice = unitPriceInput !== '' && !isNaN(parseFloat(unitPriceInput))
    ? Math.max(0, parseFloat(unitPriceInput))
    : (selectedProduct ? selectedProduct.price : 0);

  const effectiveGstRate = gstRateInput !== '' && !isNaN(parseFloat(gstRateInput))
    ? Math.max(0, parseFloat(gstRateInput))
    : 0;

  const baseTotal = effectiveUnitPrice * totalUnits;
  const gstAmount = Math.round((baseTotal * (effectiveGstRate / 100)) * 100) / 100;
  const orderTotal = Math.round((baseTotal + gstAmount) * 100) / 100;

  const handleProductChange = (e) => {
    const pId = e.target.value;
    setSelectedProductId(pId);
    const prod = allProducts.find(p => p.id === pId);
    const prodPrice = prod ? prod.price : 0;
    setUnitPriceInput(String(prodPrice));
    const curGst = parseFloat(gstRateInput) || 0;

    if (prod && prod.sizes && prod.sizes.length > 0) {
      setSelectedSize(prod.sizes[0].size || prod.sizes[0].name);
      const initSizes = {};
      prod.sizes.forEach(s => {
        const sz = s.size || s.name;
        initSizes[sz] = 0;
      });
      setSizeQuantities(initSizes);
      setPaidAmountInput('');
    } else {
      setSelectedSize('');
      setSizeQuantities({});
      const q = parseInt(quantity) || 1;
      const bTot = prodPrice * q;
      const gTot = bTot * (curGst / 100);
      setPaidAmountInput(String(Math.round((bTot + gTot) * 100) / 100));
    }
  };

  const handleUnitPriceChange = (val) => {
    setUnitPriceInput(val);
    const numPrice = parseFloat(val) || 0;
    const bTot = numPrice * totalUnits;
    const gTot = bTot * (effectiveGstRate / 100);
    const tot = Math.round((bTot + gTot) * 100) / 100;
    setPaidAmountInput(String(tot));
  };

  const handleGstRateChange = (val) => {
    setGstRateInput(val);
    const numGst = parseFloat(val) || 0;
    const gTot = baseTotal * (numGst / 100);
    const tot = Math.round((baseTotal + gTot) * 100) / 100;
    setPaidAmountInput(String(tot));
  };

  const handleQuantityChange = (val) => {
    setQuantity(val);
    const num = parseInt(val) || 0;
    const bTot = effectiveUnitPrice * num;
    const gTot = bTot * (effectiveGstRate / 100);
    const tot = Math.round((bTot + gTot) * 100) / 100;
    setPaidAmountInput(String(tot));
  };

  const handleSizeQtyChange = (sizeName, val) => {
    const num = Math.max(0, parseInt(val) || 0);
    const updated = { ...sizeQuantities, [sizeName]: num };
    setSizeQuantities(updated);
    const newTotal = Object.values(updated).reduce((sum, q) => sum + (parseInt(q) || 0), 0);
    const bTot = effectiveUnitPrice * newTotal;
    const gTot = bTot * (effectiveGstRate / 100);
    const tot = Math.round((bTot + gTot) * 100) / 100;
    setPaidAmountInput(String(tot));
  };

  const handleApplyAllSizes = (qtyToSet) => {
    const num = Math.max(0, parseInt(qtyToSet) || 0);
    if (!selectedProduct?.sizes) return;
    const updated = {};
    selectedProduct.sizes.forEach(s => {
      const sz = s.size || s.name;
      const capped = Math.min(s.stock, num);
      updated[sz] = capped;
    });
    setSizeQuantities(updated);
    const newTotal = Object.values(updated).reduce((sum, q) => sum + (parseInt(q) || 0), 0);
    const bTot = effectiveUnitPrice * newTotal;
    const gTot = bTot * (effectiveGstRate / 100);
    const tot = Math.round((bTot + gTot) * 100) / 100;
    setPaidAmountInput(String(tot));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      setErrorMsg('Please select a product');
      return;
    }

    if (hasSizes) {
      if (totalUnits <= 0) {
        setErrorMsg('Please enter quantity for at least one size variant');
        return;
      }
      for (const s of selectedProduct.sizes) {
        const sz = s.size || s.name;
        const q = parseInt(sizeQuantities[sz]) || 0;
        if (q > s.stock) {
          setErrorMsg(`Insufficient stock for Size ${sz}. Only ${s.stock} units available.`);
          return;
        }
      }
    } else {
      const qty = parseInt(quantity);
      if (!qty || qty <= 0) {
        setErrorMsg('Quantity must be greater than 0');
        return;
      }
      const avail = selectedProduct?.stock || 0;
      if (qty > avail) {
        setErrorMsg(`Insufficient stock. Only ${avail} units available.`);
        return;
      }
    }

    if (!customerName.trim()) {
      setErrorMsg('Please enter customer name');
      return;
    }
    if (!isWithBill && !isWithoutBill) {
      setErrorMsg('Billing Mode is mandatory! Please click "With Bill" or "Without Bill" checkbox.');
      return;
    }

    if (paidAmountInput === '' || paidAmountInput === null || paidAmountInput === undefined || String(paidAmountInput).trim() === '') {
      setErrorMsg('Customer Paid Amount is mandatory! Please enter the paid amount (or enter 0 for unpaid/credit order).');
      return;
    }

    const paidVal = parseFloat(paidAmountInput);
    if (isNaN(paidVal) || paidVal < 0) {
      setErrorMsg('Customer Paid Amount must be a valid number (0 or greater).');
      return;
    }

    if (paidVal > orderTotal) {
      setAlertPopup({
        isOpen: true,
        title: 'Payment Amount Exceeds Total Bill!',
        message: `Intha order-oda Total Bill ₹${orderTotal.toLocaleString('en-IN')}. Neenga enter panna payment amount (₹${paidVal.toLocaleString('en-IN')}) total-ai vida athigamaaga irukku. Payment amount Total Bill-ku equal-aaga thaan irukkanum, athigamaaga irukka koodathu!`,
        maxAllowed: orderTotal,
        attempted: paidVal,
        onAutoFix: () => setPaidAmountInput(String(orderTotal))
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      const computedBillingType = getCombinedBillingType(isWithBill, isWithoutBill, billCustomNote);

      const sizeSummaryStr = hasSizes
        ? Object.entries(sizeQuantities)
            .filter(([_, q]) => (parseInt(q) || 0) > 0)
            .map(([sz, q]) => `${sz}: ${q}`)
            .join(', ')
        : (selectedSize || '');

      const sizesArray = hasSizes
        ? Object.entries(sizeQuantities)
            .filter(([_, q]) => (parseInt(q) || 0) > 0)
            .map(([sz, q]) => ({ size: sz, quantity: parseInt(q) || 0 }))
        : (selectedSize ? [{ size: selectedSize, quantity: parseInt(quantity) || 1 }] : []);

      const effectivePaidVal = isNaN(paidVal) ? orderTotal : paidVal;
      await dispatch(createCustomerOrderToDb({
        productId: selectedProductId,
        customerName: customerName.trim(),
        quantity: totalUnits,
        size: sizeSummaryStr,
        sizes: sizesArray,
        address: address.trim() || 'Chennai, TN',
        status: orderStatus,
        paidAmount: effectivePaidVal,
        billingType: computedBillingType,
        paymentMethod: effectivePaidVal > 0 ? createPaymentMethod : '-',
        paymentNote: effectivePaidVal > 0 ? createPaymentNote.trim() : '',
        unitPrice: effectiveUnitPrice,
        gstRate: effectiveGstRate,
        totalAmount: orderTotal
      })).unwrap();

      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create order');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Delete Order Confirmation Modal
  const handleOpenDeleteOrderModal = (ord) => {
    setDeleteOrderTarget(ord);
    setDeleteOrderRestock(false); // default unchecked: only amount/order deleted
  };

  // Confirm Delete Order (with optional restock)
  const handleConfirmDeleteOrder = async () => {
    if (!deleteOrderTarget) return;
    try {
      setIsDeletingOrder(true);
      const orderId = deleteOrderTarget.id || deleteOrderTarget;
      await dispatch(deleteOrderFromDb({ orderId, restock: deleteOrderRestock })).unwrap();
      setDeleteOrderTarget(null);
      if (isCustomerModalOpen && selectedCustomerName) {
        const res = await dispatch(fetchCustomerHistory(selectedCustomerName)).unwrap();
        setCustomerLedger(res);
      }
    } catch (err) {
      alert('Failed to delete order: ' + (err.message || err));
    } finally {
      setIsDeletingOrder(false);
    }
  };

  const handleClearAllOrders = async () => {
    if (window.confirm('Are you sure you want to delete ALL orders from database? This action cannot be undone.')) {
      try {
        await dispatch(clearAllOrdersFromDb()).unwrap();
      } catch (err) {
        alert('Failed to clear orders: ' + (err.message || err));
      }
    }
  };

  // Open Edit Order Modal
  const handleOpenEditModal = (order) => {
    setEditingOrder(order);
    const totalVal = Number(order.total || 0);
    const paidVal = Number(order.paid !== undefined ? order.paid : order.total || 0);
    const balVal = Number(order.balance !== undefined ? order.balance : Math.max(0, totalVal - paidVal));
    const resolvedCustomer = order.customer || order.customerName || selectedCustomerName || customerLedger?.customerName || '';
    const resolvedAddress = order.address || order.deliveryAddress || customerLedger?.deliveryAddress || '';
    
    const rawBt = order.billingType || 'With Bill';
    const lower = rawBt.toLowerCase();
    const hasWithout = lower.includes('without') || lower.includes('podama');
    const hasWith = !hasWithout && (lower.includes('with') || lower.includes('potted'));

    let customPart = '';
    if (rawBt.includes(' - ')) {
      customPart = rawBt.split(' - ').slice(1).join(' - ').trim();
    } else if (!hasWith && !hasWithout) {
      customPart = rawBt;
    }

    setEditIsWithBill(hasWith);
    setEditIsWithoutBill(hasWithout);
    setEditBillCustomNote(customPart);

    setEditForm({
      id: order.id,
      customer: resolvedCustomer,
      items: order.items || order.itemsSummary || '',
      total: totalVal,
      paid: paidVal,
      balance: balVal,
      paymentStatus: order.paymentStatus || (balVal <= 0 ? 'Paid' : (paidVal > 0 ? 'Partial' : 'Unpaid')),
      status: order.status || order.fulfillmentStatus || 'Processing',
      address: resolvedAddress,
      billingType: rawBt,
      paymentMethod: order.paymentMethod || 'Cash',
      paymentNote: order.paymentNote || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditPaidChange = (newPaid) => {
    const p = parseFloat(newPaid) || 0;
    const t = Number(editForm.total || 0);
    if (p > t) {
      setAlertPopup({
        isOpen: true,
        title: 'Payment Amount Exceeds Total Bill!',
        message: `Total Bill amount ₹${t.toLocaleString('en-IN')}. Neenga enter panna payment amount (₹${p.toLocaleString('en-IN')}) Total Bill-ai vida athigamaaga irukku! Payment amount Total-ku equal-aaga thaan irukkanum, athigamaaga irukka koodathu.`,
        maxAllowed: t,
        attempted: p,
        onAutoFix: () => {
          setEditForm(prev => ({
            ...prev,
            paid: t,
            balance: 0,
            paymentStatus: 'Paid'
          }));
        }
      });
      setEditForm({
        ...editForm,
        paid: t,
        balance: 0,
        paymentStatus: 'Paid'
      });
      return;
    }
    const b = Math.max(0, t - p);
    const pStatus = b <= 0.001 ? 'Paid' : (p > 0 ? 'Partial' : 'Unpaid');
    setEditForm({
      ...editForm,
      paid: p,
      balance: b,
      paymentStatus: pStatus
    });
  };

  const handleSaveEditOrder = async (e) => {
    e.preventDefault();
    if (!editForm.id) return;
    if (!editIsWithBill && !editIsWithoutBill) {
      alert('Billing Mode is mandatory! Please click "With Bill" or "Without Bill" checkbox.');
      return;
    }
    try {
      setIsSavingEdit(true);
      const computedBillingType = getCombinedBillingType(editIsWithBill, editIsWithoutBill, editBillCustomNote);
      await dispatch(updateOrderInDb({
        orderId: editForm.id,
        customerName: editForm.customer,
        items: editForm.items,
        total: editForm.total,
        paidAmount: editForm.paid,
        balanceAmount: editForm.balance,
        paymentStatus: editForm.paymentStatus,
        status: editForm.status,
        address: editForm.address,
        billingType: computedBillingType,
        paymentMethod: Number(editForm.paid || 0) > 0 ? (editForm.paymentMethod || 'Cash') : '-',
        paymentNote: Number(editForm.paid || 0) > 0 ? (editForm.paymentNote || '') : ''
      })).unwrap();

      setIsEditModalOpen(false);
      // If customer ledger is currently open, refresh it
      if (isCustomerModalOpen && selectedCustomerName) {
        handleOpenCustomerLedger(selectedCustomerName);
      }
    } catch (err) {
      alert('Failed to update order: ' + (err.message || err));
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Helper method to combine With Bill or Without Bill selection and custom addition input
  const getCombinedBillingType = (withB, withoutB, custom) => {
    let mode = '';
    if (withB) mode = 'With Bill';
    else if (withoutB) mode = 'Without Bill';

    if (!mode) {
      return ''; // Without selecting an option, billing mode is invalid/empty!
    }

    const trimmed = (custom || '').trim();
    if (trimmed) {
      return `${mode} - ${trimmed}`;
    }
    return mode;
  };

  // Open Customer Purchase & Payment Ledger Modal
  const handleOpenCustomerLedger = async (custName) => {
    if (!custName) return;
    setSelectedCustomerName(custName);
    setIsCustomerModalOpen(true);
    setIsLoadingLedger(true);
    try {
      const res = await dispatch(fetchCustomerHistory(custName)).unwrap();
      setCustomerLedger(res);
    } catch (err) {
      console.error('Failed to load customer ledger:', err);
    } finally {
      setIsLoadingLedger(false);
    }
  };

  // Open Date-Wise Payment Installment Modal
  const handleOpenPaymentModal = (order) => {
    setPaymentOrder(order);
    const totalVal = Number(order.total || 0);
    const paidVal = Number(order.paid !== undefined ? order.paid : totalVal);
    const balVal = Number(order.balance !== undefined ? order.balance : Math.max(0, totalVal - paidVal));
    const todayStr = getLocalDateString(new Date());
    setPaymentForm({
      orderId: order.id,
      customerName: order.customer || selectedCustomerName || '',
      paymentDate: todayStr,
      amount: String(balVal > 0 ? balVal : 0),
      paymentMethod: 'Cash',
      note: 'Installment payment'
    });
    setPaymentSuccessMsg('');
    setIsPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!paymentForm.orderId) return;
    const amt = parseFloat(paymentForm.amount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid payment amount greater than 0');
      return;
    }

    const curBal = Number(paymentOrder.balance !== undefined ? paymentOrder.balance : paymentOrder.total || 0);
    if (amt > curBal) {
      setAlertPopup({
        isOpen: true,
        title: 'Installment Exceeds Remaining Balance!',
        message: `Intha order-ku pending balance ₹${curBal.toLocaleString('en-IN')} mattumey irukku. Neenga pay panna enter seitha amount (₹${amt.toLocaleString('en-IN')}) balance-ai vida athigamaaga irukku! Payment amount balance-ku equal-aaga thaan irukkanum, athigamaaga irukka mudiyathu.`,
        maxAllowed: curBal,
        attempted: amt,
        onAutoFix: () => setPaymentForm(prev => ({ ...prev, amount: String(curBal) }))
      });
      return;
    }
    try {
      setIsRecordingPayment(true);
      await dispatch(recordOrderPaymentInDb({
        orderId: paymentForm.orderId,
        customerName: paymentForm.customerName,
        paymentDate: paymentForm.paymentDate,
        amount: amt,
        paymentMethod: paymentForm.paymentMethod,
        note: paymentForm.note
      })).unwrap();

      setPaymentSuccessMsg(`Payment of ₹${amt.toLocaleString('en-IN')} on ${paymentForm.paymentDate} recorded!`);
      setTimeout(() => {
        setIsPaymentModalOpen(false);
        setPaymentSuccessMsg('');
      }, 1000);

      if (isCustomerModalOpen && selectedCustomerName) {
        handleOpenCustomerLedger(selectedCustomerName);
      }
    } catch (err) {
      alert('Failed to record payment: ' + (err.message || err));
    } finally {
      setIsRecordingPayment(false);
    }
  };

  // Quick Settle Remaining Balance with Date Stamp
  const handleQuickSettle = async (order) => {
    const totalVal = Number(order.total || 0);
    const paidVal = Number(order.paid !== undefined ? order.paid : totalVal);
    const balVal = Number(order.balance !== undefined ? order.balance : Math.max(0, totalVal - paidVal));
    if (balVal <= 0) return;
    const todayStr = getLocalDateString(new Date());
    try {
      await dispatch(recordOrderPaymentInDb({
        orderId: order.id,
        customerName: order.customer || selectedCustomerName,
        paymentDate: todayStr,
        amount: balVal,
        paymentMethod: 'Cash',
        note: 'Full settlement of remaining balance'
      })).unwrap();

      if (selectedCustomerName) {
        handleOpenCustomerLedger(selectedCustomerName);
      }
    } catch (err) {
      alert('Failed to settle payment: ' + (err.message || err));
    }
  };

  // Open Delete Payment Receipt Confirmation Modal
  const handleOpenDeletePaymentModal = (pay) => {
    if (!pay || !pay.id) {
      alert('Payment ID is missing, unable to delete.');
      return;
    }
    setDeletePaymentTarget(pay);
    setDeletePaymentRestock(false); // default unchecked: only amount deleted
  };

  // Confirm delete payment (with optional restock)
  const handleConfirmDeletePayment = async () => {
    if (!deletePaymentTarget || !deletePaymentTarget.id) return;
    try {
      setIsDeletingPayment(true);
      await dispatch(deleteOrderPaymentFromDb({
        paymentId: deletePaymentTarget.id,
        orderId: deletePaymentTarget.orderId,
        restock: deletePaymentRestock
      })).unwrap();

      setDeletePaymentTarget(null);

      // Refresh customer ledger if open
      if (selectedCustomerName) {
        const res = await dispatch(fetchCustomerHistory(selectedCustomerName)).unwrap();
        setCustomerLedger(res);
      }
    } catch (err) {
      alert('Failed to delete payment receipt: ' + (err.message || err));
    } finally {
      setIsDeletingPayment(false);
    }
  };

  const isTodayOrder = (o) => {
    const localTodayStr = getLocalDateString(new Date());

    // If order has orderDate (YYYY-MM-DD), strictly match local today
    if (o.orderDate) {
      return o.orderDate === localTodayStr;
    }
    // If order has createdAt timestamp, check local date of createdAt
    if (o.createdAt) {
      const createdDateStr = getLocalDateString(new Date(o.createdAt));
      return createdDateStr === localTodayStr;
    }
    // Fallback if date string explicitly says "Today"
    if (o.date && typeof o.date === 'string' && o.date.trim().toLowerCase().startsWith('today')) {
      return true;
    }
    return false;
  };

  const todayOrders = orders.filter(isTodayOrder);
  const todayOrdersCount = todayOrders.length;
  const totalOrdersCount = orders.length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
  const shippedCount = orders.filter(o => o.status === 'Shipped').length;
  const processingCount = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Shipped').length;
  const totalBalanceDueAll = orders.reduce((sum, o) => sum + (Number(o.balance || 0)), 0);

  const filteredOrders = statusFilter === 'All'
    ? orders
    : statusFilter === 'Today'
    ? todayOrders
    : statusFilter === 'Due'
    ? orders.filter(o => Number(o.balance || 0) > 0)
    : statusFilter === 'With Bill'
    ? orders.filter(o => {
        const bt = (o.billingType || 'With Bill').toLowerCase();
        const hasWithout = bt.includes('without') || bt.includes('podama');
        const hasWith = bt.includes('with bill') || bt.includes('potted') || (bt.includes('with') && !bt.includes('without'));
        return hasWith && !hasWithout;
      })
    : statusFilter === 'Without Bill'
    ? orders.filter(o => {
        const bt = (o.billingType || '').toLowerCase();
        const hasWithout = bt.includes('without') || bt.includes('podama') || bt.includes('no');
        const hasWith = bt.includes('with bill') || bt.includes('potted') || (bt.includes('with') && !bt.includes('without'));
        return hasWithout && !hasWith;
      })
    : orders.filter(o => (o.status || '').toLowerCase() === statusFilter.toLowerCase());

  const getOrderTime = (o) => {
    if (!o) return 0;
    // 1. Try createdAt timestamp (ISO or SQL format)
    if (o.createdAt) {
      const normalized = String(o.createdAt).trim().replace(' ', 'T');
      const t = new Date(normalized).getTime();
      if (!isNaN(t)) return t;
    }
    // 2. Try orderDate (YYYY-MM-DD)
    if (o.orderDate) {
      const t = new Date(o.orderDate).getTime();
      if (!isNaN(t)) return t;
    }
    // 3. Try parsing display date string (e.g. "Today, 04:25 PM", "16 Oct 2026, 09:28 PM")
    if (o.date) {
      const dStr = String(o.date).trim();
      const lower = dStr.toLowerCase();
      if (lower.startsWith('today')) {
        const parts = dStr.split(',');
        const timePart = parts[1] ? parts[1].trim() : '';
        const todayStr = getLocalDateString(new Date());
        const t = new Date(`${todayStr} ${timePart}`).getTime();
        if (!isNaN(t)) return t;
        return new Date().getTime();
      }
      if (lower.startsWith('yesterday')) {
        const yDate = new Date();
        yDate.setDate(yDate.getDate() - 1);
        const yStr = getLocalDateString(yDate);
        const parts = dStr.split(',');
        const timePart = parts[1] ? parts[1].trim() : '';
        const t = new Date(`${yStr} ${timePart}`).getTime();
        if (!isNaN(t)) return t;
        return yDate.getTime();
      }
      const t = new Date(dStr).getTime();
      if (!isNaN(t)) return t;
    }
    // 4. Fallback: extract numeric ID (e.g. ORD-1005 -> 1005)
    const idNum = parseInt((o.id || '').replace(/\D/g, ''), 10);
    return !isNaN(idNum) ? idNum : 0;
  };

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const timeA = getOrderTime(a);
    const timeB = getOrderTime(b);
    if (timeA !== timeB) {
      return timestampSort === 'asc' ? timeA - timeB : timeB - timeA;
    }
    return timestampSort === 'asc'
      ? String(a.id || '').localeCompare(String(b.id || ''))
      : String(b.id || '').localeCompare(String(a.id || ''));
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            Customer Orders &amp; Payment Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Track customer orders, partial payments, remaining balance due, and inspect date-wise customer accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {orders.length > 0 && (
            <button
              onClick={handleClearAllOrders}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 hover:text-red-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All Orders</span>
            </button>
          )}

          <button
            onClick={handleOpenModal}
            disabled={allProducts.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Customer Order</span>
          </button>
        </div>
      </div>

      {/* Orders & Payment Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Today's Orders (counts only orders of today's date) */}
        <div 
          onClick={() => setStatusFilter(statusFilter === 'Today' ? 'All' : 'Today')}
          className={`bg-[#10192E] border rounded-xl p-4 transition-all cursor-pointer hover:border-blue-500/50 ${
            statusFilter === 'Today' ? 'border-blue-500 ring-1 ring-blue-500/50 bg-blue-950/20' : 'border-slate-800/80'
          }`}
          title="Click to filter orders placed today"
        >
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Today's Orders</span>
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 mt-1">{todayOrdersCount}</div>
          <div className="text-[11px] text-emerald-400 mt-1">
            {todayOrdersCount === 1 ? '1 live order today' : `${todayOrdersCount} live orders today`}
          </div>
        </div>

        {/* Card 2: Total Orders (Overall all-time count) */}
        <div 
          onClick={() => setStatusFilter('All')}
          className={`bg-[#10192E] border rounded-xl p-4 transition-all cursor-pointer hover:border-slate-700 ${
            statusFilter === 'All' ? 'border-slate-700 bg-slate-900/40' : 'border-slate-800/80'
          }`}
          title="Click to view all orders"
        >
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Total Orders</span>
            <ShoppingBag className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1">{totalOrdersCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Overall lifetime count</div>
        </div>

        {/* Card 3: Delivered Orders */}
        <div 
          onClick={() => setStatusFilter(statusFilter === 'Delivered' ? 'All' : 'Delivered')}
          className={`bg-[#10192E] border rounded-xl p-4 transition-all cursor-pointer hover:border-emerald-500/50 ${
            statusFilter === 'Delivered' ? 'border-emerald-500 ring-1 ring-emerald-500/50 bg-emerald-950/20' : 'border-slate-800/80'
          }`}
          title="Click to filter delivered orders"
        >
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Delivered Orders</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{deliveredCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">Confirmed handovers</div>
        </div>

        {/* Card 4: In Transit / Processing */}
        <div 
          onClick={() => setStatusFilter(statusFilter === 'Processing' ? 'All' : 'Processing')}
          className={`bg-[#10192E] border rounded-xl p-4 transition-all cursor-pointer hover:border-amber-500/50 ${
            statusFilter === 'Processing' || statusFilter === 'Shipped' ? 'border-amber-500 ring-1 ring-amber-500/50 bg-amber-950/20' : 'border-slate-800/80'
          }`}
          title="Click to filter in transit / processing orders"
        >
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>In Transit / Processing</span>
            <Truck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1">{shippedCount + processingCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">{shippedCount} in transit • {processingCount} queue</div>
        </div>

        {/* Card 5: Total Balance Due (Pending) */}
        <div 
          onClick={() => setStatusFilter(statusFilter === 'Due' ? 'All' : 'Due')}
          className={`bg-[#10192E] border rounded-xl p-4 transition-all cursor-pointer hover:border-amber-500/60 ${
            statusFilter === 'Due' ? 'border-amber-500 ring-1 ring-amber-500/50 bg-amber-950/20' : 'border-amber-500/30'
          }`}
          title="Click to filter pending balance orders"
        >
          <div className="text-xs text-amber-400 font-medium flex items-center justify-between">
            <span>Total Balance Due (Pending)</span>
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1">
            ₹ {totalBalanceDueAll.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {orders.filter(o => Number(o.balance || 0) > 0).length} customer order(s) pending payment
          </div>
        </div>
      </div>

      {/* Orders Table with Status Filters */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-white">Orders &amp; Payment Ledger Table</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Click any customer name to view their full date-wise purchase history.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timestamp Sort Filter Tabs */}
            <div className="flex items-center bg-[#0B1120] p-0.5 rounded-lg border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 px-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Timestamp:</span>
              </span>
              <button
                type="button"
                onClick={() => setTimestampSort('desc')}
                title="Sort Newest Orders First (Descending)"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  timestampSort === 'desc'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ArrowDown className="w-3 h-3" />
                <span>Newest (DESC)</span>
              </button>
              <button
                type="button"
                onClick={() => setTimestampSort('asc')}
                title="Sort Oldest Orders First (Ascending)"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  timestampSort === 'asc'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ArrowUp className="w-3 h-3" />
                <span>Oldest (ASC)</span>
              </button>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex flex-wrap items-center bg-[#0B1120] p-0.5 rounded-lg border border-slate-800 gap-0.5">
              {['All', 'Today', 'Due', 'With Bill', 'Without Bill', 'Processing', 'Shipped', 'Delivered'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {status === 'Today'
                    ? '📅 Today'
                    : status === 'Due'
                    ? '⚠️ Balance Due'
                    : status === 'With Bill'
                    ? '🧾 With Bill'
                    : status === 'Without Bill'
                    ? '📝 Without Bill'
                    : status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 px-5 pb-2">
          <table className="w-full text-left text-xs min-w-[1450px] border-collapse">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800/80 font-medium text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3.5 whitespace-nowrap">Order ID</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Customer (Click to View)</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Bill Mode</th>
                <th className="py-3 px-3.5 min-w-[220px]">Items Purchased</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">Total (₹)</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">Paid (₹)</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">Balance Due (₹)</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Payment Status</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Payment Mode</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Payment Notes</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Destination</th>
                <th 
                  onClick={() => setTimestampSort(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="py-3 px-3.5 whitespace-nowrap cursor-pointer select-none group hover:text-white transition-colors"
                  title="Click to toggle sorting: Newest First (DESC) ⇄ Oldest First (ASC)"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Timestamp</span>
                    <span className={`inline-flex items-center justify-center p-0.5 rounded transition-all ${
                      timestampSort === 'desc'
                        ? 'text-blue-300 bg-blue-500/20 border border-blue-500/40'
                        : 'text-amber-300 bg-amber-500/20 border border-amber-500/40'
                    }`}>
                      {timestampSort === 'desc' ? (
                        <ArrowDown className="w-3 h-3 text-blue-400" />
                      ) : (
                        <ArrowUp className="w-3 h-3 text-amber-400" />
                      )}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                      timestampSort === 'desc' ? 'text-blue-400 bg-blue-500/10' : 'text-amber-400 bg-amber-500/10'
                    }`}>
                      {timestampSort.toUpperCase()}
                    </span>
                  </div>
                </th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Fulfillment</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sortedOrders.length === 0 ? (
                <tr>
                  <td colSpan="14" className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700/60 flex items-center justify-center mb-3 text-slate-400">
                        <ShoppingBag className="w-6 h-6 text-slate-500" />
                      </div>
                      <div className="text-sm font-semibold text-slate-300">No Orders in Database</div>
                      <div className="text-xs text-slate-500 mt-1 mb-4">
                        Orders table is clean. Neenga pudhusa customer order create pannalaam.
                      </div>
                      <button
                        onClick={handleOpenModal}
                        disabled={allProducts.length === 0}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Customer Order</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedOrders.map((ord, idx) => {
                  const total = Number(ord.total || 0);
                  const paid = Number(ord.paid !== undefined ? ord.paid : total);
                  const balance = Number(ord.balance !== undefined ? ord.balance : Math.max(0, total - paid));
                  const payStatus = ord.paymentStatus || (balance <= 0 ? 'Paid' : (paid > 0 ? 'Partial' : 'Unpaid'));

                  return (
                    <tr key={ord.id || idx} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-3.5 font-mono font-semibold text-blue-400 whitespace-nowrap">{ord.id}</td>
                      
                      {/* Clickable Customer Name */}
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenCustomerLedger(ord.customer)}
                          className="flex items-center gap-1.5 font-bold text-blue-400 hover:text-blue-300 hover:underline cursor-pointer group text-left"
                          title="Click to view full purchase and payment history for this customer"
                        >
                          <User className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform shrink-0" />
                          <span>{ord.customer}</span>
                        </button>
                      </td>

                      {/* Billing Type (With Bill / Without Bill / Joined / Custom from Input) */}
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        {(() => {
                          const bt = (ord.billingType || 'With Bill').trim();
                          const lower = bt.toLowerCase();
                          const isWithout = lower.includes('without') || lower.includes('podama');
                          const isWith = lower.includes('with bill') || lower.includes('potted') || (lower.includes('with') && !lower.includes('without'));

                          if (isWith && isWithout) {
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 whitespace-nowrap">
                                <FileText className="w-3 h-3 text-indigo-400 shrink-0" />
                                <span>{bt}</span>
                              </span>
                            );
                          }
                          return isWithout ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                              <Receipt className="w-3 h-3 text-amber-400 shrink-0" />
                              <span>{bt}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                              <FileText className="w-3 h-3 text-cyan-400 shrink-0" />
                              <span>{bt}</span>
                            </span>
                          );
                        })()}
                      </td>

                      <td className="py-3 px-3.5 text-slate-300 font-medium min-w-[220px] max-w-[280px] break-words whitespace-normal">{ord.items}</td>
                      <td className="py-3 px-3.5 text-right font-bold text-white whitespace-nowrap">₹ {total.toLocaleString('en-IN')}</td>
                      
                      {/* Paid Amount & Date-Wise Installments */}
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="font-bold text-emerald-400 text-sm">
                          ₹ {paid.toLocaleString('en-IN')}
                        </div>

                        {ord.payments && ord.payments.length > 0 && (
                          <div className="flex flex-col items-end gap-1 mt-1.5">
                            {ord.payments.map((p, pIdx) => (
                              <span 
                                key={p.id || pIdx}
                                title={`${p.method || 'Cash'}: ₹${p.amount} on ${p.date} ${p.note ? '• ' + p.note : ''}`}
                                className="inline-flex items-center gap-1 text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 shadow-2xs whitespace-nowrap"
                              >
                                <Calendar className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                                <span>{p.date}: ₹{Number(p.amount).toLocaleString('en-IN')}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* Remaining Balance Due */}
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        {balance > 0 ? (
                          <span className="inline-block px-2.5 py-1 rounded-md font-extrabold text-rose-400 bg-rose-500/15 border border-rose-500/30 whitespace-nowrap">
                            ₹ {balance.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded text-emerald-400/90 font-medium bg-emerald-500/10 border border-emerald-500/20 text-[11px] whitespace-nowrap">
                            ₹ 0 (Paid)
                          </span>
                        )}
                      </td>

                      {/* Payment Status Badge */}
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border whitespace-nowrap ${
                          payStatus === 'Paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : payStatus === 'Partial'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        }`}>
                          {payStatus}
                        </span>
                      </td>

                      {/* Payment Mode (Dedicated Column) */}
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        {(() => {
                          const paidVal = Number(ord.paid || 0);
                          const rawPm = ord.paymentMethod || (ord.payments && ord.payments[0]?.method) || '';
                          if (paidVal <= 0 || !rawPm || rawPm === '-' || rawPm.toLowerCase() === 'none') {
                            return <span className="text-slate-500 font-bold text-xs">-</span>;
                          }
                          const pm = rawPm;
                          const lower = pm.toLowerCase();
                          const isUpi = lower.includes('upi') || lower.includes('gpay') || lower.includes('phonepe');
                          const isCard = lower.includes('card');
                          const isBank = lower.includes('bank');
                          const isCheque = lower.includes('cheque');

                          return (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border shadow-xs whitespace-nowrap ${
                              isUpi
                                ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                : isCard
                                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                : isBank
                                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                                : isCheque
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}>
                              <span>{isUpi ? '📱' : isCard ? '💳' : isBank ? '🏦' : isCheque ? '📑' : '💵'}</span>
                              <span>{pm}</span>
                            </span>
                          );
                        })()}
                      </td>

                      {/* Payment Notes (Dedicated Column) */}
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        {(() => {
                          const paidVal = Number(ord.paid || 0);
                          const note = (ord.paymentNote || '').trim();
                          if (paidVal > 0 && note && note !== '0') {
                            return (
                              <span 
                                title={note}
                                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 bg-[#0B1120] px-2.5 py-1 rounded-md border border-slate-700/80 max-w-[170px] truncate shadow-2xs whitespace-nowrap"
                              >
                                <span className="text-amber-400">📝</span>
                                <span className="truncate">{note}</span>
                              </span>
                            );
                          }
                          // Check if any installment note exists
                          const instNotes = (ord.payments || [])
                            .map(p => p.note)
                            .filter(n => n && n.trim() && n.trim() !== '0' && !n.toLowerCase().includes('advance payment') && !n.toLowerCase().includes('installment payment'));
                          if (paidVal > 0 && instNotes.length > 0) {
                            return (
                              <span 
                                title={instNotes.join(', ')}
                                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 bg-[#0B1120] px-2.5 py-1 rounded-md border border-slate-800 max-w-[170px] truncate whitespace-nowrap"
                              >
                                <span className="text-slate-400">📝</span>
                                <span className="truncate">{instNotes[0]}</span>
                              </span>
                            );
                          }
                          return <span className="text-slate-600 text-xs italic">-</span>;
                        })()}
                      </td>

                      <td className="py-3 px-3.5 text-slate-400 whitespace-nowrap">{ord.address}</td>
                      <td className="py-3 px-3.5 text-slate-500 whitespace-nowrap font-mono text-[11px]">{ord.date}</td>
                      
                      {/* Fulfillment Status */}
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border whitespace-nowrap ${
                          ord.status === 'Delivered'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : ord.status === 'Shipped'
                            ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}>
                          {ord.status}
                        </span>
                      </td>

                      {/* Action Buttons: Add Payment, Edit and Delete */}
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {balance > 0 && (
                            <button
                              onClick={() => handleOpenPaymentModal(ord)}
                              title="Record date-wise payment / installment"
                              className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap"
                            >
                              <CreditCard className="w-3 h-3 text-emerald-400" />
                              <span>+ Pay</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenEditModal(ord)}
                            title="Edit Order Details"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 border border-transparent hover:border-blue-500/20 transition-all cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDeleteOrderModal(ord)}
                            title="Delete order record from database"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. Create Order Modal with Paid Amount Field */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-slate-800 rounded-2xl w-full max-w-lg p-5 shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-white text-sm">Create Customer Order</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs shrink-0">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col min-h-0 overflow-hidden text-xs">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto pr-2 py-3 space-y-3.5">
                {/* Product selection */}
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Select Product</label>
                  <select
                    value={selectedProductId}
                    onChange={handleProductChange}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-blue-500 font-medium cursor-pointer"
                  >
                  {allProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{p.price} | Stock: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              {/* Multi-Size Quantities Selector if product has sizes */}
              {hasSizes ? (
                <div className="bg-[#0B1120] border border-blue-500/30 rounded-xl p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div>
                      <label className="block text-white font-semibold text-xs flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-blue-400" />
                        <span>Size-Wise Quantities (All Sizes in 1 Order)</span>
                      </label>
                      <p className="text-[10px] text-slate-400">Enter quantity for each size or click Quick Fill below</p>
                    </div>

                    {/* Quick presets & Bulk Apply */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 font-medium">Quick Fill:</span>
                      <button
                        type="button"
                        onClick={() => handleApplyAllSizes(10)}
                        className="px-2 py-0.5 text-[11px] font-bold bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 hover:border-blue-500 text-blue-300 hover:text-white rounded transition-colors cursor-pointer"
                        title="Set all sizes to 10 pcs (or max available stock)"
                      >
                        ⚡ All 10 pcs
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyAllSizes(5)}
                        className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded transition-colors cursor-pointer"
                        title="Set all sizes to 5 pcs"
                      >
                        All 5 pcs
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyAllSizes(1)}
                        className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded transition-colors cursor-pointer"
                        title="Set all sizes to 1 pc"
                      >
                        All 1 pc
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyAllSizes(0)}
                        className="px-1.5 py-0.5 text-[11px] text-slate-400 hover:text-red-400 rounded transition-colors cursor-pointer"
                        title="Clear all quantities"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Sizes Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {selectedProduct.sizes.map((s, idx) => {
                      const sz = s.size || s.name;
                      const curQty = sizeQuantities[sz] || 0;
                      const isOver = curQty > s.stock;
                      const isFilled = curQty > 0;

                      return (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border transition-all ${
                            isOver
                              ? 'bg-red-950/30 border-red-500/50'
                              : isFilled
                              ? 'bg-blue-950/20 border-blue-500/40'
                              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-xs text-white">Size {sz}</span>
                            <span className={`text-[10px] font-semibold ${s.stock === 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                              {s.stock} left
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleSizeQtyChange(sz, Math.max(0, (parseInt(curQty) || 0) - 1))}
                              className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm cursor-pointer disabled:opacity-40"
                              disabled={curQty <= 0}
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min="0"
                              max={s.stock}
                              value={curQty === 0 ? '' : curQty}
                              placeholder="0"
                              onChange={(e) => handleSizeQtyChange(sz, e.target.value)}
                              className={`w-full text-center bg-[#10192E] border rounded px-1.5 py-1 text-xs font-bold text-white outline-none ${
                                isOver ? 'border-red-500 text-red-300' : 'border-slate-700 focus:border-blue-500'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSizeQtyChange(sz, (parseInt(curQty) || 0) + 1)}
                              className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm cursor-pointer disabled:opacity-40"
                              disabled={s.stock <= curQty}
                            >
                              +
                            </button>
                          </div>

                          {isOver && (
                            <div className="text-[9px] text-red-400 mt-1 font-medium text-center">
                              Only {s.stock} available!
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Bar for Multi-size selection */}
                  <div className="bg-[#10192E] rounded-lg p-2.5 flex items-center justify-between text-xs border border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Total Selected:</span>
                      <span className="font-bold text-white text-sm">
                        {totalUnits} <span className="text-[11px] font-normal text-slate-400">pcs</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Subtotal:</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        ₹{orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      {effectiveGstRate > 0 && (
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-medium">
                          +{effectiveGstRate}% GST
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Quantity for products without size variants */
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-400 font-medium">Quantity to Dispatch</label>
                    <span className="text-slate-400 text-[11px]">
                      Available Stock: <span className="text-emerald-400 font-bold">{selectedProduct?.stock || 0}</span>
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max={selectedProduct?.stock || 0}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                    required
                  />
                </div>
              )}

              {/* Subtotal, Rate per Piece & GST Calculation Panel */}
              <div className="bg-[#0B1120] border border-blue-500/40 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-emerald-400" />
                    <div>
                      <label className="block text-white font-semibold text-xs flex items-center gap-1.5">
                        <span>Rate &amp; GST Calculation (சப் டோட்டல் கணக்கீடு)</span>
                      </label>
                      <p className="text-[10px] text-slate-400">
                        Enter Rate per piece &amp; GST % to calculate Subtotal
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-300 bg-slate-800/80 px-2.5 py-0.5 rounded border border-slate-700">
                    {totalUnits} {totalUnits === 1 ? 'pc' : 'pcs'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* 1. Rate per piece */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-300 font-semibold text-[11px] flex items-center gap-1">
                        <Tag className="w-3 h-3 text-blue-400" />
                        <span>Rate per Piece (₹)</span>
                      </label>
                      <span className="text-[10px] text-slate-400">
                        MRP: ₹{selectedProduct?.price || 0}
                      </span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={unitPriceInput}
                        onChange={(e) => handleUnitPriceChange(e.target.value)}
                        placeholder="Rate per piece"
                        className="w-full bg-[#10192E] border border-slate-700 focus:border-blue-500 rounded-lg pl-7 pr-3 py-2 text-xs font-bold text-white outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* 2. GST percentage */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-300 font-semibold text-[11px] flex items-center gap-1">
                        <Percent className="w-3 h-3 text-emerald-400" />
                        <span>GST Percentage (%)</span>
                      </label>
                      {effectiveGstRate > 0 && (
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          +₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        max="100"
                        value={gstRateInput}
                        onChange={(e) => handleGstRateChange(e.target.value)}
                        placeholder="0"
                        className="w-full bg-[#10192E] border border-slate-700 focus:border-emerald-500 rounded-lg pl-3 pr-7 py-2 text-xs font-bold text-white outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                    </div>
                  </div>
                </div>

                {/* Quick GST % Presets */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[10px] text-slate-400 font-medium">Quick GST %:</span>
                  {[0, 5, 12, 18, 28].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleGstRateChange(String(pct))}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold border transition-all cursor-pointer ${
                        parseFloat(gstRateInput) === pct
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 font-extrabold shadow-sm'
                          : 'bg-slate-900/90 hover:bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {pct === 0 ? '0% (No GST)' : `${pct}%`}
                    </button>
                  ))}
                </div>

                {/* Live Breakdown and Subtotal Highlight Card */}
                <div className="bg-[#10192E] rounded-xl p-3 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                      <span className="text-slate-400">Base Amount:</span>
                      <span className="font-semibold text-white">
                        {totalUnits} pcs × ₹{effectiveUnitPrice.toLocaleString('en-IN')} = ₹{baseTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span>GST ({effectiveGstRate}%):</span>
                      <span className={effectiveGstRate > 0 ? "font-semibold text-emerald-400" : "text-slate-400"}>
                        + ₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">Subtotal (சப் டோட்டல்):</span>
                    <span className="font-black text-emerald-400 text-lg tracking-tight">
                      ₹{orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Name with Auto-Populate & Suggestions */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-400 font-medium flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>Customer Name</span>
                  </label>
                  {existingCustomers.length > 0 && (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Auto-suggest active ({existingCustomers.length} saved)
                    </span>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    list="customer-list-suggestions"
                    value={customerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomerName(val);
                      const matched = existingCustomers.find(c => c.name.toLowerCase() === val.trim().toLowerCase());
                      if (matched && matched.address) {
                        setAddress(matched.address);
                      }
                    }}
                    placeholder="Type or select existing customer..."
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold outline-none focus:border-blue-500"
                    required
                  />
                  <datalist id="customer-list-suggestions">
                    {existingCustomers.map((c, i) => (
                      <option key={i} value={c.name}>
                        {c.name} {c.address ? `• ${c.address}` : ''}
                      </option>
                    ))}
                  </datalist>
                  <datalist id="billing-mode-suggestions">
                    <option value="Bill Potted" />
                    <option value="Bill Podama" />
                    <option value="With Bill" />
                    <option value="Without Bill" />
                  </datalist>
                </div>

                {/* Quick Pick Existing Customer Chips */}
                {existingCustomers.length > 0 && (
                  <div className="mt-2 p-2 bg-[#0B1120] border border-slate-800/80 rounded-lg">
                    <div className="text-[10px] text-slate-400 mb-1.5 font-medium flex items-center justify-between">
                      <span>Recent / Existing Customers (Click to auto-populate):</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerName('');
                          setAddress('');
                        }}
                        className="text-blue-400 hover:underline text-[9px] cursor-pointer"
                      >
                        + New Customer
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {existingCustomers.map((c, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setCustomerName(c.name);
                            if (c.address) setAddress(c.address);
                          }}
                          className={`px-2 py-1 rounded text-[11px] font-medium border transition-all cursor-pointer flex items-center gap-1 ${
                            customerName.toLowerCase() === c.name.toLowerCase()
                              ? 'bg-blue-600/30 text-blue-200 border-blue-500 font-bold'
                              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                          }`}
                        >
                          <User className="w-2.5 h-2.5 text-blue-400" />
                          <span>{c.name}</span>
                          {c.totalDue > 0 && (
                            <span className="text-[9px] text-rose-400 font-bold">
                              (Due ₹{c.totalDue})
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-slate-400 font-medium mb-1">Delivery Destination Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. T Nagar, Chennai"
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* Paid Amount Input - Mandatory */}
              <div className={`p-3 bg-[#0B1120] rounded-xl border space-y-2 transition-all ${
                paidAmountInput === '' || paidAmountInput === null || paidAmountInput === undefined
                  ? 'border-rose-500/50 bg-rose-500/5 ring-1 ring-rose-500/20'
                  : 'border-slate-800'
              }`}>
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                    <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                    <span>Customer Paid Amount (₹)</span>
                    <span className="text-rose-400 font-bold text-[11px]">* (Mandatory)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setPaidAmountInput(String(orderTotal))}
                    className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                  >
                    Set Full Paid (₹{orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                  </button>
                </div>
                <input
                  type="number"
                  step="any"
                  min="0"
                  max={orderTotal}
                  required
                  value={paidAmountInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    const num = parseFloat(val);
                    if (!isNaN(num) && num > orderTotal) {
                      setAlertPopup({
                        isOpen: true,
                        title: 'Payment Amount Exceeds Total Bill!',
                        message: `Product Total Bill amount ₹${orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Neenga enter panna payment amount (₹${num.toLocaleString('en-IN')}) Total-ai vida athigamaaga irukku! Payment amount Total Bill-ku equal-aaga thaan irukkanum, athigamaaga irukka koodathu.`,
                        maxAllowed: orderTotal,
                        attempted: num,
                        onAutoFix: () => setPaidAmountInput(String(orderTotal))
                      });
                      setPaidAmountInput(String(orderTotal));
                      return;
                    }
                    setPaidAmountInput(val);
                  }}
                  placeholder={`e.g. 100 or 0`}
                  className={`w-full bg-[#10192E] border rounded-lg px-3 py-2 text-white font-bold outline-none transition-all ${
                    paidAmountInput === '' || paidAmountInput === null || paidAmountInput === undefined
                      ? 'border-rose-500/60 focus:border-rose-500 ring-1 ring-rose-500/20'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                {(paidAmountInput === '' || paidAmountInput === null || paidAmountInput === undefined) && (
                  <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1 pt-0.5">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>Customer Paid Amount is mandatory! Full payment-ku 'Set Full Paid' click pannalaam, illai 0 enter pannalaam.</span>
                  </p>
                )}

                {/* Calculation Summary */}
                <div className="pt-2 border-t border-slate-800/80 grid grid-cols-3 text-center gap-2">
                  <div>
                    <div className="text-[10px] text-slate-400">Total Invoice</div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      ₹ {orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-emerald-400">Customer Paid</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">
                      ₹ {(parseFloat(paidAmountInput) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-rose-400">Remaining Balance</div>
                    <div className="text-sm font-bold text-rose-400 mt-0.5">
                      ₹ {Math.max(0, orderTotal - (parseFloat(paidAmountInput) || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>

                {/* Payment Mode & Payment Notes */}
                <div className="pt-2.5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                  <div>
                    <label className="block text-[11px] text-slate-300 font-bold mb-1">
                      Payment Mode / Method
                    </label>
                    <select
                      value={(parseFloat(paidAmountInput) || 0) <= 0 ? '-' : createPaymentMethod}
                      onChange={(e) => setCreatePaymentMethod(e.target.value)}
                      disabled={(parseFloat(paidAmountInput) || 0) <= 0}
                      className={`w-full bg-[#10192E] border rounded-lg px-2.5 py-1.5 font-medium outline-none text-xs ${
                        (parseFloat(paidAmountInput) || 0) <= 0 
                          ? 'border-slate-800 text-slate-500 cursor-not-allowed bg-slate-900/50' 
                          : 'border-slate-700 text-white focus:border-emerald-500 cursor-pointer'
                      }`}
                    >
                      {(parseFloat(paidAmountInput) || 0) <= 0 && (
                        <option value="-">🚫 - None (₹0 Paid / Unpaid) -</option>
                      )}
                      <option value="Cash">💵 Cash</option>
                      <option value="UPI">📱 UPI / GPay / PhonePe</option>
                      <option value="Card">💳 Credit / Debit Card</option>
                      <option value="Bank Transfer">🏦 Bank Transfer</option>
                      <option value="Cheque">📑 Cheque</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-300 font-bold mb-1">
                      Payment Notes <span className="text-slate-500 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      disabled={(parseFloat(paidAmountInput) || 0) <= 0}
                      value={(parseFloat(paidAmountInput) || 0) <= 0 ? '' : createPaymentNote}
                      onChange={(e) => setCreatePaymentNote(e.target.value)}
                      placeholder={(parseFloat(paidAmountInput) || 0) <= 0 ? 'Not applicable for unpaid order' : 'e.g. Advance cash, GPay Ref, etc.'}
                      className={`w-full bg-[#10192E] border rounded-lg px-2.5 py-1.5 font-medium outline-none text-xs ${
                        (parseFloat(paidAmountInput) || 0) <= 0
                          ? 'border-slate-800 text-slate-500 cursor-not-allowed bg-slate-900/50 placeholder:text-slate-600'
                          : 'border-slate-700 text-white focus:border-emerald-500 placeholder:text-slate-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Billing Mode (2 Checkbox Labels in front + Code/Addition Input Tag joined) - Mandatory */}
              <div className={`p-3 bg-[#0B1120] border rounded-xl space-y-2 transition-all ${
                !isWithBill && !isWithoutBill
                  ? 'border-rose-500/50 bg-rose-500/5 ring-1 ring-rose-500/30'
                  : 'border-slate-700/80'
              }`}>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                    <span>Billing Mode</span>
                    <span className="text-rose-400 font-bold text-[11px]">* (Mandatory)</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Select 1 option (With Bill or Without Bill)
                  </span>
                </div>

                {/* 2 Mutually Exclusive Options: With Bill OR Without Bill */}
                <div className="flex flex-wrap items-center gap-2">
                  <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer select-none transition-all ${
                    isWithBill
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-xs'
                      : 'bg-[#10192E] text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="orderBillingModeChoice"
                      checked={isWithBill}
                      onChange={() => {
                        setIsWithBill(true);
                        setIsWithoutBill(false);
                      }}
                      className="w-4 h-4 accent-cyan-500 cursor-pointer"
                    />
                    <span>🧾 With Bill</span>
                  </label>

                  <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer select-none transition-all ${
                    isWithoutBill
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-xs'
                      : 'bg-[#10192E] text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="orderBillingModeChoice"
                      checked={isWithoutBill}
                      onChange={() => {
                        setIsWithoutBill(true);
                        setIsWithBill(false);
                      }}
                      className="w-4 h-4 accent-amber-500 cursor-pointer"
                    />
                    <span>📝 Without Bill</span>
                  </label>
                </div>

                {/* Warning if neither is selected */}
                {!isWithBill && !isWithoutBill && (
                  <div className="text-[11px] text-rose-400 font-medium flex items-center gap-1 bg-rose-500/10 px-2.5 py-1.5 rounded-lg border border-rose-500/30">
                    ⚠️ Please select either "With Bill" or "Without Bill" (Mandatory)
                  </div>
                )}

                {/* Addition Input Tag: starts empty, user types vera enna ennalum */}
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-medium">
                    Code / Addition <span className="text-slate-500">(Type vera enna ennalum - optional)</span>:
                  </label>
                  <input
                    type="text"
                    value={billCustomNote}
                    onChange={(e) => setBillCustomNote(e.target.value)}
                    placeholder="Type bill code / addition note (e.g. GST-001, Cash Memo, etc.)..."
                    className="w-full bg-[#10192E] border border-slate-700 rounded-lg px-3 py-2 text-white font-medium outline-none focus:border-blue-500 text-xs placeholder:text-slate-500"
                  />
                </div>

                {/* Live Joined Preview or Warning */}
                <div className="flex items-center justify-between pt-1 text-[11px] border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Joined Bill Mode:</span>
                    {getCombinedBillingType(isWithBill, isWithoutBill, billCustomNote) ? (
                      <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px]">
                        {getCombinedBillingType(isWithBill, isWithoutBill, billCustomNote)}
                      </span>
                    ) : (
                      <span className="text-rose-400 font-semibold text-[11px]">
                        ⚠️ Click a checkbox above to set Bill Mode
                      </span>
                    )}
                  </div>
                </div>
              </div>

                {/* Fulfillment Status */}
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Initial Order Status</label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-blue-500 cursor-pointer text-xs"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>

              {/* Sticky Action Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (hasSizes ? totalUnits <= 0 : (availableStock <= 0 || parseInt(quantity) <= 0))}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md shadow-blue-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Creating...' : 'Confirm Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Order & Payment Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-slate-800 rounded-2xl w-full max-w-lg p-5 shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-bold text-white text-sm">Edit Order &amp; Payment: {editForm.id}</h3>
                  <div className="text-[10px] text-slate-400">Update customer details, paid amount, and delivery status</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditOrder} className="flex-1 flex flex-col min-h-0 overflow-hidden text-xs">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto pr-2 py-3 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                {/* Customer Name */}
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Customer Name</label>
                  <input
                    type="text"
                    list="customer-list-suggestions"
                    value={editForm.customer}
                    onChange={(e) => setEditForm({ ...editForm, customer: e.target.value })}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-semibold"
                    required
                  />
                </div>

                {/* Items Summary */}
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Purchased Items</label>
                  <input
                    type="text"
                    value={editForm.items}
                    onChange={(e) => setEditForm({ ...editForm, items: e.target.value })}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Payment Breakdown Card */}
              <div className="p-3.5 bg-[#0B1120] border border-slate-800 rounded-xl space-y-3">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  <span>Payment Configuration (Paid &amp; Balance Due)</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Total Bill (Original Invoice - Fixed & Locked) */}
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-amber-400" />
                      <span>Total Invoice (Fixed)</span>
                    </label>
                    <div className="w-full bg-[#0B1120] border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-white font-bold flex items-center justify-between">
                      <span>₹ {Number(editForm.total || 0).toLocaleString('en-IN')}</span>
                      <span className="text-[9px] text-amber-400 font-semibold bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20 flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" />
                        Fixed
                      </span>
                    </div>
                  </div>

                  {/* Customer Paid */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-emerald-400 text-[11px]">Customer Paid (₹)</label>
                      <span className="text-[9px] text-slate-400">Max: ₹{editForm.total}</span>
                    </div>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      max={editForm.total}
                      value={editForm.paid}
                      onChange={(e) => handleEditPaidChange(e.target.value)}
                      className="w-full bg-[#10192E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-400 font-bold outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Remaining Balance */}
                  <div>
                    <label className="block text-rose-400 text-[11px] mb-1">Balance Due (₹)</label>
                    <div className="w-full bg-[#10192E] border border-slate-800 rounded-lg px-2.5 py-1.5 text-rose-400 font-extrabold">
                      ₹ {editForm.balance.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">Payment Status:</span>
                    <select
                      value={editForm.paymentStatus}
                      onChange={(e) => setEditForm({ ...editForm, paymentStatus: e.target.value })}
                      className="bg-[#10192E] border border-slate-700 text-white text-[11px] font-bold rounded px-2 py-1 outline-none"
                    >
                      <option value="Paid">Paid (Full)</option>
                      <option value="Partial">Partial (Meethi Pending)</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEditPaidChange(editForm.total)}
                    className="px-2.5 py-1 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 cursor-pointer"
                  >
                    Mark Fully Paid
                  </button>
                </div>

                {/* Payment Mode & Notes in Edit Modal */}
                <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  <div>
                    <label className="block text-[11px] text-slate-300 font-bold mb-1">
                      Payment Mode
                    </label>
                    <select
                      value={Number(editForm.paid || 0) <= 0 ? '-' : (editForm.paymentMethod || 'Cash')}
                      onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}
                      disabled={Number(editForm.paid || 0) <= 0}
                      className={`w-full bg-[#10192E] border rounded-lg px-2.5 py-1.5 font-medium outline-none text-xs ${
                        Number(editForm.paid || 0) <= 0
                          ? 'border-slate-800 text-slate-500 cursor-not-allowed bg-slate-900/50'
                          : 'border-slate-700 text-white focus:border-emerald-500 cursor-pointer'
                      }`}
                    >
                      {Number(editForm.paid || 0) <= 0 && (
                        <option value="-">🚫 - None (₹0 Paid / Unpaid) -</option>
                      )}
                      <option value="Cash">💵 Cash</option>
                      <option value="UPI">📱 UPI / GPay / PhonePe</option>
                      <option value="Card">💳 Credit / Debit Card</option>
                      <option value="Bank Transfer">🏦 Bank Transfer</option>
                      <option value="Cheque">📑 Cheque</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-300 font-bold mb-1">
                      Payment Notes <span className="text-slate-500 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      disabled={Number(editForm.paid || 0) <= 0}
                      value={Number(editForm.paid || 0) <= 0 ? '' : (editForm.paymentNote || '')}
                      onChange={(e) => setEditForm({ ...editForm, paymentNote: e.target.value })}
                      placeholder={Number(editForm.paid || 0) <= 0 ? 'Not applicable for unpaid order' : 'e.g. Full settlement, Ref #, etc.'}
                      className={`w-full bg-[#10192E] border rounded-lg px-2.5 py-1.5 font-medium outline-none text-xs ${
                        Number(editForm.paid || 0) <= 0
                          ? 'border-slate-800 text-slate-500 cursor-not-allowed bg-slate-900/50 placeholder:text-slate-600'
                          : 'border-slate-700 text-white focus:border-emerald-500 placeholder:text-slate-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Fulfillment Status */}
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Fulfillment Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-blue-500 cursor-pointer text-xs"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Delivery Address */}
                <div className="md:col-span-2">
                  <label className="block text-slate-400 font-medium mb-1">Delivery Address</label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 text-xs"
                  />
                </div>
              </div>

              {/* Billing Mode (2 Checkbox Labels in front + Code/Addition Input Tag joined) - Mandatory */}
              <div className={`p-3 bg-[#0B1120] border rounded-xl space-y-2 transition-all ${
                !editIsWithBill && !editIsWithoutBill
                  ? 'border-rose-500/50 bg-rose-500/5 ring-1 ring-rose-500/30'
                  : 'border-slate-700/80'
              }`}>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                    <span>Billing Mode</span>
                    <span className="text-rose-400 font-bold text-[11px]">* (Mandatory)</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Select 1 option (With Bill or Without Bill)
                  </span>
                </div>

                {/* 2 Mutually Exclusive Options: With Bill OR Without Bill */}
                <div className="flex flex-wrap items-center gap-2">
                  <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer select-none transition-all ${
                    editIsWithBill
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-xs'
                      : 'bg-[#10192E] text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="editOrderBillingModeChoice"
                      checked={editIsWithBill}
                      onChange={() => {
                        setEditIsWithBill(true);
                        setEditIsWithoutBill(false);
                      }}
                      className="w-4 h-4 accent-cyan-500 cursor-pointer"
                    />
                    <span>🧾 With Bill</span>
                  </label>

                  <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer select-none transition-all ${
                    editIsWithoutBill
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-xs'
                      : 'bg-[#10192E] text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="editOrderBillingModeChoice"
                      checked={editIsWithoutBill}
                      onChange={() => {
                        setEditIsWithoutBill(true);
                        setEditIsWithBill(false);
                      }}
                      className="w-4 h-4 accent-amber-500 cursor-pointer"
                    />
                    <span>📝 Without Bill</span>
                  </label>
                </div>

                {/* Warning if neither is selected */}
                {!editIsWithBill && !editIsWithoutBill && (
                  <div className="text-[11px] text-rose-400 font-medium flex items-center gap-1 bg-rose-500/10 px-2.5 py-1.5 rounded-lg border border-rose-500/30">
                    ⚠️ Please select either "With Bill" or "Without Bill" (Mandatory)
                  </div>
                )}

                {/* Addition Input Tag: starts empty or with parsed note, user types vera enna ennalum */}
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-medium">
                    Code / Addition <span className="text-slate-500">(Type vera enna ennalum - optional)</span>:
                  </label>
                  <input
                    type="text"
                    value={editBillCustomNote}
                    onChange={(e) => setEditBillCustomNote(e.target.value)}
                    placeholder="Type bill code / addition note (e.g. GST-001, Cash Memo, etc.)..."
                    className="w-full bg-[#10192E] border border-slate-700 rounded-lg px-3 py-2 text-white font-medium outline-none focus:border-blue-500 text-xs placeholder:text-slate-500"
                  />
                </div>

                {/* Live Joined Preview or Warning */}
                <div className="flex items-center justify-between pt-1 text-[11px] border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Joined Bill Mode:</span>
                    {getCombinedBillingType(editIsWithBill, editIsWithoutBill, editBillCustomNote) ? (
                      <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px]">
                        {getCombinedBillingType(editIsWithBill, editIsWithoutBill, editBillCustomNote)}
                      </span>
                    ) : (
                      <span className="text-rose-400 font-semibold text-[11px]">
                        ⚠️ Click a checkbox above to set Bill Mode
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md shadow-blue-600/30 cursor-pointer"
                >
                  {isSavingEdit ? 'Saving...' : 'Save Order Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Customer Purchase & Payment Ledger Popup Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0F172A] border border-blue-500/30 rounded-2xl w-full max-w-5xl shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150 my-auto">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-[#131F37] shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/30 text-blue-400 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-bold text-white">{selectedCustomerName}</h2>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold border border-blue-500/30 whitespace-nowrap">
                      Customer Ledger Account
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate max-w-[280px] sm:max-w-md">{customerLedger?.deliveryAddress || 'Registered Client'}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsCustomerModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-xs">
              {isLoadingLedger ? (
                <div className="py-12 text-center text-slate-400">
                  Loading customer purchase &amp; payment ledger...
                </div>
              ) : (
                <>
                  {/* 4 KPI Summary Cards for Customer */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-[#10192E] border border-slate-800 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Total Orders</div>
                      <div className="text-xl font-bold text-white mt-1">
                        {customerLedger?.orderCount || 0}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Purchases recorded</div>
                    </div>

                    <div className="p-3.5 bg-[#10192E] border border-slate-800 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Total Billed</div>
                      <div className="text-xl font-bold text-white mt-1">
                        ₹ {Number(customerLedger?.totalSpent || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Total purchase value</div>
                    </div>

                    <div className="p-3.5 bg-[#10192E] border border-emerald-500/30 rounded-xl">
                      <div className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider">Total Paid</div>
                      <div className="text-xl font-bold text-emerald-400 mt-1">
                        ₹ {Number(customerLedger?.totalPaid || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Amount received</div>
                    </div>

                    <div className="p-3.5 bg-[#10192E] border border-amber-500/40 rounded-xl">
                      <div className="text-[10px] text-amber-400 font-medium uppercase tracking-wider">Pending Balance Due</div>
                      <div className="text-xl font-bold text-amber-400 mt-1">
                        ₹ {Number(customerLedger?.totalBalance || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {Number(customerLedger?.totalBalance || 0) > 0 ? 'Remaining to collect' : 'All Clear!'}
                      </div>
                    </div>
                  </div>

                  {/* Date-wise Purchase Table */}
                  <div className="bg-[#10192E] border border-slate-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
                      <h3 className="font-bold text-white text-xs flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                        <span>Date-Wise Purchase &amp; Payment Timeline</span>
                      </h3>
                      <span className="text-[10px] text-slate-400">
                        {(customerLedger?.orders || []).length} recorded invoice(s)
                      </span>
                    </div>

                    {(!customerLedger?.orders || customerLedger.orders.length === 0) ? (
                      <div className="py-8 text-center text-slate-500 italic">
                        No previous purchases found for this customer.
                      </div>
                    ) : (
                      <div className="overflow-x-auto -mx-4 px-4 pb-2">
                        <table className="w-full text-left text-xs min-w-[980px] border-collapse">
                          <thead>
                            <tr className="text-slate-400 border-b border-slate-800 text-[10px] font-medium uppercase tracking-wider">
                              <th className="py-2.5 px-3 whitespace-nowrap">Date / Time</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Order ID</th>
                              <th className="py-2.5 px-3 min-w-[200px]">Product &amp; Size Details</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Bill (₹)</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Paid (₹)</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Balance Due (₹)</th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap">Status</th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {customerLedger.orders.map((ord) => {
                              const total = Number(ord.total || 0);
                              const paid = Number(ord.paid !== undefined ? ord.paid : total);
                              const balance = Number(ord.balance !== undefined ? ord.balance : Math.max(0, total - paid));
                              const payStatus = ord.paymentStatus || (balance <= 0 ? 'Paid' : (paid > 0 ? 'Partial' : 'Unpaid'));

                              return (
                                <tr key={ord.id} className="hover:bg-slate-800/30 transition-colors">
                                  <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px] whitespace-nowrap">{ord.date}</td>
                                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                                    <div className="text-blue-400 font-semibold">{ord.id}</div>
                                    <div className="mt-0.5">
                                      {(() => {
                                        const bt = (ord.billingType || 'With Bill').trim();
                                        const lower = bt.toLowerCase();
                                        const isWithout = lower.includes('without') || lower.includes('podama');
                                        const isWith = lower.includes('with bill') || lower.includes('potted') || (lower.includes('with') && !lower.includes('without'));

                                        if (isWith && isWithout) {
                                          return (
                                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 whitespace-nowrap">
                                              {bt}
                                            </span>
                                          );
                                        }
                                        return isWithout ? (
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                                            {bt}
                                          </span>
                                        ) : (
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                                            {bt}
                                          </span>
                                        );
                                      })()}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3 text-white font-medium min-w-[200px] max-w-[260px] break-words whitespace-normal">{ord.items}</td>
                                  <td className="py-2.5 px-3 text-right font-bold text-white whitespace-nowrap">₹ {total.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                    <div className="font-bold text-emerald-400">
                                      ₹ {paid.toLocaleString('en-IN')}
                                    </div>
                                    {(ord.paymentMethod || ord.paymentNote) && (
                                      <div className="flex flex-col items-end gap-1 mt-0.5">
                                        {ord.paymentMethod && (
                                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">
                                            {ord.paymentMethod.toLowerCase().includes('upi') || ord.paymentMethod.toLowerCase().includes('gpay') ? '📱 ' :
                                             ord.paymentMethod.toLowerCase().includes('card') ? '💳 ' :
                                             ord.paymentMethod.toLowerCase().includes('bank') ? '🏦 ' :
                                             ord.paymentMethod.toLowerCase().includes('cheque') ? '📑 ' : '💵 '}
                                            <span>{ord.paymentMethod}</span>
                                          </span>
                                        )}
                                        {ord.paymentNote && ord.paymentNote.trim() && (
                                          <span 
                                            title={ord.paymentNote}
                                            className="text-[9px] text-slate-400 font-medium max-w-[120px] truncate bg-[#0B1120] px-1 py-0.5 rounded border border-slate-800 whitespace-nowrap"
                                          >
                                            📝 {ord.paymentNote}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                    {ord.payments && ord.payments.length > 0 && (
                                      <div className="flex flex-col items-end gap-0.5 mt-1">
                                        {ord.payments.map((p, pIdx) => (
                                          <span 
                                            key={p.id || pIdx} 
                                            title={`${p.method || 'Cash'}: ₹${p.amount} on ${p.date} ${p.note ? '• ' + p.note : ''}`}
                                            className="text-[9px] text-emerald-300 font-mono bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-1 whitespace-nowrap"
                                          >
                                            <Calendar className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                                            <span>{p.date}: ₹{Number(p.amount).toLocaleString('en-IN')}</span>
                                            {p.id && (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleOpenDeletePaymentModal(p);
                                                }}
                                                title={`Delete payment of ₹${p.amount} on ${p.date}`}
                                                className="ml-1 p-0.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 rounded transition-colors cursor-pointer"
                                              >
                                                <Trash2 className="w-2.5 h-2.5" />
                                              </button>
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                    {balance > 0 ? (
                                      <span className="font-extrabold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 whitespace-nowrap">
                                        ₹ {balance.toLocaleString('en-IN')}
                                      </span>
                                    ) : (
                                      <span className="text-emerald-400 font-medium whitespace-nowrap">₹ 0 (Paid)</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${
                                      payStatus === 'Paid'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                        : payStatus === 'Partial'
                                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                    }`}>
                                      {payStatus}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                    <div className="flex items-center justify-center gap-1.5">
                                      {balance > 0 && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleOpenPaymentModal(ord)}
                                            title="Add payment installment with date picker"
                                            className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer flex items-center gap-1 shadow-xs whitespace-nowrap"
                                          >
                                            <Plus className="w-2.5 h-2.5" />
                                            <span>Pay</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleQuickSettle(ord)}
                                            title="Mark remaining balance as fully paid on today's date"
                                            className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer whitespace-nowrap"
                                          >
                                            Settle
                                          </button>
                                        </>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIsCustomerModalOpen(false);
                                          handleOpenEditModal(ord);
                                        }}
                                        title="Edit this order"
                                        className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleOpenDeleteOrderModal(ord)}
                                        title="Delete this order"
                                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3 text-rose-400" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Dedicated Date-Wise Payment Receipts Ledger */}
                  {customerLedger?.allPayments && customerLedger.allPayments.length > 0 && (
                    <div className="bg-[#10192E] border border-slate-800 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
                        <h3 className="font-bold text-white text-xs flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Date-Wise Payment Receipts Ledger (Receipts on Date)</span>
                        </h3>
                        <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap">
                          {customerLedger.allPayments.length} payment installment(s) received
                        </span>
                      </div>

                      <div className="overflow-x-auto -mx-4 px-4 pb-2">
                        <table className="w-full text-left text-xs min-w-[780px] border-collapse">
                          <thead>
                            <tr className="text-slate-400 border-b border-slate-800 text-[10px] font-medium uppercase tracking-wider">
                              <th className="py-2.5 px-3 whitespace-nowrap">Payment Date</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Order Ref</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Amount Received (₹)</th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap">Payment Mode</th>
                              <th className="py-2.5 px-3 min-w-[180px]">Note / Installment Info</th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap">Receipt Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {customerLedger.allPayments.map((pay, pIdx) => (
                              <tr key={pay.id || pIdx} className="hover:bg-slate-800/30 transition-colors">
                                <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold whitespace-nowrap">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-emerald-400 shrink-0" />
                                    <span>{pay.date}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 font-mono text-blue-400 whitespace-nowrap">{pay.orderId}</td>
                                <td className="py-2.5 px-3 text-right font-extrabold text-emerald-400 whitespace-nowrap">
                                  ₹ {Number(pay.amount || 0).toLocaleString('en-IN')}
                                </td>
                                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20 whitespace-nowrap">
                                    {pay.method || 'Cash'}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-slate-300 font-medium min-w-[180px]">{pay.note || 'Installment Payment'}</td>
                                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                  <div className="flex items-center justify-center gap-2">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1 w-max whitespace-nowrap">
                                      <CheckCircle2 className="w-2.5 h-2.5" />
                                      <span>Cleared on Date</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenDeletePaymentModal(pay)}
                                      title={`Delete payment receipt of ₹${Number(pay.amount || 0).toLocaleString('en-IN')} on ${pay.date}`}
                                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 hover:text-rose-300 border border-rose-500/30 hover:border-rose-500/50 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shadow-xs"
                                    >
                                      <Trash2 className="w-2.5 h-2.5 text-rose-400" />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-[#131F37] flex items-center justify-between">
              <div className="text-[11px] text-slate-400">
                Installment payments and customer ledger balances are synced directly in PostgreSQL.
              </div>
              <button
                onClick={() => setIsCustomerModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer border border-slate-700/60 shadow-xs transition-colors"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Dedicated Date-Wise Payment Installment Modal */}
      {isPaymentModalOpen && paymentOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-emerald-500/30 rounded-2xl w-full max-w-lg p-5 shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">
                    Record Payment Installment: {paymentOrder.id}
                  </h3>
                  <div className="text-[10px] text-slate-400">
                    Mark payment received on today, tomorrow, or any custom date.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paymentSuccessMsg && (
              <div className="mt-3 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{paymentSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="flex-1 flex flex-col min-h-0 overflow-hidden text-xs">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto pr-2 py-3 space-y-3.5">
                {/* Order & Customer Summary Header */}
              <div className="p-3 bg-[#0B1120] border border-slate-800 rounded-xl grid grid-cols-2 gap-2 text-slate-300">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Customer Name</div>
                  <div className="text-white font-bold text-sm mt-0.5">{paymentForm.customerName || paymentOrder.customer}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Purchased Items</div>
                  <div className="text-slate-200 font-medium truncate mt-0.5">{paymentOrder.items}</div>
                </div>
              </div>

              {/* Outstanding Financials */}
              <div className="p-3 bg-[#0B1120] border border-slate-800 rounded-xl grid grid-cols-3 text-center gap-2">
                <div>
                  <div className="text-[10px] text-slate-400">Total Invoice</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    ₹ {Number(paymentOrder.total || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-emerald-400">Already Paid</div>
                  <div className="text-sm font-bold text-emerald-400 mt-0.5">
                    ₹ {Number(paymentOrder.paid !== undefined ? paymentOrder.paid : paymentOrder.total || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-rose-400 font-bold">Remaining Due</div>
                  <div className="text-sm font-extrabold text-rose-400 mt-0.5">
                    ₹ {Number(paymentOrder.balance !== undefined ? paymentOrder.balance : 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Payment Date Selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>Payment Date (Receipt Date)</span>
                  </label>
                  <span className="text-[10px] text-blue-400">Neenga entha date venumnaalum choose pannalaam</span>
                </div>
                <input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold outline-none focus:border-blue-500 cursor-pointer"
                  required
                />
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-500">Quick Date:</span>
                  <button
                    type="button"
                    onClick={() => setPaymentForm({ ...paymentForm, paymentDate: getLocalDateString(new Date()) })}
                    className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Today ({getLocalDateString(new Date())})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() + 1);
                      setPaymentForm({ ...paymentForm, paymentDate: getLocalDateString(d) });
                    }}
                    className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 cursor-pointer"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() - 1);
                      setPaymentForm({ ...paymentForm, paymentDate: getLocalDateString(d) });
                    }}
                    className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Yesterday
                  </button>
                </div>
              </div>

              {/* Payment Amount Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-400 font-medium flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Payment Installment Amount (₹)</span>
                  </label>
                  <span className="text-[10px] text-rose-400">
                    Max Due: ₹{paymentOrder.balance}
                  </span>
                </div>
                <input
                  type="number"
                  step="any"
                  min="1"
                  max={paymentOrder.balance}
                  value={paymentForm.amount}
                  onChange={(e) => {
                    const val = e.target.value;
                    const num = parseFloat(val);
                    const curBal = Number(paymentOrder.balance !== undefined ? paymentOrder.balance : paymentOrder.total || 0);
                    if (!isNaN(num) && num > curBal) {
                      setAlertPopup({
                        isOpen: true,
                        title: 'Installment Exceeds Remaining Balance!',
                        message: `Intha order-ku pending balance ₹${curBal.toLocaleString('en-IN')} mattumey irukku. Neenga enter panna amount (₹${num.toLocaleString('en-IN')}) balance-ai vida athigamaaga irukku! Payment amount balance-ku equal-aaga thaan irukkanum, athigamaaga irukka mudiyathu.`,
                        maxAllowed: curBal,
                        attempted: num,
                        onAutoFix: () => setPaymentForm(prev => ({ ...prev, amount: String(curBal) }))
                      });
                      setPaymentForm({ ...paymentForm, amount: String(curBal) });
                      return;
                    }
                    setPaymentForm({ ...paymentForm, amount: val });
                  }}
                  placeholder="e.g. 100 or 260"
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-emerald-400 font-extrabold text-sm outline-none focus:border-emerald-500"
                  required
                />
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-500">Quick Fill:</span>
                  <button
                    type="button"
                    onClick={() => setPaymentForm({ ...paymentForm, amount: String(paymentOrder.balance) })}
                    className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold cursor-pointer"
                  >
                    Full Balance (₹{paymentOrder.balance})
                  </button>
                  {Number(paymentOrder.balance) > 100 && (
                    <button
                      type="button"
                      onClick={() => setPaymentForm({ ...paymentForm, amount: '100' })}
                      className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    >
                      ₹ 100
                    </button>
                  )}
                  {Number(paymentOrder.balance) > 200 && (
                    <button
                      type="button"
                      onClick={() => setPaymentForm({ ...paymentForm, amount: '200' })}
                      className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    >
                      ₹ 200
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Method & Note */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Payment Method</label>
                  <select
                    value={paymentForm.paymentMethod}
                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="GPay / UPI">GPay / UPI</option>
                    <option value="PhonePe">PhonePe</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Note / Description</label>
                  <input
                    type="text"
                    value={paymentForm.note}
                    onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
                    placeholder="e.g. 2nd Installment"
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Dynamic Summary Note */}
              <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-300">
                Recording <span className="font-bold text-white">₹ {parseFloat(paymentForm.amount) || 0}</span> on date <span className="font-bold text-white font-mono">{paymentForm.paymentDate}</span>. Remaining balance after this payment will be <span className="font-bold text-amber-300">₹ {Math.max(0, Number(paymentOrder.balance || 0) - (parseFloat(paymentForm.amount) || 0)).toLocaleString('en-IN')}</span>.
              </div>
            </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRecordingPayment}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isRecordingPayment ? 'Recording...' : `Record Payment on ${paymentForm.paymentDate}`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Warning Alert Popup Modal for Overpayment Limit */}
      {alertPopup.isOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs z-70 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border-2 border-rose-500/80 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40 shrink-0">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-white text-base">
                    {alertPopup.title || 'Payment Limit Exceeded!'}
                  </h3>
                  <button
                    onClick={() => setAlertPopup({ isOpen: false, title: '', message: '', maxAllowed: 0, attempted: 0, onAutoFix: null })}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-slate-200 text-xs mt-2 leading-relaxed font-medium">
                  {alertPopup.message}
                </p>

                {/* Amount Comparison Breakdown */}
                <div className="mt-3.5 p-3 rounded-xl bg-[#0B1120] border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-[11px] text-slate-400">Total Bill / Max Payable:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      ₹ {Number(alertPopup.maxAllowed || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-rose-400 font-bold">
                    <span className="text-[11px] text-slate-400">Attempted Payment:</span>
                    <span className="font-mono text-sm">
                      ₹ {Number(alertPopup.attempted || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 text-[11px] text-amber-400 flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                    <span>Payment amount Total Bill-ku equal-aaga thaan irukka vendum. Athigamaaga irukka koodathu!</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center justify-end gap-2.5">
                  {alertPopup.onAutoFix && (
                    <button
                      type="button"
                      onClick={() => {
                        alertPopup.onAutoFix();
                        setAlertPopup({ isOpen: false, title: '', message: '', maxAllowed: 0, attempted: 0, onAutoFix: null });
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/30 cursor-pointer flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Set Exact Amount (₹{Number(alertPopup.maxAllowed || 0).toLocaleString('en-IN')})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAlertPopup({ isOpen: false, title: '', message: '', maxAllowed: 0, attempted: 0, onAutoFix: null })}
                    className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    OK, Seriyana Amount Kodukuren
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Custom Delete Payment Receipt & Restock Modal */}
      {deletePaymentTarget && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs z-[60] flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-rose-500/40 rounded-2xl w-full max-w-md p-5 shadow-2xl relative animate-in fade-in zoom-in duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Delete Payment Receipt?</h3>
                  <p className="text-[11px] text-slate-400">Order Ref: <span className="font-mono text-blue-400 font-semibold">{deletePaymentTarget.orderId}</span></p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeletePaymentTarget(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Payment Details Card */}
            <div className="p-3 bg-[#0B1120] border border-slate-800 rounded-xl my-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Amount:</span>
                <span className="text-emerald-400 font-extrabold text-sm">
                  ₹ {Number(deletePaymentTarget.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Date:</span>
                <span className="font-mono text-white font-medium">{deletePaymentTarget.date}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Payment Mode:</span>
                <span className="text-slate-200">{deletePaymentTarget.method || 'Cash'}</span>
              </div>
              {deletePaymentTarget.note && (
                <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Note:</span>
                  <span className="text-slate-300 italic truncate max-w-[200px]">{deletePaymentTarget.note}</span>
                </div>
              )}
            </div>

            {/* Restock Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/30 cursor-pointer transition-colors mb-3">
              <input
                type="checkbox"
                checked={deletePaymentRestock}
                onChange={(e) => setDeletePaymentRestock(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-blue-500 focus:ring-0 focus:outline-none cursor-pointer accent-blue-500"
              />
              <div className="text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-blue-400" />
                  Restock product quantity back to inventory
                </span>
                <span className="text-[11px] text-slate-300 block mt-1 leading-relaxed">
                  {deletePaymentRestock ? (
                    <span className="text-emerald-400 font-medium">✓ Restock ON: Order items will be added back to stock inventory and payment deleted.</span>
                  ) : (
                    <span className="text-slate-400">✗ Restock OFF: Only amount will be deleted and order balance restored. Stock will NOT change.</span>
                  )}
                </span>
              </div>
            </label>

            {/* Note text */}
            <div className="text-[11px] text-slate-400 mb-4 px-1">
              This will remove the payment installment and restore the remaining balance for this order.
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeletePaymentTarget(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingPayment}
                onClick={handleConfirmDeletePayment}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingPayment ? 'Deleting...' : (deletePaymentRestock ? 'Delete & Restock' : 'Delete Payment')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Custom Delete Order & Restock Modal */}
      {deleteOrderTarget && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs z-[60] flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-rose-500/40 rounded-2xl w-full max-w-md p-5 shadow-2xl relative animate-in fade-in zoom-in duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Delete Order?</h3>
                  <p className="text-[11px] text-slate-400">Order ID: <span className="font-mono text-blue-400 font-semibold">{deleteOrderTarget.id}</span></p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteOrderTarget(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Details Card */}
            <div className="p-3 bg-[#0B1120] border border-slate-800 rounded-xl my-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Customer:</span>
                <span className="text-white font-medium">{deleteOrderTarget.customer || deleteOrderTarget.customerName || 'Customer'}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Items:</span>
                <span className="text-slate-200 font-medium truncate max-w-[220px]" title={deleteOrderTarget.items || deleteOrderTarget.itemsSummary}>
                  {deleteOrderTarget.items || deleteOrderTarget.itemsSummary}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Bill:</span>
                <span className="text-emerald-400 font-extrabold text-sm">
                  ₹ {Number(deleteOrderTarget.total || deleteOrderTarget.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              {Number(deleteOrderTarget.paid || deleteOrderTarget.paidAmount || 0) > 0 && (
                <div className="flex justify-between text-slate-400">
                  <span>Paid:</span>
                  <span className="font-mono text-emerald-400">
                    ₹ {Number(deleteOrderTarget.paid || deleteOrderTarget.paidAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            {/* Restock Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/30 cursor-pointer transition-colors mb-3">
              <input
                type="checkbox"
                checked={deleteOrderRestock}
                onChange={(e) => setDeleteOrderRestock(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-blue-500 focus:ring-0 focus:outline-none cursor-pointer accent-blue-500"
              />
              <div className="text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-blue-400" />
                  Restock products back to inventory
                </span>
                <span className="text-[11px] text-slate-300 block mt-1 leading-relaxed">
                  {deleteOrderRestock ? (
                    <span className="text-emerald-400 font-medium">✓ Restock ON: Order items will be added back to stock inventory and order deleted.</span>
                  ) : (
                    <span className="text-slate-400">✗ Restock OFF: Only order and amount will be deleted. Product stock will NOT change.</span>
                  )}
                </span>
              </div>
            </label>

            {/* Note text */}
            <div className="text-[11px] text-slate-400 mb-4 px-1">
              Delete order {deleteOrderTarget.id}? This record and its payments will be permanently removed from database.
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteOrderTarget(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingOrder}
                onClick={handleConfirmDeleteOrder}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingOrder ? 'Deleting...' : (deleteOrderRestock ? 'Delete & Restock' : 'Delete Order')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
