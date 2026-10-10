import React, { useState, useEffect } from 'react';
import { roomApi, memberApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { 
  ArrowLeft, 
  DoorOpen, 
  Home, 
  Users, 
  Receipt, 
  CreditCard, 
  Wallet, 
  Loader2 
} from 'lucide-react';

const RoomDetails = ({ roomId, onBack, onSelectMember }) => {
  const [room, setRoom] = useState(null);
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const { error } = useToast();

  const fetchRoomData = async () => {
    try {
      setLoading(true);
      const [roomRes, summaryRes, membersRes] = await Promise.all([
        roomApi.getById(roomId),
        roomApi.getFinancialSummary(roomId),
        memberApi.getAll({ roomId, status: 'ACTIVE' }),
      ]);
      setRoom(roomRes.data);
      setSummary(summaryRes.data);
      setMembers(membersRes.data);
    } catch (err) {
      error('Failed to load room details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roomId) fetchRoomData();
  }, [roomId]);

  if (loading && !room) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const occupancy = members.length;
  const capacity = room?.capacity || 1;
  const pct = Math.min(100, Math.round((occupancy / capacity) * 100));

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
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-slate-100">{room?.roomNumber}</h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-teal-400 font-bold border border-teal-500/30">
              {room?.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
            <Home className="w-3.5 h-3.5 text-slate-500" /> {room?.houseName}
          </p>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-panel border border-blue-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Room Billed Total</p>
            <Receipt className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-2">{formatCurrency(summary?.totalBilled)}</h3>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-emerald-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Room Paid Total</p>
            <CreditCard className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-emerald-400 mt-2">{formatCurrency(summary?.totalPaid)}</h3>
        </div>

        <div className="p-4 rounded-2xl glass-panel border border-amber-500/30">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400 uppercase">Outstanding Balance</p>
            <Wallet className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-amber-400 mt-2">{formatCurrency(summary?.totalOutstanding)}</h3>
        </div>
      </div>

      {/* Occupancy Status */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-teal-400" />
            <h3 className="text-base font-bold text-slate-100">Occupancy & Bed Allocation</h3>
          </div>
          <span className="text-xs font-bold text-slate-300">
            {occupancy} of {capacity} beds occupied ({pct}%)
          </span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden my-3">
          <div
            className="bg-gradient-to-r from-teal-400 to-emerald-400 h-full rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        {room?.description && (
          <p className="text-xs text-slate-400 mt-2">{room.description}</p>
        )}
      </div>

      {/* Room Members Table */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-slate-100">Assigned Members ({members.length})</h3>
        </div>

        {members.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">No members assigned to this room yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-200">{m.fullName}</td>
                    <td className="py-3 px-4 text-slate-300">{m.phone}</td>
                    <td className="py-3 px-4 text-slate-400">{m.email || 'N/A'}</td>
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
    </div>
  );
};

export default RoomDetails;
