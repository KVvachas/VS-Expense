import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { portalApi } from '../api/client';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import { 
  Receipt, 
  CreditCard, 
  Calendar, 
  Home, 
  User, 
  Users, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  QrCode, 
  Printer, 
  LogOut, 
  Loader2, 
  ArrowUpRight,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Copy,
  Check
} from 'lucide-react';

const ResidentPortal = () => {
  const { user, logout } = useAuth();
  const { success, error } = useToast();

  const [portalData, setPortalData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Active section
  const [activeTab, setActiveTab] = useState('dues'); // 'dues' | 'history' | 'room'

  // Modals
  const [selectedPayAlloc, setSelectedPayAlloc] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await portalApi.getDashboard();
      setPortalData(res.data);
    } catch (err) {
      error(err.response?.data?.message || 'Failed to load resident dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const upiId = portalData?.systemSettings?.upi_vpa || 'vsexpense@okhdfcbank';
  const payeeName = portalData?.systemSettings?.upi_payee_name || 'VS Expense Manager';

  const copyUpiId = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    success('UPI ID copied to clipboard');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const getUpiQrUrl = (alloc) => {
    if (!alloc) return '';
    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${alloc.remainingBalance}&cu=INR&tn=${encodeURIComponent(alloc.billTitle || 'Room Expense')}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(upiUri)}`;
  };

  const openWhatsAppAdminNotice = (alloc) => {
    const text = encodeURIComponent(
      `Hello Admin,\n` +
      `I am ${portalData?.member?.fullName} (${portalData?.member?.roomNumber}).\n` +
      `I have initiated payment for ${alloc.billTitle} (${alloc.billingMonth}) of ₹${alloc.remainingBalance}.\n` +
      `Please check and record payment.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm font-semibold text-slate-300">Loading your resident account...</p>
        <p className="text-xs text-slate-500 mt-1">Universal Living Platform &bull; VSFreedomSolutions</p>
      </div>
    );
  }

  const member = portalData?.member || user;
  const outstanding = portalData?.outstandingBalance || 0;
  const totalPaid = portalData?.totalPaid || 0;
  const totalBilled = portalData?.totalBilled || 0;
  const unpaidCount = portalData?.unpaidBillsCount || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Resident Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-md">
              <Receipt className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                VS Expense <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">Resident Portal</span>
              </h1>
              <p className="text-[11px] text-slate-400">A product of VSFreedomSolutions</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 rounded-xl py-1.5 px-3 text-xs">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold text-slate-200">{member?.fullName}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{member?.roomNumber || 'Room N/A'}</span>
            </div>

            <button
              onClick={logout}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-6 w-full flex-1 space-y-6">
        {/* Welcome & Residence Banner */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-emerald-950/30 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Active Resident
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Namaskaram, {member?.fullName}!
              </h2>
              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 font-semibold text-slate-300">
                  <Home className="w-3.5 h-3.5 text-emerald-400" /> {member?.houseName || 'Resident Property'}
                </span>
                <span>•</span>
                <span className="text-teal-300 font-semibold">{member?.roomNumber}</span>
                <span>•</span>
                <span>Joined: {formatDate(member?.joiningDate)}</span>
              </p>
            </div>

            {/* Quick Balance Status */}
            <div className="text-left sm:text-right">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Outstanding Balance
              </span>
              <span className={`text-2xl font-black ${outstanding > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {formatCurrency(outstanding)}
              </span>
              {outstanding === 0 ? (
                <p className="text-[11px] text-emerald-400 font-medium">✓ All dues settled</p>
              ) : (
                <p className="text-[11px] text-amber-400 font-medium">
                  {unpaidCount} pending bill{unpaidCount > 1 ? 's' : ''} to settle
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4 KPI Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Balance Due</span>
            <p className={`text-xl font-extrabold mt-1 ${outstanding > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {formatCurrency(outstanding)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Payable to Property</p>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Paid to Date</span>
            <p className="text-xl font-extrabold text-emerald-400 mt-1">
              {formatCurrency(totalPaid)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Recorded Receipts</p>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Billed Shares</span>
            <p className="text-xl font-extrabold text-teal-300 mt-1">
              {formatCurrency(totalBilled)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Assigned Expenses</p>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Room Occupancy</span>
            <p className="text-xl font-extrabold text-cyan-300 mt-1">
              {(portalData?.roommates?.length || 0) + 1} Residents
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">{member?.roomNumber}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 text-xs font-bold gap-6">
          <button
            onClick={() => setActiveTab('dues')}
            className={`pb-3 transition-colors relative flex items-center gap-1.5 ${
              activeTab === 'dues' ? 'text-emerald-400 font-extrabold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Receipt className="w-4 h-4" />
            Pending Dues & Bills ({portalData?.pendingAllocations?.length || 0})
            {activeTab === 'dues' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 transition-colors relative flex items-center gap-1.5 ${
              activeTab === 'history' ? 'text-emerald-400 font-extrabold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Payment History & Receipts ({portalData?.payments?.length || 0})
            {activeTab === 'history' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('room')}
            className={`pb-3 transition-colors relative flex items-center gap-1.5 ${
              activeTab === 'room' ? 'text-emerald-400 font-extrabold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            Room & Roommates
            {activeTab === 'room' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>
        </div>

        {/* TAB 1: PENDING DUES */}
        {activeTab === 'dues' && (
          <div className="space-y-4">
            {portalData?.pendingAllocations?.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center border border-slate-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-100">All Expenses Cleared!</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  You have no pending bill allocations. When your administrator issues new shared bills (Electricity, Internet, Cleaning), they will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {portalData?.pendingAllocations?.map((alloc) => (
                  <div
                    key={alloc.id}
                    className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 border border-slate-700">
                            {alloc.categoryName || 'Household'}
                          </span>
                          <h4 className="text-base font-bold text-slate-100 mt-1.5">{alloc.billTitle}</h4>
                          <p className="text-xs text-slate-400">{alloc.billingMonth}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-semibold text-slate-500 uppercase block">Due Date</span>
                          <span className="text-xs font-bold text-amber-400">{formatDate(alloc.dueDate)}</span>
                        </div>
                      </div>

                      <div className="my-4 p-3 bg-slate-900/80 rounded-xl border border-slate-800 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 block">Total Share</span>
                          <span className="font-semibold text-slate-200">{formatCurrency(alloc.allocatedAmount)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Paid</span>
                          <span className="font-semibold text-emerald-400">{formatCurrency(alloc.paidAmount)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Balance Due</span>
                          <span className="font-bold text-amber-400 text-sm">{formatCurrency(alloc.remainingBalance)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => setSelectedPayAlloc(alloc)}
                        className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        Pay via UPI QR
                      </button>
                      <button
                        onClick={() => openWhatsAppAdminNotice(alloc)}
                        title="Notify Admin on WhatsApp"
                        className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-all"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PAYMENT HISTORY & RECEIPTS */}
        {activeTab === 'history' && (
          <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
            {portalData?.payments?.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                <CreditCard className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-semibold text-slate-300">No payment receipts yet</p>
                <p className="text-xs mt-1">Payments recorded for your bills will display here with official printable voucher receipts.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Receipt #</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Bill Title</th>
                      <th className="py-3 px-4">Amount Paid</th>
                      <th className="py-3 px-4">Mode</th>
                      <th className="py-3 px-4">Transaction UTR</th>
                      <th className="py-3 px-4 text-right">Voucher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {portalData?.payments?.map((pmt) => (
                      <tr key={pmt.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-teal-300">{pmt.receiptNumber}</td>
                        <td className="py-3 px-4 text-slate-400">{formatDate(pmt.paymentDate)}</td>
                        <td className="py-3 px-4 text-slate-200 font-semibold">{pmt.billTitle}</td>
                        <td className="py-3 px-4 font-bold text-emerald-400">{formatCurrency(pmt.amountPaid)}</td>
                        <td className="py-3 px-4 uppercase text-slate-300">{pmt.paymentMethod}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-400">{pmt.transactionReference || '-'}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedReceipt(pmt)}
                            className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 text-xs font-semibold flex items-center gap-1 ml-auto"
                          >
                            <Printer className="w-3 h-3" />
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ROOM & ROOMMATES */}
        {activeTab === 'room' && (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5 border border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-3">
                <Home className="w-5 h-5 text-emerald-400" /> Accommodation Overview
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Property</span>
                  <p className="font-bold text-slate-200 mt-0.5">{member?.houseName || 'Resident Property'}</p>
                </div>
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Room</span>
                  <p className="font-bold text-slate-200 mt-0.5">{member?.roomNumber}</p>
                </div>
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Mobile Contact</span>
                  <p className="font-mono font-bold text-emerald-400 mt-0.5">{member?.phone}</p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-teal-400" /> Roommates in {member?.roomNumber}
              </h3>
              {portalData?.roommates?.length === 0 ? (
                <p className="text-xs text-slate-400">You are currently the only resident assigned to this room.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {portalData?.roommates?.map((rm) => (
                    <div key={rm.id} className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sm text-slate-200">{rm.fullName}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{rm.phone}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Joined: {formatDate(rm.joiningDate)}</p>
                      </div>
                      <a
                        href={`tel:${rm.phone}`}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30"
                        title="Call Roommate"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* UPI QR Code Modal */}
      <Modal
        isOpen={Boolean(selectedPayAlloc)}
        onClose={() => setSelectedPayAlloc(null)}
        title="Scan & Settle via UPI"
        maxWidth="max-w-sm"
      >
        {selectedPayAlloc && (
          <div className="text-center space-y-4">
            <div className="bg-white p-4 rounded-2xl inline-block shadow-lg mx-auto">
              <img
                src={getUpiQrUrl(selectedPayAlloc)}
                alt="UPI QR Code"
                className="w-48 h-48 mx-auto object-contain"
              />
            </div>

            <div>
              <p className="text-2xl font-black text-white">{formatCurrency(selectedPayAlloc.remainingBalance)}</p>
              <p className="text-xs text-slate-400 mt-1">{selectedPayAlloc.billTitle} ({selectedPayAlloc.billingMonth})</p>
            </div>

            {/* UPI ID Copy Box */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <div className="text-left">
                <span className="text-[10px] text-slate-500 uppercase block font-semibold">Payee UPI ID</span>
                <span className="font-mono text-emerald-400 font-bold">{upiId}</span>
              </div>
              <button
                type="button"
                onClick={copyUpiId}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                title="Copy UPI ID"
              >
                {copiedUpi ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Scan with Google Pay, PhonePe, or Paytm. Once completed, notify property admin with your UTR ref.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSelectedPayAlloc(null)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Official Voucher Receipt Modal */}
      <Modal
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        title="Official Payment Voucher Receipt"
        maxWidth="max-w-lg"
      >
        {selectedReceipt && (
          <div className="space-y-4">
            <div id="printable-voucher" className="p-6 rounded-2xl bg-white text-slate-900 font-sans shadow-md border border-slate-200">
              <div className="flex items-start justify-between border-b pb-4 border-slate-200">
                <div>
                  <h3 className="text-lg font-black text-emerald-800 tracking-tight">VS EXPENSE MANAGER</h3>
                  <p className="text-[11px] text-slate-600 font-medium">A product of VSFreedomSolutions &bull; All Rights Reserved</p>
                  <p className="text-[10px] text-slate-500">Official Resident Payment Receipt</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    PAID VOUCHER
                  </span>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-1">#{selectedReceipt.receiptNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 py-4 text-xs border-b border-slate-200">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Resident Name</span>
                  <p className="font-bold text-slate-900 text-sm">{member?.fullName}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Date</span>
                  <p className="font-semibold text-slate-800">{formatDate(selectedReceipt.paymentDate)}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Room & Residence</span>
                  <p className="font-semibold text-slate-800">{member?.roomNumber} • {member?.houseName}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Payment Mode</span>
                  <p className="font-semibold text-slate-800 uppercase">{selectedReceipt.paymentMethod}</p>
                </div>
                {selectedReceipt.transactionReference && (
                  <div className="col-span-2">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold">Transaction / UTR Reference</span>
                    <p className="font-mono text-xs text-slate-700">{selectedReceipt.transactionReference}</p>
                  </div>
                )}
              </div>

              <div className="py-4 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 rounded-xl my-2">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Amount Paid</span>
                <span className="text-xl font-black text-emerald-700">{formatCurrency(selectedReceipt.amountPaid)}</span>
              </div>

              <div className="pt-4 flex items-center justify-between text-[11px] text-slate-500">
                <div>
                  <p className="font-medium">System Verified Acknowledgement</p>
                  <p className="text-[10px]">Currency: INR (₹) • Timezone: Asia/Kolkata</p>
                </div>
                <div className="text-right">
                  <div className="h-6 w-24 border-b border-slate-400 ml-auto mb-1" />
                  <p className="font-bold text-slate-700">Property Manager</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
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

export default ResidentPortal;
