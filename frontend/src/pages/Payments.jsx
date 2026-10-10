import React, { useState, useEffect } from 'react';
import { paymentApi, billApi, memberApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  CreditCard, 
  Plus, 
  Search, 
  Filter, 
  RotateCcw, 
  Receipt, 
  User, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Printer
} from 'lucide-react';

const Payments = ({ isRecordOpen, setIsRecordOpen }) => {
  const [payments, setPayments] = useState([]);
  const [bills, setBills] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [memberFilter, setMemberFilter] = useState('');

  // Reversal Modal
  const [reversalTarget, setReversalTarget] = useState(null);
  const [isReversalOpen, setIsReversalOpen] = useState(false);
  const [reversalReason, setReversalReason] = useState('');
  const [reversing, setReversing] = useState(false);

  // Receipt Voucher Modal
  const [receiptPayment, setReceiptPayment] = useState(null);

  // Record Payment Modal State
  const [recordData, setRecordData] = useState({
    selectedBillId: '',
    billAllocationId: '',
    amountPaid: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI',
    transactionReference: '',
    notes: '',
  });
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const { success, error } = useToast();

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const [paymentsRes, billsRes, membersRes] = await Promise.all([
        paymentApi.getAll({
          paymentMethod: methodFilter || undefined,
          status: statusFilter || undefined,
          memberId: memberFilter || undefined,
        }),
        billApi.getAll({ status: 'ISSUED' }),
        memberApi.getAll({ status: 'ACTIVE' }),
      ]);
      setPayments(paymentsRes.data);
      setBills(billsRes.data);
      setMembers(membersRes.data);
    } catch (err) {
      error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [methodFilter, statusFilter, memberFilter]);

  // Selected bill allocations for the modal dropdown
  const selectedBillObj = bills.find((b) => b.id === parseInt(recordData.selectedBillId));
  const unpaidAllocations = selectedBillObj
    ? selectedBillObj.allocations.filter((a) => a.remainingBalance > 0)
    : [];

  const handleAllocationChange = (allocId) => {
    const alloc = unpaidAllocations.find((a) => a.id === parseInt(allocId));
    setRecordData({
      ...recordData,
      billAllocationId: allocId,
      amountPaid: alloc ? alloc.remainingBalance.toString() : '',
    });
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!recordData.billAllocationId) {
      error('Please select an unpaid member allocation');
      return;
    }
    const amount = parseFloat(recordData.amountPaid);
    if (isNaN(amount) || amount <= 0) {
      error('Please enter a valid amount');
      return;
    }

    try {
      setSubmittingPayment(true);
      await paymentApi.create({
        billAllocationId: parseInt(recordData.billAllocationId),
        amountPaid: amount,
        paymentDate: recordData.paymentDate,
        paymentMethod: recordData.paymentMethod,
        transactionReference: recordData.transactionReference,
        notes: recordData.notes,
      });
      success(`Payment of ₹${amount} successfully recorded`);
      setIsRecordOpen(false);
      setRecordData({
        selectedBillId: '',
        billAllocationId: '',
        amountPaid: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'UPI',
        transactionReference: '',
        notes: '',
      });
      fetchPayments();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleOpenReversal = (payment) => {
    setReversalTarget(payment);
    setReversalReason('');
    setIsReversalOpen(true);
  };

  const handleConfirmReversal = async (e) => {
    e.preventDefault();
    if (!reversalTarget || !reversalReason.trim()) {
      error('Please provide a valid reason for reversing this transaction');
      return;
    }

    try {
      setReversing(true);
      await paymentApi.reverse(reversalTarget.id, { reason: reversalReason.trim() });
      success(`Payment #${reversalTarget.receiptNumber} successfully reversed`);
      setIsReversalOpen(false);
      fetchPayments();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to reverse payment');
    } finally {
      setReversing(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      p.memberName?.toLowerCase().includes(s) ||
      p.receiptNumber?.toLowerCase().includes(s) ||
      p.billTitle?.toLowerCase().includes(s) ||
      p.transactionReference?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Payment Collections</h2>
          <p className="text-xs text-slate-400 mt-1">Record member collections, print receipts, and manage auditable corrections</p>
        </div>
        <button
          onClick={() => setIsRecordOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Record New Payment
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by member, receipt, or UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Payment Methods</option>
          <option value="UPI">UPI</option>
          <option value="CASH">Cash</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="OTHER">Other</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active (Valid)</option>
          <option value="REVERSED">Reversed</option>
        </select>

        <select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.fullName}</option>
          ))}
        </select>
      </div>

      {/* Payments Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CreditCard className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-base font-semibold text-slate-300">No payment transactions found</p>
            <p className="text-xs mt-1">Payments recorded against shared bill allocations will appear here with unique receipt IDs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Receipt #</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Member Name</th>
                  <th className="py-3.5 px-4">Bill Title</th>
                  <th className="py-3.5 px-4">Amount Paid</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Transaction Ref</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-teal-300">
                      {payment.receiptNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      {payment.memberName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-[160px] truncate">
                      {payment.billTitle}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">
                      {formatCurrency(payment.amountPaid)}
                    </td>
                    <td className="py-3.5 px-4 uppercase font-semibold text-slate-300">
                      {payment.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                      {payment.transactionReference || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                        payment.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        {payment.status}
                      </span>
                      {payment.status === 'REVERSED' && payment.reversalReason && (
                        <p className="text-[10px] text-rose-400/80 mt-0.5 italic">"{payment.reversalReason}"</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setReceiptPayment(payment)}
                          title="Print Payment Voucher"
                          className="p-1.5 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 transition-all"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        {payment.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleOpenReversal(payment)}
                            title="Reverse Payment"
                            className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold text-xs flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reverse
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isRecordOpen}
        onClose={() => setIsRecordOpen(false)}
        title="Record Member Payment Collection"
      >
        <form onSubmit={handleRecordSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Bill *
            </label>
            <select
              required
              value={recordData.selectedBillId}
              onChange={(e) => {
                setRecordData({ ...recordData, selectedBillId: e.target.value, billAllocationId: '', amountPaid: '' });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="">Select a bill with pending collections</option>
              {bills.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.billingMonth}) - Total: ₹{b.totalAmount}
                </option>
              ))}
            </select>
          </div>

          {recordData.selectedBillId && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Select Member Allocation *
              </label>
              <select
                required
                value={recordData.billAllocationId}
                onChange={(e) => handleAllocationChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="">Select member</option>
                {unpaidAllocations.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.memberNameSnapshot} ({a.roomNameSnapshot}) - Remaining Balance: ₹{a.remainingBalance}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Amount to Collect (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="e.g. 500.00"
              value={recordData.amountPaid}
              onChange={(e) => setRecordData({ ...recordData, amountPaid: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={recordData.paymentDate}
                onChange={(e) => setRecordData({ ...recordData, paymentDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Payment Method *
              </label>
              <select
                value={recordData.paymentMethod}
                onChange={(e) => setRecordData({ ...recordData, paymentMethod: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="UPI">UPI (GPay, PhonePe, Paytm)</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer (NEFT/IMPS)</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Transaction Reference / UTR
            </label>
            <input
              type="text"
              placeholder="e.g. UPI/98472/GPAY"
              value={recordData.transactionReference}
              onChange={(e) => setRecordData({ ...recordData, transactionReference: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Notes
            </label>
            <input
              type="text"
              placeholder="Optional remarks"
              value={recordData.notes}
              onChange={(e) => setRecordData({ ...recordData, notes: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsRecordOpen(false)}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingPayment}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md flex items-center gap-2"
            >
              {submittingPayment && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Reversal Modal */}
      <Modal
        isOpen={isReversalOpen}
        onClose={() => setIsReversalOpen(false)}
        title="Reverse Payment Transaction"
      >
        <form onSubmit={handleConfirmReversal} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-slate-300">
            <p><strong>Receipt:</strong> {reversalTarget?.receiptNumber}</p>
            <p className="mt-1"><strong>Member:</strong> {reversalTarget?.memberName}</p>
            <p className="mt-1">
              <strong>Amount to Restore:</strong>{' '}
              <span className="font-bold text-rose-400">{formatCurrency(reversalTarget?.amountPaid)}</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Audit Reason for Reversal *
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Incorrect allocation selected, duplicate payment recorded, or refund processed"
              value={reversalReason}
              onChange={(e) => setReversalReason(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsReversalOpen(false)}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reversing}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm shadow-md flex items-center gap-2"
            >
              {reversing && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Reversal
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Receipt Voucher Modal */}
      <Modal
        isOpen={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        title="Payment Receipt Voucher"
        maxWidth="max-w-lg"
      >
        {receiptPayment && (
          <div className="space-y-4">
            <div id="printable-voucher" className="p-6 rounded-2xl bg-white text-slate-900 font-sans shadow-md border border-slate-200">
              {/* Header */}
              <div className="flex items-start justify-between border-b pb-4 border-slate-200">
                <div>
                  <h3 className="text-lg font-black text-emerald-800 tracking-tight">VS EXPENSE MANAGER</h3>
                  <p className="text-[11px] text-slate-600 font-medium">A product of VSFreedomSolutions &bull; All Rights Reserved</p>
                  <p className="text-[10px] text-slate-500">Official Payment Acknowledgement</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    PAID VOUCHER
                  </span>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-1">#{receiptPayment.receiptNumber}</p>
                </div>
              </div>

              {/* Receipt Details */}
              <div className="grid grid-cols-2 gap-3 py-4 text-xs border-b border-slate-200">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Received From</span>
                  <p className="font-bold text-slate-900 text-sm">{receiptPayment.memberName}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Date</span>
                  <p className="font-semibold text-slate-800">{formatDate(receiptPayment.paymentDate)}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">For Expense Bill</span>
                  <p className="font-semibold text-slate-800">{receiptPayment.billTitle}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Mode</span>
                  <p className="font-semibold text-slate-800 uppercase">{receiptPayment.paymentMethod}</p>
                </div>
                {receiptPayment.transactionReference && (
                  <div className="col-span-2">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold">Transaction / UTR Ref</span>
                    <p className="font-mono text-xs text-slate-700">{receiptPayment.transactionReference}</p>
                  </div>
                )}
              </div>

              {/* Total Amount Paid */}
              <div className="py-4 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 rounded-xl my-2">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Amount Received</span>
                <span className="text-xl font-black text-emerald-700">{formatCurrency(receiptPayment.amountPaid)}</span>
              </div>

              {/* Authorized Sign */}
              <div className="pt-4 flex items-center justify-between text-[11px] text-slate-500">
                <div>
                  <p className="font-medium">System Verified & Reconciled</p>
                  <p className="text-[10px]">Currency: INR (₹) • Timezone: Asia/Kolkata</p>
                </div>
                <div className="text-right">
                  <div className="h-6 w-24 border-b border-slate-400 ml-auto mb-1" />
                  <p className="font-bold text-slate-700">Administrator</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReceiptPayment(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print Voucher
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Payments;
