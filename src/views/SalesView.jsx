import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  BarChart3, 
  IndianRupee, 
  ArrowUpRight, 
  TrendingUp, 
  CreditCard, 
  Wallet,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  Package,
  RotateCcw
} from 'lucide-react';
import { 
  deleteTransactionFromDb, 
  clearAllTransactionsFromDb 
} from '../store/dashboardSlice';

export const SalesView = () => {
  const dispatch = useDispatch();
  const metrics = useSelector((state) => state.dashboard.metrics) || {};
  const transactions = useSelector((state) => state.dashboard.transactions) || [];

  // Delete modal state
  const [deletingTxn, setDeletingTxn] = useState(null);
  const [restoreStock, setRestoreStock] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const aov = (metrics.todayOrders && metrics.todayOrders > 0)
    ? (metrics.todaySales / metrics.todayOrders)
    : 0;

  const isSalesPositive = (metrics.todaySalesGrowth || 0) >= 0;

  const handleDeleteConfirm = async () => {
    if (!deletingTxn) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteTransactionFromDb({ 
        txnId: deletingTxn.id, 
        restoreStock 
      })).unwrap();
      setActionSuccessMsg(`Transaction ${deletingTxn.id} deleted successfully${restoreStock ? ' and stock restored' : ''}!`);
      setTimeout(() => setActionSuccessMsg(''), 4000);
      setDeletingTxn(null);
    } catch (e) {
      console.error('Delete transaction failed:', e);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearAllConfirm = async () => {
    setIsDeleting(true);
    try {
      await dispatch(clearAllTransactionsFromDb()).unwrap();
      setActionSuccessMsg('All transaction records cleared successfully!');
      setTimeout(() => setActionSuccessMsg(''), 4000);
      setShowClearAllModal(false);
    } catch (e) {
      console.error('Clear all transactions failed:', e);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <span>Sales Performance &amp; Revenue Analytics</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Detailed breakdown of transaction values, payment gateways, and daily run-rate.
          </p>
        </div>

        {transactions.length > 0 && (
          <button
            type="button"
            onClick={() => setShowClearAllModal(true)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All Transactions</span>
          </button>
        )}
      </div>

      {actionSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Sales Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Gross Revenue Today</div>
          <div className="text-xl sm:text-2xl font-bold text-white mt-1">
            ₹ {Number(metrics.todaySales || 0).toLocaleString('en-IN')}
          </div>
          <div className={`text-[11px] mt-1 flex items-center gap-1 font-medium ${isSalesPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            <ArrowUpRight className="w-3 h-3" />
            {isSalesPositive ? `+${metrics.todaySalesGrowth}%` : `${metrics.todaySalesGrowth}%`} vs yesterday (₹ {Number(metrics.yesterdaySales || 0).toLocaleString('en-IN')})
          </div>
        </div>

        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Net Profit Margin</div>
          <div className="text-xl sm:text-2xl font-bold text-pink-400 mt-1">
            ₹ {Number(metrics.todayProfit || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">
            {(metrics.todayProfitGrowth || 0) >= 0 ? `+${metrics.todayProfitGrowth}%` : `${metrics.todayProfitGrowth}%`} net profit vs yesterday
          </div>
        </div>

        <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Average Order Value (AOV)</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-400 mt-1">
            ₹ {aov.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across {metrics.todayOrders || 0} successful orders</div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-[#10192E] border border-slate-800/80 rounded-xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-purple-400" />
            <span>Real-time Transaction Stream ({transactions.length})</span>
          </h2>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Live audited payment &amp; checkout stream
          </span>
        </div>

        <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800/80 font-medium">
                <th className="pb-3 pr-3">Txn ID</th>
                <th className="pb-3 px-3">Buyer Name</th>
                <th className="pb-3 px-3">Purchased Items</th>
                <th className="pb-3 px-3 text-right">Amount</th>
                <th className="pb-3 px-3">Payment Method</th>
                <th className="pb-3 px-3 text-right">Timestamp</th>
                <th className="pb-3 px-3 text-center">Status</th>
                <th className="pb-3 pl-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-xs text-slate-500 font-medium">
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((txn, idx) => (
                  <tr key={txn.id || idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-3 font-mono font-semibold text-blue-400 whitespace-nowrap">
                      {txn.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200 whitespace-nowrap">
                      {txn.customer}
                    </td>
                    <td className="py-3 px-3 text-slate-300 max-w-[280px] truncate" title={txn.item}>
                      {txn.item}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400 whitespace-nowrap">
                      ₹ {Number(txn.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[11px]">
                        {txn.method || 'Direct Sale'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400 text-[11px] whitespace-nowrap">
                      {txn.time}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      {(() => {
                        const st = txn.status || 'Completed';
                        const isPartial = st.toLowerCase().includes('partial');
                        const isUnpaid = st.toLowerCase().includes('unpaid');
                        return (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                            isUnpaid
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                              : isPartial
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          }`}>
                            {st}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="py-3 pl-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDeletingTxn(txn)}
                        title={`Delete transaction ${txn.id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Single Transaction Confirmation Modal */}
      {deletingTxn && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-rose-500/30 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-rose-400">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Delete Transaction Record</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeletingTxn(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete transaction <strong className="text-blue-400 font-mono">{deletingTxn.id}</strong>?
            </p>

            <div className="p-3 bg-[#0B1120] border border-slate-800 rounded-xl space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Buyer / Counter:</span>
                <span className="text-white font-medium">{deletingTxn.customer}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Items:</span>
                <span className="text-slate-200 font-medium truncate max-w-[220px]" title={deletingTxn.item}>{deletingTxn.item}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Amount:</span>
                <span className="text-emerald-400 font-bold">₹ {Number(deletingTxn.amount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Stock Restoration Checkbox */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 cursor-pointer">
              <input
                type="checkbox"
                checked={restoreStock}
                onChange={(e) => setRestoreStock(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-0 focus:outline-none cursor-pointer"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Restore Product Stock</span>
                <span className="text-[11px] text-slate-400">
                  Automatically add the sold units back into product inventory.
                </span>
              </div>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingTxn(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Yes, Delete Transaction'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Transactions Confirmation Modal */}
      {showClearAllModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10192E] border border-rose-500/40 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-rose-400">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Clear All Transactions?</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This will permanently delete all <strong className="text-rose-400">{transactions.length}</strong> recorded transaction entries from the transactions stream.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleClearAllConfirm}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Clearing...' : 'Yes, Clear All'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
