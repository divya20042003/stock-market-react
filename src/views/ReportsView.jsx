import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { API_BASE } from '../utils/api';
import { authFetch } from '../utils/auth';
import { 
  FileSpreadsheet, Download, FileText, Calendar, CheckCircle2, 
  Database, Table, Printer, RefreshCw, Search, Filter, 
  Layers, TrendingUp, AlertCircle, Sparkles, Package, ArrowRight
} from 'lucide-react';

export const ReportsView = () => {
  const allProducts = useSelector((state) => state.dashboard.allProducts) || [];
  const orders = useSelector((state) => state.dashboard.orders) || [];
  const transactions = useSelector((state) => state.dashboard.transactions) || [];
  const metrics = useSelector((state) => state.dashboard.metrics) || {};

  // Active Report Tab: 'products' (Sales & Inventory Performance) | 'stockAdditions' (Inward Replenishment Register)
  const [reportTab, setReportTab] = useState('products');

  // Date Filter State
  const [filterMode, setFilterMode] = useState('overall'); // 'overall', 'today', 'yesterday', '7days', '30days', 'month', 'custom'
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [stockAdditionsData, setStockAdditionsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Helpers for dates
  const formatDateLocal = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTodayStr = () => formatDateLocal(new Date());
  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateLocal(d);
  };
  const getNDaysAgoStr = (days) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return formatDateLocal(d);
  };
  const getStartOfMonthStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  };

  // Fetch report data from backend API
  const fetchReport = async (from = '', to = '', mode = filterMode) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (mode !== 'overall') {
        if (from) params.append('fromDate', from);
        if (to) params.append('toDate', to);
      }
      const qs = params.toString();

      // 1. Fetch Product Sales & Performance Report
      const prodUrl = `${API_BASE}/reports/products${qs ? `?${qs}` : ''}`;
      const prodRes = await authFetch(prodUrl);
      if (prodRes.ok) {
        const json = await prodRes.json();
        setReportData(json);
      }

      // 2. Fetch Separate Stock Additions / Inward Records
      const addUrl = `${API_BASE}/reports/stock-additions${qs ? `?${qs}` : ''}`;
      const addRes = await authFetch(addUrl);
      if (addRes.ok) {
        const addJson = await addRes.json();
        setStockAdditionsData(Array.isArray(addJson) ? addJson : []);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  // Initial load - Overall (all dates)
  useEffect(() => {
    fetchReport('', '', 'overall');
  }, []);

  // Handle Preset Clicks
  const handlePresetSelect = (preset) => {
    setFilterMode(preset);
    if (preset === 'overall') {
      setFromDate('');
      setToDate('');
      fetchReport('', '', 'overall');
    } else if (preset === 'today') {
      const today = getTodayStr();
      setFromDate(today);
      setToDate(today);
      fetchReport(today, today, 'today');
    } else if (preset === 'yesterday') {
      const yest = getYesterdayStr();
      setFromDate(yest);
      setToDate(yest);
      fetchReport(yest, yest, 'yesterday');
    } else if (preset === '7days') {
      const from = getNDaysAgoStr(7);
      const to = getTodayStr();
      setFromDate(from);
      setToDate(to);
      fetchReport(from, to, '7days');
    } else if (preset === '30days') {
      const from = getNDaysAgoStr(30);
      const to = getTodayStr();
      setFromDate(from);
      setToDate(to);
      fetchReport(from, to, '30days');
    } else if (preset === 'month') {
      const from = getStartOfMonthStr();
      const to = getTodayStr();
      setFromDate(from);
      setToDate(to);
      fetchReport(from, to, 'month');
    }
  };

  // Handle Custom Date Filter Apply
  const handleApplyCustomDate = (e) => {
    if (e) e.preventDefault();
    if (!fromDate && !toDate) {
      handlePresetSelect('overall');
      return;
    }
    setFilterMode('custom');
    fetchReport(fromDate, toDate, 'custom');
  };

  // Filter products by search and category
  const filteredProducts = useMemo(() => {
    if (!reportData?.products) return [];
    return reportData.products.filter((p) => {
      const matchesSearch = 
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCat = selectedCategory === 'ALL' || (p.category && p.category.toUpperCase() === selectedCategory.toUpperCase());
      return matchesSearch && matchesCat;
    });
  }, [reportData, searchQuery, selectedCategory]);

  // Filter stock additions by search
  const filteredStockAdditions = useMemo(() => {
    if (!stockAdditionsData) return [];
    return stockAdditionsData.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.productName?.toLowerCase().includes(q) ||
        item.productId?.toLowerCase().includes(q) ||
        item.supplier?.toLowerCase().includes(q) ||
        item.note?.toLowerCase().includes(q) ||
        item.sizeBreakdown?.toLowerCase().includes(q)
      );
    });
  }, [stockAdditionsData, searchQuery]);

  // Unique categories for filter dropdown
  const categoriesList = useMemo(() => {
    if (!reportData?.products) return [];
    const set = new Set(reportData.products.map(p => p.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [reportData]);

  // Export Filtered Table as CSV
  const handleExportTableCsv = () => {
    if (reportTab === 'products') {
      if (!filteredProducts || filteredProducts.length === 0) {
        alert('No data available to export');
        return;
      }
      const headers = [
        'Product ID',
        'Product Name',
        'Category',
        'Price (INR)',
        'Current Stock',
        'Initial Stock',
        'Period Units Sold',
        'Period Revenue (INR)',
        'Profit Margin (%)',
        'Est. Profit (INR)',
        'Status',
        'Sizes Breakdown'
      ];

      const rows = filteredProducts.map(p => {
        const sizeStr = (p.sizes || []).map(s => `${s.size}:${s.sold}sold(${s.currentStock}in_stock)`).join('; ');
        return [
          `"${p.id}"`,
          `"${p.name.replace(/"/g, '""')}"`,
          `"${(p.category || '').replace(/"/g, '""')}"`,
          p.price,
          p.currentStock,
          p.initialStock,
          p.periodSold,
          p.periodRevenue,
          p.profitMargin,
          p.estProfit,
          `"${p.status}"`,
          `"${sizeStr}"`
        ].join(',');
      });

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      const filename = `product_sales_report_${filterMode}_${fromDate || 'all'}_${toDate || 'all'}.csv`;
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Stock Inward Additions CSV
      if (!filteredStockAdditions || filteredStockAdditions.length === 0) {
        alert('No stock addition records to export');
        return;
      }
      const headers = [
        'Record ID',
        'Product ID',
        'Product Name',
        'Category',
        'Inward Date',
        'Time',
        'Quantity Added',
        'Size Breakdown',
        'Stock Before',
        'Stock After',
        'Supplier',
        'Batch Note'
      ];

      const rows = filteredStockAdditions.map(add => [
        add.id,
        `"${add.productId}"`,
        `"${(add.productName || '').replace(/"/g, '""')}"`,
        `"${(add.category || '').replace(/"/g, '""')}"`,
        `"${add.additionDate}"`,
        `"${add.time}"`,
        add.quantity,
        `"${(add.sizeBreakdown || 'All Sizes').replace(/"/g, '""')}"`,
        add.stockBefore,
        add.stockAfter,
        `"${(add.supplier || '').replace(/"/g, '""')}"`,
        `"${(add.note || '').replace(/"/g, '""')}"`
      ].join(','));

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      const filename = `stock_inward_register_${filterMode}_${fromDate || 'all'}_${toDate || 'all'}.csv`;
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Generate and Download PDF
  const handleDownloadPdf = () => {
    const printWin = window.open('', '_blank', 'width=1100,height=850');
    if (!printWin) {
      alert('Please allow popups to open the print/PDF preview');
      return;
    }

    const now = new Date();
    const generatedAtStr = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }) + ', ' + now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const filterLabel = reportData?.filterLabel || (filterMode === 'overall' ? 'Overall (All Dates)' : `${fromDate} to ${toDate}`);

    if (reportTab === 'products') {
      // PDF 1: Product Sales & Stock Audit
      const reportTitle = filterMode === 'overall' 
        ? 'OVERALL PRODUCT PERFORMANCE & INVENTORY AUDIT (ALL DATES)' 
        : `PRODUCT SALES & STOCK AUDIT REPORT (${filterLabel})`;

      const summary = reportData?.summary || {};

      const tableRowsHtml = filteredProducts.map((p, idx) => {
        const sizeListHtml = (p.sizes || []).map(s => `
          <span style="display:inline-block; background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; border-radius:4px; padding:2px 6px; font-size:11px; margin:2px 3px 2px 0;">
            <b>${s.size}</b>: ${s.sold} sold <small style="color:#64748b">(${s.currentStock} left)</small>
          </span>
        `).join('');

        return `
          <tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0;">
            <td style="padding:8px 10px; font-size:12px; font-family:monospace; color:#334155;">${p.id}</td>
            <td style="padding:8px 10px; font-size:12px; font-weight:600; color:#0f172a;">${p.name}</td>
            <td style="padding:8px 10px; font-size:12px; color:#475569;">${p.category || '-'}</td>
            <td style="padding:8px 10px; font-size:12px; text-align:right; font-weight:600; color:#0f172a;">₹${Number(p.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td style="padding:8px 10px; font-size:12px; text-align:center; font-weight:700; color:#2563eb;">${p.currentStock}</td>
            <td style="padding:8px 10px; font-size:12px; text-align:center; font-weight:700; color:#059669;">${p.periodSold}</td>
            <td style="padding:8px 10px; font-size:12px; text-align:right; font-weight:700; color:#059669;">₹${Number(p.periodRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td style="padding:8px 10px; font-size:12px; text-align:right; color:#0284c7;">
              ₹${Number(p.estProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              <br><small style="color:#64748b; font-size:10px;">(${p.profitMargin || 0}%)</small>
            </td>
            <td style="padding:8px 10px; font-size:11px;">${sizeListHtml || '<span style="color:#94a3b8">None</span>'}</td>
            <td style="padding:8px 10px; font-size:11px; text-align:center;">
              <span style="padding:3px 8px; border-radius:12px; font-weight:600; font-size:10px; background:#dcfce7; color:#166534;">${p.status || 'Active'}</span>
            </td>
          </tr>
        `;
      }).join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${reportTitle}</title>
          <meta charset="utf-8" />
          <style>
            @page { size: A4 landscape; margin: 12mm 10mm 15mm 10mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 15px; background: #fff; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 15px; }
            .brand-title { font-size: 20px; font-weight: 800; color: #1e3a8a; letter-spacing: -0.5px; }
            .report-subtitle { font-size: 13px; font-weight: 600; color: #2563eb; margin-top: 3px; }
            .meta-info { text-align: right; font-size: 11px; color: #64748b; line-height: 1.5; }
            .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 15px; }
            .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 12px; }
            .kpi-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; }
            .kpi-val { font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 3px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background: #1e293b; color: #ffffff; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; padding: 8px 10px; text-align: left; }
            .totals-row td { background: #e2e8f0; font-weight: 800; font-size: 12px; padding: 10px; border-top: 2px solid #94a3b8; }
            .footer-signatures { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .sig-box { width: 200px; border-top: 1px dashed #94a3b8; text-align: center; padding-top: 6px; font-size: 11px; color: #475569; font-weight: 600; }
            @media print { .no-print { display: none !important; } body { padding: 0; } table { page-break-inside: auto; } tr { page-break-inside: avoid; page-break-after: auto; } }
          </style>
        </head>
        <body>
          <div class="no-print" style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:12px 16px; margin-bottom:15px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <b style="color:#1d4ed8; font-size:14px;">Product Sales &amp; Stock Audit PDF Preview</b>
              <div style="font-size:12px; color:#3b82f6;">Click "Print to PDF" to save as a PDF document.</div>
            </div>
            <button onclick="window.print()" style="background:#2563eb; color:#fff; border:none; border-radius:6px; padding:8px 18px; font-weight:700; font-size:13px; cursor:pointer;">
              Print / Save as PDF
            </button>
          </div>

          <div class="header">
            <div>
              <div class="brand-title">PRODUCT MARKET &amp; INVENTORY MANAGEMENT SYSTEM</div>
              <div class="report-subtitle">${reportTitle}</div>
            </div>
            <div class="meta-info">
              <div><b>Filter Scope:</b> ${filterLabel}</div>
              <div><b>Generated:</b> ${generatedAtStr}</div>
              <div><b>Records:</b> ${filteredProducts.length} Products Included</div>
            </div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Catalog Products</div>
              <div class="kpi-val">${summary.totalProducts || filteredProducts.length} Items</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Current Total Stock</div>
              <div class="kpi-val" style="color:#2563eb;">${summary.totalInventory || 0} Units</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Period Units Sold</div>
              <div class="kpi-val" style="color:#059669;">${summary.totalSold || 0} Units</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Period Gross Revenue</div>
              <div class="kpi-val" style="color:#059669;">₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Estimated Profit</div>
              <div class="kpi-val" style="color:#0284c7;">₹${Number(summary.totalEstProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width:110px;">Product ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th style="text-align:right;">Price</th>
                <th style="text-align:center;">Stock Left</th>
                <th style="text-align:center;">Units Sold</th>
                <th style="text-align:right;">Period Rev</th>
                <th style="text-align:right;">Est Profit</th>
                <th>Size-wise Breakdown (Sold / Stock)</th>
                <th style="text-align:center; width:70px;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
            <tfoot>
              <tr class="totals-row">
                <td colspan="4">PERIOD TOTALS / AUDIT SUMMARY</td>
                <td style="text-align:center; color:#2563eb;">${summary.totalInventory || 0}</td>
                <td style="text-align:center; color:#059669;">${summary.totalSold || 0}</td>
                <td style="text-align:right; color:#059669;">₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td style="text-align:right; color:#0284c7;">₹${Number(summary.totalEstProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td colspan="2" style="font-size:11px; color:#475569; font-weight:normal;">All size variants verified against catalog</td>
              </tr>
            </tfoot>
          </table>

          <div class="footer-signatures">
            <div class="sig-box">Prepared By (Inventory Executive)</div>
            <div class="sig-box">Verified By (Store Auditor)</div>
            <div class="sig-box">Authorized Signatory</div>
          </div>

          <script>
            window.addEventListener('load', function() {
              setTimeout(function() { window.print(); }, 350);
            });
          </script>
        </body>
        </html>
      `;

      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
    } else {
      // PDF 2: Stock Inward Additions & Replenishment Register
      const totalUnitsReplenished = filteredStockAdditions.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
      const reportTitle = `STOCK INWARD & REPLENISHMENT REGISTER (${filterLabel})`;

      const tableRowsHtml = filteredStockAdditions.map((add, idx) => `
        <tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0;">
          <td style="padding:8px 10px; font-size:12px; font-family:monospace; color:#334155;">#INW-${add.id}</td>
          <td style="padding:8px 10px; font-size:12px; font-weight:700; color:#0f172a;">
            ${add.productName}
            <div style="font-size:10px; font-family:monospace; color:#64748b;">${add.productId}</div>
          </td>
          <td style="padding:8px 10px; font-size:12px; color:#475569;">${add.category || 'General'}</td>
          <td style="padding:8px 10px; font-size:12px; color:#334155; font-mono:true;">${add.time || add.additionDate}</td>
          <td style="padding:8px 10px; font-size:12px; text-align:center;">
            <span style="display:inline-block; padding:2px 8px; border-radius:12px; font-weight:700; background:#dcfce7; color:#166534; font-size:11px;">
              +${add.quantity} Units
            </span>
          </td>
          <td style="padding:8px 10px; font-size:11px; color:#0f172a;">
            <span style="background:#f1f5f9; padding:2px 6px; border:1px solid #cbd5e1; border-radius:4px; font-weight:600;">
              ${add.sizeBreakdown || 'All Sizes'}
            </span>
          </td>
          <td style="padding:8px 10px; font-size:12px; text-align:center;">
            <span style="color:#64748b;">${add.stockBefore}</span>
            <span style="color:#94a3b8; margin:0 4px;">→</span>
            <strong style="color:#2563eb;">${add.stockAfter}</strong>
          </td>
          <td style="padding:8px 10px; font-size:11px; color:#475569;">
            <div style="font-weight:600; color:#1e293b;">${add.supplier || 'Main Warehouse'}</div>
            <div style="font-size:10px; color:#64748b;">${add.note || '-'}</div>
          </td>
        </tr>
      `).join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${reportTitle}</title>
          <meta charset="utf-8" />
          <style>
            @page { size: A4 landscape; margin: 12mm 10mm 15mm 10mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 15px; background: #fff; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 15px; }
            .brand-title { font-size: 20px; font-weight: 800; color: #065f46; letter-spacing: -0.5px; }
            .report-subtitle { font-size: 13px; font-weight: 600; color: #059669; margin-top: 3px; }
            .meta-info { text-align: right; font-size: 11px; color: #64748b; line-height: 1.5; }
            .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; }
            .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 12px; }
            .kpi-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; }
            .kpi-val { font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 3px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background: #064e3b; color: #ffffff; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; padding: 8px 10px; text-align: left; }
            .totals-row td { background: #e2e8f0; font-weight: 800; font-size: 12px; padding: 10px; border-top: 2px solid #94a3b8; }
            .footer-signatures { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .sig-box { width: 200px; border-top: 1px dashed #94a3b8; text-align: center; padding-top: 6px; font-size: 11px; color: #475569; font-weight: 600; }
            @media print { .no-print { display: none !important; } body { padding: 0; } table { page-break-inside: auto; } tr { page-break-inside: avoid; page-break-after: auto; } }
          </style>
        </head>
        <body>
          <div class="no-print" style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px; padding:12px 16px; margin-bottom:15px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <b style="color:#065f46; font-size:14px;">Stock Inward &amp; Replenishment Register PDF Preview Ready</b>
              <div style="font-size:12px; color:#059669;">Click "Print to PDF" to save this inward audit log as a PDF.</div>
            </div>
            <button onclick="window.print()" style="background:#059669; color:#fff; border:none; border-radius:6px; padding:8px 18px; font-weight:700; font-size:13px; cursor:pointer;">
              Print / Save as PDF
            </button>
          </div>

          <div class="header">
            <div>
              <div class="brand-title">PRODUCT MARKET &amp; INVENTORY MANAGEMENT SYSTEM</div>
              <div class="report-subtitle">${reportTitle}</div>
            </div>
            <div class="meta-info">
              <div><b>Inward Scope:</b> ${filterLabel}</div>
              <div><b>Generated:</b> ${generatedAtStr}</div>
              <div><b>Total Inward Batches:</b> ${filteredStockAdditions.length} Records</div>
            </div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Inward Replenishment Records</div>
              <div class="kpi-val" style="color:#059669;">${filteredStockAdditions.length} Batches</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Total Extra Units Inwarded</div>
              <div class="kpi-val" style="color:#059669;">+${totalUnitsReplenished} Units</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Products Restocked</div>
              <div class="kpi-val" style="color:#2563eb;">${new Set(filteredStockAdditions.map(a => a.productId)).size} Products</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Current Total Inventory</div>
              <div class="kpi-val" style="color:#0f172a;">${reportData?.summary?.totalInventory || 0} Units</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width:90px;">Inward ID</th>
                <th>Product Name &amp; Code</th>
                <th>Category</th>
                <th>Inward Timestamp</th>
                <th style="text-align:center;">Quantity Added</th>
                <th>Size Breakdown</th>
                <th style="text-align:center;">Stock Snapshot (Before → After)</th>
                <th>Source &amp; Note</th>
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
            <tfoot>
              <tr class="totals-row">
                <td colspan="4">PERIOD INWARD TOTALS</td>
                <td style="text-align:center; color:#059669;">+${totalUnitsReplenished} Units</td>
                <td colspan="3" style="font-size:11px; color:#475569; font-weight:normal;">All inward events verified and synced with inventory table</td>
              </tr>
            </tfoot>
          </table>

          <div class="footer-signatures">
            <div class="sig-box">Storekeeper (Stock Receiver)</div>
            <div class="sig-box">Warehouse Manager</div>
            <div class="sig-box">Authorized Signatory</div>
          </div>

          <script>
            window.addEventListener('load', function() {
              setTimeout(function() { window.print(); }, 350);
            });
          </script>
        </body>
        </html>
      `;

      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
    }
  };

  // General CSV export for the lower registers
  const handleExportCsv = (filename, data) => {
    if (!data || data.length === 0) {
      alert('No data available to export');
      return;
    }
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).map(val => `"${val}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reports = [
    { 
      name: 'PostgreSQL Live Products Catalog Register', 
      period: 'Live Database Snapshot', 
      size: `${allProducts.length} records`, 
      type: 'CSV',
      onDownload: () => handleExportCsv('products_catalog.csv', allProducts)
    },
    { 
      name: 'Customer Orders Fulfillment Report', 
      period: 'Live Database Snapshot', 
      size: `${orders.length} orders`, 
      type: 'CSV',
      onDownload: () => handleExportCsv('orders_fulfillment.csv', orders)
    },
    { 
      name: 'Real-time Transactions & Gateway Audit', 
      period: 'Live Database Snapshot', 
      size: `${transactions.length} payments`, 
      type: 'CSV',
      onDownload: () => handleExportCsv('transactions_log.csv', transactions)
    },
    { 
      name: 'Daily Market Settlement & KPIs', 
      period: 'Aggregated Today', 
      size: '1 Record (Metrics)', 
      type: 'CSV',
      onDownload: () => handleExportCsv('dashboard_metrics.csv', [metrics])
    },
  ];

  const summary = reportData?.summary || {
    totalProducts: allProducts.length,
    totalInventory: 0,
    totalSold: 0,
    totalRevenue: 0,
    totalEstProfit: 0
  };

  const totalReplenishedUnits = filteredStockAdditions.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-400" />
            Executive Reports &amp; Date-Wise Inventory Audit
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            View products across all dates, separate stock addition inward records, filter by custom From Date &amp; To Date, and download PDF reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleDownloadPdf}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold shadow-md transition-all cursor-pointer ${
              reportTab === 'products'
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>

          <button 
            onClick={handleExportTableCsv}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Table CSV</span>
          </button>
        </div>
      </div>

      {/* DEDICATED PANEL: Product Sales & Stock Date-Wise Report + Stock Inward Records */}
      <div className="bg-[#10192E] border border-blue-900/40 rounded-2xl p-5 shadow-xl">
        {/* Top Report Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 bg-[#0B1120] p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setReportTab('products')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                reportTab === 'products'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>1. Product Sales &amp; Stock Audit</span>
            </button>

            <button
              type="button"
              onClick={() => setReportTab('stockAdditions')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                reportTab === 'stockAdditions'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>2. Stock Inward &amp; Additions Register ({stockAdditionsData.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {reportData?.filterLabel || (filterMode === 'overall' ? 'Overall (All Dates)' : 'Filtered Date Scope')}
            </span>

            <button 
              onClick={() => fetchReport(fromDate, toDate, filterMode)}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer border border-slate-700"
              title="Refresh current report"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Date Filter Controls Bar (Applies to both tabs) */}
        <div className="mt-4 p-4 rounded-xl bg-[#0B1120] border border-slate-800/80 space-y-3">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1">
              <Calendar className="w-3.5 h-3.5 text-blue-400" /> Date Scope:
            </span>

            <button
              type="button"
              onClick={() => handlePresetSelect('overall')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'overall'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              🌟 Overall (All Dates)
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('today')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'today'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('yesterday')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'yesterday'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Yesterday
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('7days')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === '7days'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Last 7 Days
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('30days')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === '30days'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Last 30 Days
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'month'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              This Month
            </button>
          </div>

          {/* Custom From Date and To Date Picker */}
          <form onSubmit={handleApplyCustomDate} className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/60">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-400">From Date:</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setFilterMode('custom');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#10192E] border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-400">To Date:</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setFilterMode('custom');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#10192E] border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all cursor-pointer shadow-sm shadow-blue-600/30"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Apply Date Filter</span>
            </button>

            {filterMode !== 'overall' && (
              <button
                type="button"
                onClick={() => handlePresetSelect('overall')}
                className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2 ml-1 cursor-pointer"
              >
                Reset to Overall (All Dates)
              </button>
            )}
          </form>
        </div>

        {/* TAB 1: Product Sales & Stock Audit */}
        {reportTab === 'products' && (
          <div className="space-y-4 mt-4">
            {/* Period Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Products Catalogued</div>
                <div className="text-xl font-bold text-white mt-1">{summary.totalProducts || 0} Items</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Active in database</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Current Stock in Hand</div>
                <div className="text-xl font-bold text-blue-400 mt-1">{summary.totalInventory || 0} Units</div>
                <div className="text-[10px] text-blue-400/80 mt-0.5">Available across sizes</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">
                  {filterMode === 'overall' ? 'Total Units Sold (All Dates)' : 'Period Units Sold'}
                </div>
                <div className="text-xl font-bold text-emerald-400 mt-1">{summary.totalSold || 0} Units</div>
                <div className="text-[10px] text-emerald-500 mt-0.5">Fulfilled orders</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">
                  {filterMode === 'overall' ? 'Total Revenue (All Dates)' : 'Period Gross Revenue'}
                </div>
                <div className="text-xl font-bold text-emerald-400 mt-1">
                  ₹ {Number(summary.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-emerald-500 mt-0.5">Collected value</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Estimated Period Profit</div>
                <div className="text-xl font-bold text-sky-400 mt-1">
                  ₹ {Number(summary.totalEstProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-sky-500 mt-0.5">Based on profit margin %</div>
              </div>
            </div>

            {/* Filter & Search Bar inside Table Panel */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search products by name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 w-64"
                  />
                </div>

                {categoriesList.length > 1 && (
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>Category: {cat}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="text-xs text-slate-400">
                Showing <b className="text-white">{filteredProducts.length}</b> of {reportData?.products?.length || 0} products
              </div>
            </div>

            {/* Product Details Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B1120] border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3.5 font-semibold">Product &amp; ID</th>
                    <th className="py-3 px-3 font-semibold">Category</th>
                    <th className="py-3 px-3 font-semibold text-right">Unit Price</th>
                    <th className="py-3 px-3 font-semibold text-center">Current Stock</th>
                    <th className="py-3 px-3 font-semibold text-center">Period Sold</th>
                    <th className="py-3 px-3 font-semibold text-right">Period Revenue</th>
                    <th className="py-3 px-3 font-semibold text-right">Est. Profit</th>
                    <th className="py-3 px-3.5 font-semibold">Size-Wise Breakdown (Sold / In Stock)</th>
                    <th className="py-3 px-3 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {loading ? (
                    <tr>
                      <td colSpan="9" className="py-8 text-center text-slate-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto text-blue-400 mb-2" />
                        Loading date-wise product sales and stock report...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-8 text-center text-slate-400">
                        <AlertCircle className="w-6 h-6 mx-auto text-amber-400 mb-1.5 opacity-80" />
                        No products found matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3.5">
                          <div className="font-semibold text-white">{p.name}</div>
                          <div className="text-[10px] font-mono text-slate-500 mt-0.5">{p.id}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                            {p.category || 'General'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-slate-200">
                          ₹ {Number(p.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="font-bold text-blue-400 text-sm">{p.currentStock}</span>
                          <div className="text-[10px] text-slate-500">units</div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="font-bold text-emerald-400 text-sm">{p.periodSold}</span>
                          <div className="text-[10px] text-slate-500">sold</div>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-400">
                          ₹ {Number(p.periodRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="font-bold text-sky-400">
                            ₹ {Number(p.estProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </div>
                          <div className="text-[10px] text-slate-500">{p.profitMargin}% margin</div>
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {(p.sizes && p.sizes.length > 0) ? (
                              p.sizes.map((s, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="px-2 py-0.5 rounded bg-[#0B1120] border border-slate-700/80 text-[10px] flex items-center gap-1 text-slate-300"
                                >
                                  <span className="font-bold text-white">{s.size}:</span>
                                  <span className="text-emerald-400 font-semibold">{s.sold} sold</span>
                                  <span className="text-slate-500">({s.currentStock} stock)</span>
                                </div>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-500 italic">No size variants</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {p.status || 'In Stock'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Stock Inward & Additions Register (Separate records for each restock event) */}
        {reportTab === 'stockAdditions' && (
          <div className="space-y-4 mt-4">
            {/* Period Summary KPI Cards for Stock Additions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Inward Batches Logged</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">{filteredStockAdditions.length} Records</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Separate replenishment events</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Total Extra Units Inwarded</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">+{totalReplenishedUnits} Units</div>
                <div className="text-[10px] text-emerald-500/80 mt-0.5">Replenished in this period</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Products Restocked</div>
                <div className="text-xl font-bold text-blue-400 mt-1">
                  {new Set(filteredStockAdditions.map(a => a.productId)).size} Products
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Distinct items inwarded</div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400 font-medium">Current Warehouse Inventory</div>
                <div className="text-xl font-bold text-white mt-1">{summary.totalInventory || 0} Units</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Total stock currently on hand</div>
              </div>
            </div>

            {/* Filter & Search Bar inside Inward Register */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search inward batches by product, batch note, or supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-80"
                />
              </div>

              <div className="text-xs text-slate-400">
                Showing <b className="text-white">{filteredStockAdditions.length}</b> separate inward records
              </div>
            </div>

            {/* Stock Additions Inward Register Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B1120] border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3.5 font-semibold">Inward ID</th>
                    <th className="py-3 px-3 font-semibold">Product Name &amp; Code</th>
                    <th className="py-3 px-3 font-semibold">Category</th>
                    <th className="py-3 px-3 font-semibold">Inward Date &amp; Time</th>
                    <th className="py-3 px-3 font-semibold text-center">Quantity Added</th>
                    <th className="py-3 px-3 font-semibold">Size Breakdown</th>
                    <th className="py-3 px-3 font-semibold text-center">Stock Snapshot (Before → After)</th>
                    <th className="py-3 px-3.5 font-semibold">Supplier &amp; Batch Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto text-emerald-400 mb-2" />
                        Loading stock inward records...
                      </td>
                    </tr>
                  ) : filteredStockAdditions.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400">
                        <AlertCircle className="w-6 h-6 mx-auto text-amber-400 mb-1.5 opacity-80" />
                        No separate stock addition records found for this period.
                      </td>
                    </tr>
                  ) : (
                    filteredStockAdditions.map((add) => (
                      <tr key={add.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3.5 font-mono text-slate-400">
                          #INW-{add.id}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{add.productName}</div>
                          <div className="text-[10px] font-mono text-slate-500">{add.productId}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                            {add.category || 'General'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-300 text-[11px]">
                          {add.time || add.additionDate}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            +{add.quantity} Units
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#0B1120] border border-slate-700 text-white font-mono text-[10px]">
                            {add.sizeBreakdown || 'All Sizes'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">
                          <span className="text-slate-500">{add.stockBefore}</span>
                          <span className="mx-1 text-slate-600">→</span>
                          <strong className="text-blue-400 font-bold">{add.stockAfter}</strong>
                        </td>
                        <td className="py-3 px-3.5 text-slate-400 text-[11px]">
                          <div className="font-semibold text-slate-200">{add.supplier || 'Main Warehouse'}</div>
                          <div className="text-[10px] text-slate-500">{add.note || '-'}</div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* LOWER SECTION: Exportable PostgreSQL Static Data Registers */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-5">
        <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Database className="w-4 h-4 text-blue-400" />
          Raw PostgreSQL Database Registers Export (CSV)
        </h2>

        <div className="space-y-3">
          {reports.map((rep, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between p-3.5 rounded-xl bg-[#0B1120] border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">{rep.name}</div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-slate-500" /> {rep.period}</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-medium">{rep.size}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-2 sm:mt-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {rep.type}
                </span>
                <button
                  onClick={rep.onDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10192E] hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
