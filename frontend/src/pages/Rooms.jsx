import React, { useState, useEffect } from 'react';
import { roomApi, houseApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  DoorOpen, 
  Plus, 
  Home, 
  Users, 
  Edit, 
  Trash2, 
  ChevronRight, 
  Loader2 
} from 'lucide-react';

const Rooms = ({ onSelectRoom }) => {
  const [rooms, setRooms] = useState([]);
  const [houses, setHouses] = useState([]);
  const [houseFilter, setHouseFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({ houseId: '', roomNumber: '', capacity: 2, description: '', status: 'ACTIVE' });
  const [submitting, setSubmitting] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { success, error } = useToast();

  const fetchRoomsAndHouses = async () => {
    try {
      setLoading(true);
      const [roomsRes, housesRes] = await Promise.all([
        roomApi.getAll({ houseId: houseFilter || undefined }),
        houseApi.getAll(),
      ]);
      setRooms(roomsRes.data);
      setHouses(housesRes.data);
    } catch (err) {
      error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomsAndHouses();
  }, [houseFilter]);

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setFormData({
      houseId: houses.length > 0 ? houses[0].id : '',
      roomNumber: '',
      capacity: 2,
      description: '',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room, e) => {
    e.stopPropagation();
    setEditingRoom(room);
    setFormData({
      houseId: room.houseId,
      roomNumber: room.roomNumber,
      capacity: room.capacity,
      description: room.description || '',
      status: room.status || 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenDelete = (room, e) => {
    e.stopPropagation();
    setDeleteTarget(room);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.houseId || !formData.roomNumber.trim()) {
      error('Please select house and enter room number');
      return;
    }

    try {
      setSubmitting(true);
      if (editingRoom) {
        await roomApi.update(editingRoom.id, formData);
        success('Room updated successfully');
      } else {
        await roomApi.create(formData);
        success('Room created successfully');
      }
      setIsModalOpen(false);
      fetchRoomsAndHouses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save room');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setSubmitting(true);
      await roomApi.delete(deleteTarget.id);
      success(`Room '${deleteTarget.roomNumber}' processed`);
      setIsDeleteOpen(false);
      fetchRoomsAndHouses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to delete room');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Rooms & Accommodations</h2>
          <p className="text-xs text-slate-400 mt-1">Manage bed capacities, member assignments, and occupancy</p>
        </div>
        <button
          onClick={handleOpenCreate}
          disabled={houses.length === 0}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          Add New Room
        </button>
      </div>

      {/* House Filter Bar */}
      <div className="flex items-center gap-3">
        <Home className="w-4 h-4 text-slate-400 shrink-0" />
        <select
          value={houseFilter}
          onChange={(e) => setHouseFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer max-w-xs"
        >
          <option value="">All Houses</option>
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
          <DoorOpen className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <p className="text-base font-semibold text-slate-300">No rooms found</p>
          <p className="text-xs mt-1">Create a room inside one of your houses to begin assigning members.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => {
            const occupancy = room.currentOccupancy || 0;
            const isFull = occupancy >= room.capacity;
            const pct = Math.min(100, Math.round((occupancy / room.capacity) * 100));

            return (
              <div
                key={room.id}
                onClick={() => onSelectRoom && onSelectRoom(room.id)}
                className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-teal-500/40 cursor-pointer transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-slate-100 text-base group-hover:text-teal-300 transition-colors">
                      {room.roomNumber}
                    </h3>
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                      isFull
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {isFull ? 'FULL' : `${room.capacity - occupancy} Beds Free`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
                    <Home className="w-3.5 h-3.5 text-slate-500" />
                    <span>{room.houseName}</span>
                  </div>

                  {room.description && (
                    <p className="text-xs text-slate-400/80 mb-4 line-clamp-2 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/60">
                      {room.description}
                    </p>
                  )}
                </div>

                <div>
                  {/* Capacity Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-emerald-400" /> Occupancy:
                      </span>
                      <span className="font-bold">{occupancy} / {room.capacity}</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-teal-500 to-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleOpenEdit(room, e)}
                        title="Edit Room"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleOpenDelete(room, e)}
                        title="Delete Room"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-teal-400 group-hover:translate-x-1 transition-transform flex items-center">
                      Room Ledger <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRoom ? 'Edit Room' : 'Add New Room'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              House *
            </label>
            <select
              required
              value={formData.houseId}
              onChange={(e) => setFormData({ ...formData, houseId: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="">Select a house</option>
              {houses.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Room Number / Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Room 101 or Suite A"
              value={formData.roomNumber}
              onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Capacity (Bed Count) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Balcony view, attached bathroom, wardrobe"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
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
              {editingRoom ? 'Update Room' : 'Save Room'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Room"
        message={`Are you sure you want to delete room '${deleteTarget?.roomNumber}'? If active members are currently assigned, the room will be safely deactivated instead.`}
        confirmText="Delete Room"
        loading={submitting}
      />
    </div>
  );
};

export default Rooms;
