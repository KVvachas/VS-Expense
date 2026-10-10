import React, { useState, useEffect } from 'react';
import { houseApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  Home, 
  Plus, 
  Search, 
  MapPin, 
  DoorOpen, 
  Users, 
  Edit, 
  Archive, 
  ChevronRight,
  Loader2 
} from 'lucide-react';

const Houses = ({ onSelectHouse }) => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState(null);
  const [formData, setFormData] = useState({ name: '', address: '', description: '', status: 'ACTIVE' });
  const [submitting, setSubmitting] = useState(false);

  // Archive dialog
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const { success, error } = useToast();

  const fetchHouses = async () => {
    try {
      setLoading(true);
      const res = await houseApi.getAll({ search: search || undefined, status: statusFilter || undefined });
      setHouses(res.data);
    } catch (err) {
      error('Failed to load houses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouses();
  }, [search, statusFilter]);

  const handleOpenCreate = () => {
    setEditingHouse(null);
    setFormData({ name: '', address: '', description: '', status: 'ACTIVE' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (house, e) => {
    e.stopPropagation();
    setEditingHouse(house);
    setFormData({
      name: house.name,
      address: house.address,
      description: house.description || '',
      status: house.status || 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenArchive = (house, e) => {
    e.stopPropagation();
    setArchiveTarget(house);
    setIsArchiveOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.address.trim()) {
      error('Please provide house name and address');
      return;
    }

    try {
      setSubmitting(true);
      if (editingHouse) {
        await houseApi.update(editingHouse.id, formData);
        success('House updated successfully');
      } else {
        await houseApi.create(formData);
        success('House created successfully');
      }
      setIsModalOpen(false);
      fetchHouses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save house');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;
    try {
      setSubmitting(true);
      await houseApi.delete(archiveTarget.id);
      success(`House '${archiveTarget.name}' archived`);
      setIsArchiveOpen(false);
      fetchHouses();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to archive house');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Houses & Properties</h2>
          <p className="text-xs text-slate-400 mt-1">Manage shared houses, apartments, hostels, and residential properties</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Add New House
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search houses by name or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Houses Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : houses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
          <Home className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <p className="text-base font-semibold text-slate-300">No houses found</p>
          <p className="text-xs mt-1">Add your first shared house to start tracking rooms, members, and expenses.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {houses.map((house) => (
            <div
              key={house.id}
              onClick={() => onSelectHouse && onSelectHouse(house.id)}
              className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="font-bold text-slate-100 text-base group-hover:text-emerald-400 transition-colors">
                    {house.name}
                  </h3>
                  <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                    house.status === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : house.status === 'ARCHIVED'
                      ? 'bg-slate-700/50 text-slate-400 border-slate-600'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}>
                    {house.status}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-slate-400 text-xs mb-4">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="line-clamp-2">{house.address}</p>
                </div>

                {house.description && (
                  <p className="text-xs text-slate-400/80 mb-4 line-clamp-2 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/60">
                    {house.description}
                  </p>
                )}
              </div>

              <div>
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-xs text-slate-300 mb-4">
                  <div className="flex items-center gap-2">
                    <DoorOpen className="w-4 h-4 text-teal-400" />
                    <span><strong>{house.roomCount || 0}</strong> Rooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span><strong>{house.memberCount || 0}</strong> Members</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleOpenEdit(house, e)}
                      title="Edit House"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {house.status !== 'ARCHIVED' && (
                      <button
                        onClick={(e) => handleOpenArchive(house, e)}
                        title="Archive House"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center">
                    Details <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit House Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHouse ? 'Edit House Details' : 'Add New House'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              House Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Meenachil Heights Villa"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Full Address *
            </label>
            <textarea
              required
              rows={2}
              placeholder="e.g. 104 Park Avenue, Central District, Building A"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description / Facilities
            </label>
            <textarea
              rows={2}
              placeholder="e.g. 2-storey house, includes common kitchen, hall, 3 car parking spaces."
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
              <option value="ARCHIVED">ARCHIVED</option>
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
              {editingHouse ? 'Update House' : 'Save House'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Archive Dialog */}
      <ConfirmDialog
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={handleConfirmArchive}
        title="Archive House"
        message={`Are you sure you want to archive '${archiveTarget?.name}'? Rooms and historical data will be preserved.`}
        confirmText="Archive House"
        loading={submitting}
      />
    </div>
  );
};

export default Houses;
