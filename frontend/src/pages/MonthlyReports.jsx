import React, { useState, useEffect } from 'react';
import { reportApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getMonthName } from '../utils/formatters';
import { 
  FileSpreadsheet, 
  Download, 
  Printer, 
  Calendar, 
  Receipt, 
  CreditCard, 
  Wallet, 
  ArrowRightLeft, 
  Home, 
  Users, 
  Tags, 
  Loader2 
} from 'lucide-react';

const MonthlyReports = ({ currentMonth }) => {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await reportApi.getMonthlyReport(selectedMonth);
      setReport(res.data);
    } catch (err) {
      error('Failed to load monthly report statement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [selectedMonth]);

  const handleDownloadExcel = () => {
    const url = reportApi.exportExcelUrl(selectedMonth);
    window.open(url, '_blank');
  };

  const handleDownloadPdf = () => {
    const url = reportApi.exportPdfUrl(selectedMonth);
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Monthly Financial Reports</h2>
          <p className="text-xs text-slate-400 mt-1">Reconciliation of bills issued, collections received, and actual cash flows</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Month selector */}
          <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-emerald-400 mr-2 shrink-0" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs text-slate-100 focus:outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={handleDownloadExcel}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Excel Export
          </button>

          <button
            onClick={handleDownloadPdf}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-teal-400" />
            PDF Statement
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            Print
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-16">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : !report ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
          <p>No report available for the selected month.</p>
        </div>
      ) : (
        <div className="space-y-6 print:text-black">
          {/* Printable Report Title Header */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 print:bg-white print:border-black">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent print:text-black">
                  VS Expense Manager - Monthly Statement
                </h3>
                <p className="text-xs text-slate-400 print:text-gray-600 mt-0.5">
                  Universal Shared Living Financial Settlement &bull; A product of VSFreedomSolutions
                </p>
              </div>
              <div className="text-left sm:text-right text-xs text-slate-400 print:text-gray-600">
                <p>Period: <strong className="text-slate-100 print:text-black">{getMonthName(report.billingMonth)}</strong></p>
                <p className="text-[11px]">Generated: {report.generatedAt}</p>
              </div>
            </div>
          </div>

          {/* Statement Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl glass-panel border border-blue-500/30 print:border-gray-400">
              <p className="text-xs font-semibold text-slate-400 uppercase print:text-gray-600">Total Billed</p>
              <h4 className="text-lg font-bold text-slate-100 mt-1 print:text-black">{formatCurrency(report.totalBilledAmount)}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{report.totalBillsCount} bills issued</p>
            </div>

            <div className="p-4 rounded-xl glass-panel border border-emerald-500/30 print:border-gray-400">
              <p className="text-xs font-semibold text-slate-400 uppercase print:text-gray-600">Collections Received</p>
              <h4 className="text-lg font-bold text-emerald-400 mt-1 print:text-black">{formatCurrency(report.totalCollectionsReceived)}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Actual cash collected</p>
            </div>

            <div className="p-4 rounded-xl glass-panel border border-amber-500/30 print:border-gray-400">
              <p className="text-xs font-semibold text-slate-400 uppercase print:text-gray-600">Outstanding Receivables</p>
              <h4 className="text-lg font-bold text-amber-400 mt-1 print:text-black">{formatCurrency(report.totalOutstandingReceivables)}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Pending collection</p>
            </div>

            <div className="p-4 rounded-xl glass-panel border border-rose-500/30 print:border-gray-400">
              <p className="text-xs font-semibold text-slate-400 uppercase print:text-gray-600">Expenses Incurred</p>
              <h4 className="text-lg font-bold text-rose-400 mt-1 print:text-black">{formatCurrency(report.totalExpensesPaid)}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Total property costs</p>
            </div>
          </div>

          {/* Cash Flow Reconciliation Note */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 print:border-gray-300">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200 print:text-black">
                Net Cash Balance for Period (Collections - Expenses):
              </span>
              <span className={`text-sm font-extrabold ${
                report.netCashBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
              } print:text-black`}>
                {formatCurrency(report.netCashBalance)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Note: Unpaid allocations are tracked as receivables, not expenses. Shared bills are tracked without double-counting.
            </p>
          </div>

          {/* Member Ledger Breakdown */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2 print:text-black">
              <Users className="w-4 h-4 text-emerald-400" /> Member Ledger Breakdown ({report.memberRows?.length || 0})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 print:bg-gray-100 print:text-black">
                  <tr>
                    <th className="py-2.5 px-3">Member Name</th>
                    <th className="py-2.5 px-3">Room</th>
                    <th className="py-2.5 px-3">House</th>
                    <th className="py-2.5 px-3">Billed (₹)</th>
                    <th className="py-2.5 px-3">Paid (₹)</th>
                    <th className="py-2.5 px-3">Outstanding (₹)</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                  {report.memberRows?.map((m) => (
                    <tr key={m.memberId} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">{m.memberName}</td>
                      <td className="py-2.5 px-3 text-slate-400 print:text-gray-700">{m.roomNumber}</td>
                      <td className="py-2.5 px-3 text-slate-400 print:text-gray-700">{m.houseName}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">{formatCurrency(m.billedAmount)}</td>
                      <td className="py-2.5 px-3 text-emerald-400 font-semibold print:text-black">{formatCurrency(m.paidAmount)}</td>
                      <td className="py-2.5 px-3 font-bold text-amber-400 print:text-black">{formatCurrency(m.outstandingBalance)}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                          m.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : m.paymentStatus === 'PARTIAL'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        } print:border-none`}>
                          {m.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category-wise Expenses Breakdown */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2 print:text-black">
              <Tags className="w-4 h-4 text-teal-400" /> Category-wise Expenses Breakdown
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 print:bg-gray-100 print:text-black">
                  <tr>
                    <th className="py-2.5 px-3">Category Name</th>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Transactions</th>
                    <th className="py-2.5 px-3">Total Amount (₹)</th>
                    <th className="py-2.5 px-3">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                  {report.categoryRows?.map((c) => (
                    <tr key={c.categoryId} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">{c.categoryName}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-400 print:text-gray-700">{c.categoryCode}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-gray-700">{c.transactionCount}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-200 print:text-black">{formatCurrency(c.totalAmount)}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-gray-700">{c.percentageOfTotal}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* House-wise Summary */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2 print:text-black">
              <Home className="w-4 h-4 text-indigo-400" /> House & Property Totals
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 print:bg-gray-100 print:text-black">
                  <tr>
                    <th className="py-2.5 px-3">House Name</th>
                    <th className="py-2.5 px-3">Rooms / Members</th>
                    <th className="py-2.5 px-3">Billed (₹)</th>
                    <th className="py-2.5 px-3">Collections (₹)</th>
                    <th className="py-2.5 px-3">Outstanding (₹)</th>
                    <th className="py-2.5 px-3">Incurred Expenses (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                  {report.houseRows?.map((h) => (
                    <tr key={h.houseId} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">{h.houseName}</td>
                      <td className="py-2.5 px-3 text-slate-400 print:text-gray-700">{h.roomsCount} rooms / {h.membersCount} members</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">{formatCurrency(h.billedAmount)}</td>
                      <td className="py-2.5 px-3 text-emerald-400 font-semibold print:text-black">{formatCurrency(h.collectionsAmount)}</td>
                      <td className="py-2.5 px-3 font-bold text-amber-400 print:text-black">{formatCurrency(h.outstandingAmount)}</td>
                      <td className="py-2.5 px-3 text-rose-400 font-semibold print:text-black">{formatCurrency(h.expensesIncurred)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyReports;
