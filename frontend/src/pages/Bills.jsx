import React, { useState, useEffect } from 'react';
import { billApi, categoryApi, houseApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import CreateBillModal from '../components/CreateBillModal';
import BillDetailsModal from '../components/BillDetailsModal';
import { 
  Receipt, 
  Plus, 
  Search, 
  Calendar, 
  Users, 
  Filter, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Loader2 
} from 'lucide-react';

const Bills = ({ currentMonth, isCreateOpen, setIsCreateOpen }) => {
  const [bills, setBills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [monthFilter, setMonthFilter] = useState(currentMonth || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [houseFilter, setHouseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Details Modal
  const [selectedBill, setSelectedBill] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const { error } = useToast();

  const fetchBills = async () => {
    try {
      setLoading(true);
      const [billsRes, catsRes, housesRes] = await Promise.all([
        billApi.getAll({
          month: monthFilter || undefined,
          categoryId: categoryFilter || undefined,
          houseId: houseFilter || undefined,
          status: statusFilter || undefined,
        }),
        categoryApi.getAll(),
        houseApi.getAll(),
      ]);
      setBills(billsRes.data);
      setCategories(catsRes.data);
      setHouses(housesRes.data);
    } catch (err) {
      error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [monthFilter, categoryFilter, houseFilter, statusFilter]);

  const handleOpenDetails = (bill) => {
    setSelectedBill(bill);
    setIsDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Shared Bills & Allocations</h2>
          <p className="text-xs text-slate-400 mt-1">Create, monitor equal member allocations, and collect split payments</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Shared Bill
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2">
          <Calendar className="w-4 h-4 text-emerald-400 mr-2 shrink-0" />
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={houseFilter}
          onChange={(e) => setHouseFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Houses</option>
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="ISSUED">Issued / Unpaid</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PAID">Fully Paid</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Bills Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : bills.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
          <Receipt className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <p className="text-base font-semibold text-slate-300">No bills found for this period</p>
          <p className="text-xs mt-1">Create a shared bill (electricity, water, wifi, cleaner, etc.) to distribute shares equally among room members.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bills.map((bill) => {
            const total = bill.totalAmount || 0;
            const paid = bill.totalPaidAmount || 0;
            const remaining = bill.totalRemainingBalance || 0;
            const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
            const isFullyPaid = bill.status === 'PAID' || remaining === 0;

            return (
              <div
                key={bill.id}
                onClick={() => handleOpenDetails(bill)}
                className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: bill.categoryColor || '#10B981' }}
                      />
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {bill.categoryName}
                      </span>
                    </div>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                      bill.status === 'PAID'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : bill.status === 'PARTIALLY_PAID'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        : bill.status === 'CANCELLED'
                        ? 'bg-slate-700 text-slate-400 border-slate-600'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}>
                      {bill.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-100 text-base mb-1 group-hover:text-emerald-400 transition-colors line-clamp-1">
                    {bill.title}
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">
                    Period: <strong className="text-slate-300">{bill.billingMonth}</strong> &bull; Due: {formatDate(bill.dueDate)}
                  </p>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 mb-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Total Bill:</span>
                      <span className="font-bold text-slate-100">{formatCurrency(total)}</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mb-1.5">
                      <div
                        className="bg-gradient-to-r from-teal-400 to-emerald-400 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-emerald-400 font-medium">Collected: {formatCurrency(paid)}</span>
                      <span className={`font-semibold ${remaining > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                        Bal: {formatCurrency(remaining)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-500" /> {bill.totalMembersAllocated} members
                  </span>
                  <span className="text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center">
                    Allocations &rarr;
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Bill Modal */}
      <CreateBillModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchBills}
      />

      {/* Bill Details Modal */}
      {selectedBill && (
        <BillDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          bill={selectedBill}
          onRefresh={fetchBills}
        />
      )}
    </div>
  );
};

export default Bills;
