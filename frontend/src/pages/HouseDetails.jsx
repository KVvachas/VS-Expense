import React, { useState, useEffect } from 'react';
import { houseApi, roomApi, memberApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/Modal';
import { 
  ArrowLeft, 
  MapPin, 
  DoorOpen, 
  Users, 
  Plus, 
  Receipt, 
  CreditCard, 
  Wallet, 
  Loader2 
} from 'lucide-react';

const HouseDetails = ({ houseId, onBack, onSelectRoom, onSelectMember }) => {
  const [house, setHouse] = useState(null);
  const [summary, setSummary] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Room Modal inside house
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [roomFormData, setRoomFormData] = useState({ roomNumber: '', capacity: 2, description: '', status: 'ACTIVE' });
  const [submittingRoom, setSubmittingRoom] = useState(false);

  const { success, error } = useToast();

  const fetchHouseData = async () => {
    try {
      setLoading(true);
      const [houseRes, summaryRes, roomsRes, membersRes] = await Promise.all([
        houseApi.getById(houseId),
        houseApi.getFinancialSummary(houseId),
        roomApi.getAll({ houseId }),
        memberApi.getAll({ houseId, status: 'ACTIVE' }),
      ]);
      setHouse(houseRes.data);
      setSummary(summaryRes.data);
      setRooms(roomsRes.data);
      setMembers(membersRes.data);
    } catch (err) {
      error('Failed to load house details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (houseId) fetchHouseData();
  }, [houseId]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomFormData.roomNumber.trim()) {
      error('Please enter a room number or name');
      return;
    }

    try {
      setSubmittingRoom(true);
      await roomApi.create({ ...roomFormData, houseId });
      success('Room added to ' + house.name);
      setIsRoomModalOpen(false);
      setRoomFormData({ roomNumber: '', capacity: 2, description: '', status: 'ACTIVE' });
      fetchHouseData();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to create room');
    } finally {
      setSubmittingRoom(false);
    }
  };

  if (loading && !house) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/80"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100">{house?.name}</h2>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {house?.address}
          </p>
        </div>
      </div>

      {/* House Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-panel border border-blue-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Billed</p>
            <Receipt className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-2">{formatCurrency(summary?.totalBilled)}</h3>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-emerald-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Collected</p>
            <CreditCard className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-emerald-400 mt-2">{formatCurrency(summary?.totalCollected)}</h3>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-amber-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Outstanding Balance</p>
            <Wallet className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-amber-400 mt-2">{formatCurrency(summary?.totalOutstanding)}</h3>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-rose-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">House Expenses</p>
            <Wallet className="w-5 h-5 text-rose-400" />
          </div>
          <h3 className="text-xl font-bold text-rose-400 mt-2">{formatCurrency(summary?.totalExpenses)}</h3>
        </div>
      </div>

      {/* Rooms in this House */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-teal-400" />
            <h3 className="text-base font-bold text-slate-100">Rooms in this House ({rooms.length})</h3>
          </div>
          <button
            onClick={() => setIsRoomModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-xs shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Room
          </button>
        </div>

        {rooms.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">No rooms created in this house yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {rooms.map((room) => (
              <div
                key={room.id}
                onClick={() => onSelectRoom && onSelectRoom(room.id)}
                className="p-4 rounded-xl glass-panel border border-slate-800 hover:border-teal-500/40 cursor-pointer transition-all hover:translate-y-[-2px] group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-200 text-sm group-hover:text-teal-300 transition-colors">
                    {room.roomNumber}
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 font-bold border border-teal-500/30">
                    {room.currentOccupancy || 0} / {room.capacity} beds
                  </span>
                </div>
                {room.description && (
                  <p className="text-xs text-slate-400 line-clamp-1 mb-2">{room.description}</p>
                )}
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-teal-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, ((room.currentOccupancy || 0) / room.capacity) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Members in this House */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-slate-100">Current Occupants ({members.length})</h3>
        </div>

        {members.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">No active members residing in this house currently.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-200">{m.fullName}</td>
                    <td className="py-3 px-4 text-teal-400 font-medium">{m.roomNumber || 'No Room'}</td>
                    <td className="py-3 px-4 text-slate-300">{m.phone}</td>
                    <td className="py-3 px-4 text-slate-400">{formatDate(m.joiningDate)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectMember && onSelectMember(m.id)}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold"
                      >
                        View Profile &rarr;
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Room Modal */}
      <Modal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        title={`Add Room to ${house?.name}`}
      >
        <form onSubmit={handleCreateRoom} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Room Number / Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Room 103 (First Floor)"
              value={roomFormData.roomNumber}
              onChange={(e) => setRoomFormData({ ...roomFormData, roomNumber: e.target.value })}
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
              value={roomFormData.capacity}
              onChange={(e) => setRoomFormData({ ...roomFormData, capacity: parseInt(e.target.value) || 1 })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Attached bath, cupboard, AC fitted"
              value={roomFormData.description}
              onChange={(e) => setRoomFormData({ ...roomFormData, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsRoomModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingRoom}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md flex items-center gap-2"
            >
              {submittingRoom && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Room
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HouseDetails;
