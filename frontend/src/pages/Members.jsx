import React, { useState, useEffect } from 'react';
import { memberApi, roomApi, houseApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  DoorOpen, 
  Home, 
  Edit, 
  UserX, 
  ChevronRight, 
  Loader2 
} from 'lucide-react';

const Members = ({ onSelectMember }) => {
  const [members, setMembers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [houseFilter, setHouseFilter] = useState('');
  const [roomFilter, setRoomFilter] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    roomId: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Deactivate dialog
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);

  const { success, error } = useToast();

  const fetchMembersAndRooms = async () => {
    try {
      setLoading(true);
      const [membersRes, roomsRes, housesRes] = await Promise.all([
        memberApi.getAll({
          search: search || undefined,
          status: statusFilter || undefined,
          houseId: houseFilter || undefined,
          roomId: roomFilter || undefined,
        }),
        roomApi.getAll({ houseId: houseFilter || undefined }),
        houseApi.getAll(),
      ]);
      setMembers(membersRes.data);
      setRooms(roomsRes.data);
      setHouses(housesRes.data);
    } catch (err) {
      error('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembersAndRooms();
  }, [search, statusFilter, houseFilter, roomFilter]);

  const handleOpenCreate = () => {
    setEditingMember(null);
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      roomId: '',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member, e) => {
    e.stopPropagation();
    setEditingMember(member);
    setFormData({
      fullName: member.fullName,
      phone: member.phone,
      email: member.email || '',
      roomId: member.roomId || '',
      joiningDate: member.joiningDate,
      status: member.status || 'ACTIVE',
      notes: member.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenDeactivate = (member, e) => {
    e.stopPropagation();
    setDeactivateTarget(member);
    setIsDeactivateOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim()) {
      error('Please enter member full name and phone number');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        roomId: formData.roomId ? parseInt(formData.roomId) : null,
      };

      if (editingMember) {
        await memberApi.update(editingMember.id, payload);
        success('Member updated successfully');
      } else {
        await memberApi.create(payload);
        success('Member added successfully');
      }
      setIsModalOpen(false);
      fetchMembersAndRooms();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      setSubmitting(true);
      await memberApi.deactivate(deactivateTarget.id);
      success(`Member '${deactivateTarget.fullName}' deactivated. Historical bills & payments preserved.`);
      setIsDeactivateOpen(false);
      fetchMembersAndRooms();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to deactivate member');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Member Directory</h2>
          <p className="text-xs text-slate-400 mt-1">Manage shared house occupants, room assignments, and contact details</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Inactive Only</option>
        </select>

        <select
          value={houseFilter}
          onChange={(e) => {
            setHouseFilter(e.target.value);
            setRoomFilter('');
          }}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Houses</option>
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>

        <select
          value={roomFilter}
          onChange={(e) => setRoomFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Rooms</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.roomNumber} ({r.houseName})</option>
          ))}
        </select>
      </div>

      {/* Members Directory Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : members.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
          <Users className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <p className="text-base font-semibold text-slate-300">No members match your criteria</p>
          <p className="text-xs mt-1">Add new members to assign them to rooms and include them in shared expense splits.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <div
              key={member.id}
              onClick={() => onSelectMember && onSelectMember(member.id)}
              className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400 text-sm">
                      {member.fullName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 text-base group-hover:text-emerald-400 transition-colors">
                        {member.fullName}
                      </h3>
                      <p className="text-[11px] text-slate-500">Joined: {formatDate(member.joiningDate)}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                    member.status === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-700/50 text-slate-400 border-slate-600'
                  }`}>
                    {member.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 my-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-slate-200 font-medium">{member.phone}</span>
                  </div>
                  {member.email && (
                    <div className="flex items-center gap-2 text-slate-400">
                      <Mail className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span className="truncate text-slate-300">{member.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-slate-400">
                    <DoorOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate font-semibold text-emerald-300">
                      {member.roomNumber ? `${member.roomNumber} (${member.houseName})` : 'No Room Assigned'}
                    </span>
                  </div>
                </div>

                {member.notes && (
                  <p className="text-xs text-slate-400/80 mb-4 line-clamp-1 italic">
                    "{member.notes}"
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => handleOpenEdit(member, e)}
                    title="Edit Member"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {member.status === 'ACTIVE' && (
                    <button
                      onClick={(e) => handleOpenDeactivate(member, e)}
                      title="Deactivate Member"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    >
                      <UserX className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <span className="text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center">
                  Ledger & Details <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Member Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMember ? 'Edit Member Profile' : 'Add New Member'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Vivek Nair"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Phone Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. +91 94471 23456"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. vivek@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Room Assignment
              </label>
              <select
                value={formData.roomId}
                onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="">No Room (Unassigned)</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.roomNumber} - {r.houseName} ({r.currentOccupancy || 0}/{r.capacity} beds)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Joining Date *
              </label>
              <input
                type="date"
                required
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Notes / Profession
            </label>
            <input
              type="text"
              placeholder="e.g. Software Engineer, Tech Mahindra"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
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
              {editingMember ? 'Update Member' : 'Save Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Dialog */}
      <ConfirmDialog
        isOpen={isDeactivateOpen}
        onClose={() => setIsDeactivateOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Member"
        message={`Are you sure you want to deactivate '${deactivateTarget?.fullName}'? Historical bills, allocations, and payment records are permanently preserved and will not be altered.`}
        confirmText="Deactivate Member"
        loading={submitting}
      />
    </div>
  );
};

export default Members;
