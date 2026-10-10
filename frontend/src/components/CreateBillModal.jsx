import React, { useState, useEffect } from 'react';
import { billApi, categoryApi, houseApi, roomApi, memberApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getCurrentMonthString } from '../utils/formatters';
import Modal from './Modal';
import { 
  Receipt, 
  Users, 
  DoorOpen, 
  Home, 
  Calculator, 
  CheckCircle2, 
  Loader2,
  Calendar,
  AlertCircle
} from 'lucide-react';

const CreateBillModal = ({ isOpen, onClose, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  const [houses, setHouses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [members, setMembers] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    categoryId: '',
    houseId: '',
    totalAmount: '',
    billingMonth: getCurrentMonthString(),
    billDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    distributionMethod: 'ROOM_WISE',
    description: '',
    attachmentUrl: '',
    selectedRoomIds: [],
    selectedMemberIds: [],
  });

  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();

  useEffect(() => {
    if (isOpen) {
      loadInitialData();
    }
  }, [isOpen]);

  const loadInitialData = async () => {
    try {
      const [catsRes, housesRes, roomsRes, membersRes] = await Promise.all([
        categoryApi.getAll(),
        houseApi.getAll({ status: 'ACTIVE' }),
        roomApi.getAll({}),
        memberApi.getAll({ status: 'ACTIVE' }),
      ]);
      setCategories(catsRes.data);
      setHouses(housesRes.data);
      setRooms(roomsRes.data);
      setMembers(membersRes.data);

      if (catsRes.data.length > 0 && !formData.categoryId) {
        setFormData((prev) => ({ ...prev, categoryId: catsRes.data[0].id }));
      }
      if (housesRes.data.length > 0 && !formData.houseId) {
        setFormData((prev) => ({ ...prev, houseId: housesRes.data[0].id }));
      }
    } catch (err) {
      error('Failed to load billing options');
    }
  };

  // Trigger allocation preview whenever distribution parameters change
  useEffect(() => {
    const amount = parseFloat(formData.totalAmount);
    if (!isNaN(amount) && amount > 0 && (formData.selectedRoomIds.length > 0 || formData.selectedMemberIds.length > 0 || formData.houseId)) {
      triggerPreview();
    } else {
      setPreview(null);
    }
  }, [
    formData.totalAmount,
    formData.distributionMethod,
    formData.selectedRoomIds,
    formData.selectedMemberIds,
    formData.houseId
  ]);

  const triggerPreview = async () => {
    const amount = parseFloat(formData.totalAmount);
    if (isNaN(amount) || amount <= 0) return;

    try {
      setLoadingPreview(true);
      const res = await billApi.previewAllocation({
        ...formData,
        categoryId: formData.categoryId || (categories[0]?.id || 1),
        totalAmount: amount,
      });
      setPreview(res.data);
    } catch (err) {
      setPreview(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleRoomToggle = (roomId) => {
    setFormData((prev) => {
      const exists = prev.selectedRoomIds.includes(roomId);
      const newRoomIds = exists
        ? prev.selectedRoomIds.filter((id) => id !== roomId)
        : [...prev.selectedRoomIds, roomId];
      return { ...prev, selectedRoomIds: newRoomIds };
    });
  };

  const handleMemberToggle = (memberId) => {
    setFormData((prev) => {
      const exists = prev.selectedMemberIds.includes(memberId);
      const newMemberIds = exists
        ? prev.selectedMemberIds.filter((id) => id !== memberId)
        : [...prev.selectedMemberIds, memberId];
      return { ...prev, selectedMemberIds: newMemberIds };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(formData.totalAmount);
    if (!formData.title.trim() || isNaN(amount) || amount <= 0) {
      error('Please provide a valid bill title and total amount');
      return;
    }
    if (!preview || preview.totalMembers === 0) {
      error('No active members are selected for this bill');
      return;
    }

    try {
      setSubmitting(true);
      await billApi.create({
        ...formData,
        categoryId: parseInt(formData.categoryId),
        houseId: formData.houseId ? parseInt(formData.houseId) : null,
        totalAmount: amount,
      });
      success(`Bill '${formData.title}' created and split equally among ${preview.totalMembers} members!`);
      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Shared Bill & Equal Allocation" maxWidth="max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Bill Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Bill Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. KSEB Electricity Bill - Oct 2026"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Expense Category *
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
              Total Bill Amount (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="e.g. 3250.00"
              value={formData.totalAmount}
              onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Billing Month (Period) *
            </label>
            <input
              type="month"
              required
              value={formData.billingMonth}
              onChange={(e) => setFormData({ ...formData, billingMonth: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Bill Date *
              </label>
              <input
                type="date"
                required
                value={formData.billDate}
                onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Distribution Method Selector */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3">
            Equal Distribution Mode *
          </label>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { id: 'ROOM_WISE', label: 'Room-Wise', desc: 'Select rooms to include occupants' },
              { id: 'MEMBER_WISE', label: 'Member-Wise', desc: 'Pick specific individual members' },
              { id: 'MIXED', label: 'Mixed Selection', desc: 'Combine rooms & individuals' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setFormData({ ...formData, distributionMethod: mode.id })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  formData.distributionMethod === mode.id
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-md'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:bg-slate-850'
                }`}
              >
                <p className="text-xs font-bold">{mode.label}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{mode.desc}</p>
              </button>
            ))}
          </div>

          {/* Room Selection Pills */}
          {(formData.distributionMethod === 'ROOM_WISE' || formData.distributionMethod === 'MIXED') && (
            <div className="mb-4">
              <label className="block text-[11px] font-semibold text-slate-400 mb-2">
                Select Rooms to include:
              </label>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                {rooms.map((r) => {
                  const selected = formData.selectedRoomIds.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRoomToggle(r.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                        selected
                          ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                          : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:bg-slate-700'
                      }`}
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                      <span>{r.roomNumber}</span>
                      <span className="text-[10px] text-slate-500 font-normal">({r.houseName})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Member Selection Pills */}
          {(formData.distributionMethod === 'MEMBER_WISE' || formData.distributionMethod === 'MIXED') && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-2">
                Select Members directly:
              </label>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                {members.map((m) => {
                  const selected = formData.selectedMemberIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleMemberToggle(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                        selected
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm'
                          : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:bg-slate-700'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{m.fullName}</span>
                      <span className="text-[10px] text-slate-500 font-normal">({m.roomNumber || 'No Room'})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Live Allocation Preview Box */}
        {preview && preview.previewItems.length > 0 && (
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-emerald-500/40">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Deterministic Split Preview ({preview.totalMembers} Members)
                </h4>
              </div>
              <span className="text-xs text-slate-300">
                Total Check: <strong className="text-emerald-400">{formatCurrency(preview.sumOfAllocations)}</strong>
              </span>
            </div>

            <div className="max-h-44 overflow-y-auto pr-1 space-y-1 text-xs">
              {preview.previewItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-slate-800/60 text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-slate-500 font-mono text-[11px]">#{idx + 1}</span>
                    <span className="font-semibold text-slate-200">{item.memberName}</span>
                    <span className="text-[11px] text-slate-400">({item.roomNumber})</span>
                  </div>
                  <span className="font-bold text-emerald-400 font-mono">
                    {formatCurrency(item.allocatedAmount)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 mt-2 text-right">
              Paise remainder deterministic rule applied. Sum exactly matches ₹{formData.totalAmount}.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !preview || preview.totalMembers === 0}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Save & Issue Bill
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateBillModal;
