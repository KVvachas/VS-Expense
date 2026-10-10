import React, { useState, useEffect } from 'react';
import { memberApi, paymentApi, billApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  DoorOpen, 
  Home, 
  Receipt, 
  CreditCard, 
  Wallet, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Loader2 
} from 'lucide-react';

const MemberDetails = ({ memberId, onBack, onOpenRecordPaymentForAllocation }) => {
  const [member, setMember] = useState(null);
  const [summary, setSummary] = useState(null);
  const [payments, setPayments] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Pay Modal
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payFormData, setPayFormData] = useState({ amountPaid: '', paymentDate: new Date().toISOString().split('T')[0], paymentMethod: 'UPI', transactionReference: '', notes: '' });
  const [submittingPay, setSubmittingPay] = useState(false);

  const { success, error } = useToast();

  const fetchMemberData = async () => {
    try {
      setLoading(true);
      const [memberRes, summaryRes, paymentsRes, billsRes] = await Promise.all([
        memberApi.getById(memberId),
        memberApi.getFinancialSummary(memberId),
        paymentApi.getByMember(memberId),
        billApi.getAll({}),
      ]);
      setMember(memberRes.data);
      setSummary(summaryRes.data);
      setPayments(paymentsRes.data);

      // Extract this member's allocations across all bills
      const memberAllocs = [];
      for (const bill of billsRes.data) {
        if (bill.allocations) {
          const alloc = bill.allocations.find((a) => a.memberId === parseInt(memberId));
          if (alloc) {
            memberAllocs.push({ ...alloc, billTitle: bill.title, billingMonth: bill.billingMonth, dueDate: bill.dueDate, billStatus: bill.status });
          }
        }
      }
      setAllocations(memberAllocs);
    } catch (err) {
      error('Failed to load member ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (memberId) fetchMemberData();
  }, [memberId]);

  const handleOpenPay = (alloc) => {
    setSelectedAllocation(alloc);
    setPayFormData({
      amountPaid: alloc.remainingBalance.toString(),
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      transactionReference: '',
      notes: `Payment for ${alloc.billTitle}`,
    });
    setIsPayModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedAllocation) return;

    const amount = parseFloat(payFormData.amountPaid);
    if (isNaN(amount) || amount <= 0) {
      error('Please enter a valid payment amount');
      return;
    }
    if (amount > selectedAllocation.remainingBalance) {
      error(`Payment amount cannot exceed remaining balance (₹${selectedAllocation.remainingBalance})`);
      return;
    }

    try {
      setSubmittingPay(true);
      await paymentApi.create({
        billAllocationId: selectedAllocation.id,
        amountPaid: amount,
        paymentDate: payFormData.paymentDate,
        paymentMethod: payFormData.paymentMethod,
        transactionReference: payFormData.transactionReference,
        notes: payFormData.notes,
      });
      success(`Payment of ₹${amount} recorded successfully`);
      setIsPayModalOpen(false);
      fetchMemberData();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmittingPay(false);
    }
  };

  if (loading && !member) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/80"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-extrabold text-slate-100">{member?.fullName}</h2>
            <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
              member?.status === 'ACTIVE'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-slate-700/50 text-slate-400 border-slate-600'
            }`}>
              {member?.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Member ID: #{member?.id} &bull; Joined: {formatDate(member?.joiningDate)}
          </p>
        </div>
      </div>

      {/* Profile & Contact Details Bar */}
      <div className="glass-card rounded-2xl p-5 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
            <Phone className="w-4 h-4" />
          </div>
          <div>
            <p className="text-slate-400 font-medium text-[11px]">Contact Phone</p>
            <p className="text-slate-100 font-bold text-sm">{member?.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="truncate">
            <p className="text-slate-400 font-medium text-[11px]">Email Address</p>
            <p className="text-slate-100 font-medium truncate">{member?.email || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
            <DoorOpen className="w-4 h-4" />
          </div>
          <div>
            <p className="text-slate-400 font-medium text-[11px]">Room & Property</p>
            <p className="text-emerald-300 font-bold">
              {member?.roomNumber ? `${member.roomNumber} (${member.houseName})` : 'No Room Assigned'}
            </p>
          </div>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-panel border border-blue-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Billed Shares</p>
            <Receipt className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-2">{formatCurrency(summary?.totalBilled)}</h3>
          <p className="text-xs text-slate-400 mt-1">{summary?.totalBillsCount || 0} total bills allocated</p>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-emerald-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Paid</p>
            <CreditCard className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-emerald-400 mt-2">{formatCurrency(summary?.totalPaid)}</h3>
          <p className="text-xs text-slate-400 mt-1">Successfully settled</p>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-amber-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Outstanding Balance</p>
            <Wallet className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-amber-400 mt-2">{formatCurrency(summary?.outstandingBalance)}</h3>
          <p className="text-xs text-slate-400 mt-1">{summary?.unpaidBillsCount || 0} pending bills</p>
        </div>
      </div>

      {/* Historical Bill Allocations Table */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-slate-100">Bill Allocations & Splits</h3>
          </div>
        </div>

        {allocations.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">No bills have been allocated to this member yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Bill Title</th>
                  <th className="py-3 px-4">Month</th>
                  <th className="py-3 px-4">Allocated Share</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Remaining</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {allocations.map((alloc) => (
                  <tr key={alloc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-200">{alloc.billTitle}</td>
                    <td className="py-3 px-4 text-slate-400">{alloc.billingMonth}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{formatCurrency(alloc.allocatedAmount)}</td>
                    <td className="py-3 px-4 text-emerald-400 font-semibold">{formatCurrency(alloc.paidAmount)}</td>
                    <td className="py-3 px-4 font-bold text-amber-400">{formatCurrency(alloc.remainingBalance)}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                        alloc.paymentStatus === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : alloc.paymentStatus === 'PARTIALLY_PAID'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {alloc.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {alloc.paymentStatus !== 'PAID' && (
                        <button
                          onClick={() => handleOpenPay(alloc)}
                          className="px-3 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-semibold text-xs"
                        >
                          Collect Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment History Table */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-5 h-5 text-teal-400" />
          <h3 className="text-base font-bold text-slate-100">Payment History & Receipts ({payments.length})</h3>
        </div>

        {payments.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">No payments recorded for this member yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Receipt #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Transaction Ref</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-teal-300">{p.receiptNumber}</td>
                    <td className="py-3 px-4 text-slate-400">{formatDate(p.paymentDate)}</td>
                    <td className="py-3 px-4 font-bold text-emerald-400">{formatCurrency(p.amountPaid)}</td>
                    <td className="py-3 px-4 text-slate-300 uppercase">{p.paymentMethod}</td>
                    <td className="py-3 px-4 text-slate-400">{p.transactionReference || '-'}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                        p.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        {p.status}
                      </span>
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
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title={`Record Payment for ${member?.fullName}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 mb-2">
            <p><strong>Bill:</strong> {selectedAllocation?.billTitle} ({selectedAllocation?.billingMonth})</p>
            <p className="mt-1">
              <strong>Outstanding Balance:</strong>{' '}
              <span className="text-amber-400 font-bold">{formatCurrency(selectedAllocation?.remainingBalance)}</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Amount to Collect (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={selectedAllocation?.remainingBalance}
              required
              value={payFormData.amountPaid}
              onChange={(e) => setPayFormData({ ...payFormData, amountPaid: e.target.value })}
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
                value={payFormData.paymentDate}
                onChange={(e) => setPayFormData({ ...payFormData, paymentDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Payment Method *
              </label>
              <select
                value={payFormData.paymentMethod}
                onChange={(e) => setPayFormData({ ...payFormData, paymentMethod: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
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
              placeholder="e.g. UPI/123456789/GPAY"
              value={payFormData.transactionReference}
              onChange={(e) => setPayFormData({ ...payFormData, transactionReference: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Notes
            </label>
            <input
              type="text"
              placeholder="Optional payment notes"
              value={payFormData.notes}
              onChange={(e) => setPayFormData({ ...payFormData, notes: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsPayModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingPay}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md flex items-center gap-2"
            >
              {submittingPay && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MemberDetails;
