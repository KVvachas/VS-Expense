import React, { useState, useEffect } from 'react';
import { expenseApi, categoryApi, houseApi, roomApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  Wallet, 
  Plus, 
  Search, 
  Tag, 
  Home, 
  Calendar, 
  Receipt, 
  Trash2, 
  Edit, 
  Loader2,
  ExternalLink
} from 'lucide-react';

const Expenses = ({ isRecordOpen, setIsRecordOpen }) => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [houses, setHouses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [houseFilter, setHouseFilter] = useState('');
  const [sharedFilter, setSharedFilter] = useState('');

  // Modal states
  const [formData, setFormData] = useState({
    title: '',
    categoryId: '',
    houseId: '',
    roomId: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    payeeVendor: '',
    paymentMethod: 'CASH',
    description: '',
    receiptUrl: '',
    isSharedBill: false,
  });
  const [editingExpense, setEditingExpense] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { success, error } = useToast();

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const isShared = sharedFilter === 'true' ? true : sharedFilter === 'false' ? false : undefined;
      const [expRes, catRes, houseRes, roomRes] = await Promise.all([
        expenseApi.getAll({
          categoryId: categoryFilter || undefined,
          houseId: houseFilter || undefined,
          isSharedBill: isShared,
        }),
        categoryApi.getAll(),
        houseApi.getAll(),
        roomApi.getAll({}),
      ]);
      setExpenses(expRes.data);
      setCategories(catRes.data);
      setHouses(houseRes.data);
      setRooms(roomRes.data);

      if (catRes.data.length > 0 && !formData.categoryId) {
        setFormData((prev) => ({ ...prev, categoryId: catRes.data[0].id }));
      }
    } catch (err) {
      error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [categoryFilter, houseFilter, sharedFilter]);

  const handleOpenCreate = () => {
    setEditingExpense(null);
    setFormData({
      title: '',
      categoryId: categories.length > 0 ? categories[0].id : '',
      houseId: '',
      roomId: '',
      amount: '',
      expenseDate: new Date().toISOString().split('T')[0],
      payeeVendor: '',
      paymentMethod: 'CASH',
      description: '',
      receiptUrl: '',
      isSharedBill: false,
    });
    setIsRecordOpen(true);
  };

  const handleOpenEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      categoryId: expense.categoryId,
      houseId: expense.houseId || '',
      roomId: expense.roomId || '',
      amount: expense.amount.toString(),
      expenseDate: expense.expenseDate,
      payeeVendor: expense.payeeVendor || '',
      paymentMethod: expense.paymentMethod || 'CASH',
      description: expense.description || '',
      receiptUrl: expense.receiptUrl || '',
      isSharedBill: expense.isSharedBill || false,
    });
    setIsRecordOpen(true);
  };

  const handleOpenDelete = (expense) => {
    setDeleteTarget(expense);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (!formData.title.trim() || isNaN(amount) || amount <= 0) {
      error('Please enter a valid title and amount');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        categoryId: parseInt(formData.categoryId),
        houseId: formData.houseId ? parseInt(formData.houseId) : null,
        roomId: formData.roomId ? parseInt(formData.roomId) : null,
        amount,
      };

      if (editingExpense) {
        await expenseApi.update(editingExpense.id, payload);
        success('Expense updated successfully');
      } else {
        await expenseApi.create(payload);
        success('Expense recorded successfully');
      }
      setIsRecordOpen(false);
      fetchExpenses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to record expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setSubmitting(true);
      await expenseApi.delete(deleteTarget.id);
      success(`Expense '${deleteTarget.title}' deleted`);
      setIsDeleteOpen(false);
      fetchExpenses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to delete expense');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredExpenses = expenses.filter((e) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      e.title?.toLowerCase().includes(s) ||
      e.payeeVendor?.toLowerCase().includes(s) ||
      e.categoryName?.toLowerCase().includes(s) ||
      e.description?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Expense Management</h2>
          <p className="text-xs text-slate-400 mt-1">Track maintenance, repairs, groceries, rent, utilities, and general expenses</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Record New Expense
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={houseFilter}
          onChange={(e) => setHouseFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Houses</option>
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>

        <select
          value={sharedFilter}
          onChange={(e) => setSharedFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Expense Types</option>
          <option value="false">General Admin Expenses</option>
          <option value="true">Shared Bill Expenses</option>
        </select>
      </div>

      {/* Expenses Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Wallet className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-base font-semibold text-slate-300">No expenses found</p>
            <p className="text-xs mt-1">Record recurring or one-off expenses to track house and property operational costs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Property / Room</th>
                  <th className="py-3.5 px-4">Vendor / Payee</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {formatDate(expense.expenseDate)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      {expense.title}
                      {expense.description && (
                        <p className="text-[11px] text-slate-400 font-normal truncate max-w-xs">{expense.description}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="flex items-center gap-1.5 font-medium text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: expense.categoryColor || '#4F46E5' }} />
                        {expense.categoryName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {expense.houseName ? (
                        <span>{expense.houseName} {expense.roomNumber ? `(${expense.roomNumber})` : ''}</span>
                      ) : (
                        <span className="text-slate-500 italic">General Admin</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {expense.payeeVendor || '-'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-100">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      {expense.isSharedBill ? (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                          Shared Bill
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                          General
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!expense.isSharedBill && (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(expense)}
                            title="Edit Expense"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(expense)}
                            title="Delete Expense"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record / Edit Expense Modal */}
      <Modal
        isOpen={isRecordOpen}
        onClose={() => setIsRecordOpen(false)}
        title={editingExpense ? 'Edit Expense Record' : 'Record New Expense'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Expense Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bathroom plumbing tap replacement"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Category *
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="e.g. 750.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                House / Property
              </label>
              <select
                value={formData.houseId}
                onChange={(e) => setFormData({ ...formData, houseId: e.target.value, roomId: '' })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="">General Administrative (No House)</option>
                {houses.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Room (Optional)
              </label>
              <select
                value={formData.roomId}
                onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="">Entire House / Common Area</option>
                {rooms
                  .filter((r) => !formData.houseId || r.houseId === parseInt(formData.houseId))
                  .map((r) => (
                    <option key={r.id} value={r.id}>{r.roomNumber} ({r.houseName})</option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Expense Date *
              </label>
              <input
                type="date"
                required
                value={formData.expenseDate}
                onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Payment Method *
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI (GPay / PhonePe)</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Payee / Vendor Name
            </label>
            <input
              type="text"
              placeholder="e.g. City Hardware & Electricals"
              value={formData.payeeVendor}
              onChange={(e) => setFormData({ ...formData, payeeVendor: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Replaced faulty circuit breaker in first floor distribution box"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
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
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md flex items-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingExpense ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete expense '${deleteTarget?.title}'? This action cannot be undone.`}
        confirmText="Delete Expense"
        loading={submitting}
      />
    </div>
  );
};

export default Expenses;
