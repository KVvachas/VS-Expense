import React, { useState } from 'react';
import { billApi, paymentApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import { 
  Receipt, 
  Calendar, 
  Users, 
  CreditCard, 
  XCircle, 
  Loader2,
  MessageSquare,
  QrCode,
  Share2
} from 'lucide-react';

const BillDetailsModal = ({ isOpen, onClose, bill, onRefresh }) => {
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [qrAllocation, setQrAllocation] = useState(null);
  const [payFormData, setPayFormData] = useState({
    amountPaid: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI',
    transactionReference: '',
    notes: '',
  });
  const [submittingPay, setSubmittingPay] = useState(false);

  // Cancel bill dialog
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const { success, error } = useToast();

  if (!bill) return null;

  const totalAmount = bill.totalAmount || 0;
  const totalPaid = bill.totalPaidAmount || 0;
  const totalRemaining = bill.totalRemainingBalance || 0;
  const pct = totalAmount > 0 ? Math.min(100, Math.round((totalPaid / totalAmount) * 100)) : 0;

  const handleOpenPay = (alloc) => {
    setSelectedAllocation(alloc);
    setPayFormData({
      amountPaid: alloc.remainingBalance.toString(),
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      transactionReference: '',
      notes: `Settlement for ${bill.title}`,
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
      success(`Payment of ₹${amount} recorded`);
      setIsPayModalOpen(false);
      if (onRefresh) onRefresh();
      onClose();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleCancelBill = async () => {
    try {
      setCancelling(true);
      await billApi.cancel(bill.id);
      success('Bill cancelled successfully');
      setIsCancelOpen(false);
      if (onRefresh) onRefresh();
      onClose();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to cancel bill');
    } finally {
      setCancelling(false);
    }
  };

  const openWhatsAppReminder = (alloc) => {
    const text = encodeURIComponent(
      `*VS Expense Manager Reminder*\n` +
      `Hello ${alloc.memberNameSnapshot},\n` +
      `Your expense share for *${bill.title}* (${bill.billingMonth}) is *₹${alloc.remainingBalance}*.\n` +
      `Due Date: ${formatDate(bill.dueDate)}\n` +
      `Please settle via UPI to vsexpense@okhdfcbank.\nThank you!`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const upiQrUrl = qrAllocation 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
        `upi://pay?pa=vsexpense@okhdfcbank&pn=VS%20Expense&am=${qrAllocation.remainingBalance}&cu=INR&tn=${bill.title}`
      )}`
    : '';

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={bill.title} maxWidth="max-w-4xl">
        <div className="space-y-5">
          {/* Bill Meta Details */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <p className="text-slate-400 font-medium">Category</p>
              <p className="font-bold text-slate-200 mt-0.5">{bill.categoryName}</p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Billing Period</p>
              <p className="font-bold text-slate-200 mt-0.5">{bill.billingMonth}</p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Due Date</p>
              <p className="font-bold text-slate-200 mt-0.5">{formatDate(bill.dueDate)}</p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Status</p>
              <span className={`inline-block mt-0.5 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                bill.status === 'PAID'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : bill.status === 'CANCELLED'
                  ? 'bg-slate-700 text-slate-400 border-slate-600'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {bill.status}
              </span>
            </div>
          </div>

          {/* Collection Progress Bar */}
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">Total Billed: <strong className="text-slate-100">{formatCurrency(totalAmount)}</strong></span>
              <span className="text-emerald-400 font-bold">{formatCurrency(totalPaid)} Collected ({pct}%)</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-400 to-emerald-400 h-full rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-2">
              <span>Split among <strong>{bill.totalMembersAllocated}</strong> members</span>
              <span>Remaining Balance: <strong className="text-amber-400">{formatCurrency(totalRemaining)}</strong></span>
            </div>
          </div>

          {/* Member Allocations Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Member Share Breakdown
              </h4>
              <span className="text-[11px] text-slate-500">Paise-remainder mathematically balanced</span>
            </div>
            <div className="overflow-x-auto max-h-64 overflow-y-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-950 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Member</th>
                    <th className="py-2.5 px-3">Room</th>
                    <th className="py-2.5 px-3">Share</th>
                    <th className="py-2.5 px-3">Paid</th>
                    <th className="py-2.5 px-3">Balance</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {bill.allocations?.map((alloc) => (
                    <tr key={alloc.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-semibold text-slate-200">{alloc.memberNameSnapshot}</td>
                      <td className="py-2 px-3 text-slate-400">{alloc.roomNameSnapshot || 'N/A'}</td>
                      <td className="py-2 px-3 font-semibold text-slate-200">{formatCurrency(alloc.allocatedAmount)}</td>
                      <td className="py-2 px-3 text-emerald-400">{formatCurrency(alloc.paidAmount)}</td>
                      <td className="py-2 px-3 font-bold text-amber-400">{formatCurrency(alloc.remainingBalance)}</td>
                      <td className="py-2 px-3">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                          alloc.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}>
                          {alloc.paymentStatus}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {alloc.paymentStatus !== 'PAID' && bill.status !== 'CANCELLED' && (
                            <>
                              <button
                                onClick={() => openWhatsAppReminder(alloc)}
                                title="Send WhatsApp Reminder"
                                className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-all"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setQrAllocation(alloc)}
                                title="Show UPI QR Code"
                                className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 transition-all"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenPay(alloc)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-semibold text-xs"
                              >
                                Pay
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-700/60">
            {bill.status !== 'CANCELLED' ? (
              <button
                type="button"
                onClick={() => setIsCancelOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                Cancel Bill
              </button>
            ) : <div />}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Quick Pay Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title={`Record Payment - ${selectedAllocation?.memberNameSnapshot}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300">
            <p><strong>Member:</strong> {selectedAllocation?.memberNameSnapshot}</p>
            <p className="mt-1">
              <strong>Remaining Share:</strong>{' '}
              <span className="text-amber-400 font-bold">{formatCurrency(selectedAllocation?.remainingBalance)}</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Amount Paid (₹) *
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={payFormData.paymentDate}
                onChange={(e) => setPayFormData({ ...payFormData, paymentDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Method *
              </label>
              <select
                value={payFormData.paymentMethod}
                onChange={(e) => setPayFormData({ ...payFormData, paymentMethod: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Transaction Ref / UTR
            </label>
            <input
              type="text"
              placeholder="e.g. UPI/12345/GPAY"
              value={payFormData.transactionReference}
              onChange={(e) => setPayFormData({ ...payFormData, transactionReference: e.target.value })}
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

      {/* UPI QR Modal */}
      <Modal
        isOpen={Boolean(qrAllocation)}
        onClose={() => setQrAllocation(null)}
        title="Scan & Pay via UPI"
        maxWidth="max-w-sm"
      >
        {qrAllocation && (
          <div className="text-center space-y-4">
            <div className="bg-white p-4 rounded-2xl inline-block shadow-lg mx-auto">
              <img
                src={upiQrUrl}
                alt="UPI QR Code"
                className="w-48 h-48 mx-auto object-contain"
              />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-100">{formatCurrency(qrAllocation.remainingBalance)}</p>
              <p className="text-xs text-slate-400 mt-1">
                Payee: <strong className="text-emerald-400">vsexpense@okhdfcbank</strong>
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Member: {qrAllocation.memberNameSnapshot} • {bill.title}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setQrAllocation(null)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Confirmation */}
      <ConfirmDialog
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleCancelBill}
        title="Cancel Bill"
        message={`Are you sure you want to cancel '${bill.title}'? This will void all member allocations for this bill. If any payments already exist, please reverse them first.`}
        confirmText="Cancel Bill"
        loading={cancelling}
      />
    </>
  );
};

export default BillDetailsModal;
