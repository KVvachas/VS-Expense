import React, { useState, useEffect } from 'react';
import { categoryApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { 
  Tags, 
  Plus, 
  Edit, 
  Loader2, 
  Zap, 
  Droplets, 
  Wifi, 
  Sparkles, 
  ShoppingBag, 
  Wrench, 
  Home, 
  FileText,
  Receipt
} from 'lucide-react';

const iconMap = {
  Zap: Zap,
  Droplets: Droplets,
  Wifi: Wifi,
  Sparkles: Sparkles,
  ShoppingBag: ShoppingBag,
  Wrench: Wrench,
  Home: Home,
  FileText: FileText,
  Receipt: Receipt,
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    icon: 'Receipt',
    color: '#4F46E5',
  });
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await categoryApi.getAll();
      setCategories(res.data);
    } catch (err) {
      error('Failed to load expense categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      code: '',
      description: '',
      icon: 'Receipt',
      color: '#4F46E5',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      code: cat.code,
      description: cat.description || '',
      icon: cat.icon || 'Receipt',
      color: cat.color || '#4F46E5',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      error('Please enter category name and code');
      return;
    }

    try {
      setSubmitting(true);
      if (editingCategory) {
        await categoryApi.update(editingCategory.id, formData);
        success('Category updated successfully');
      } else {
        await categoryApi.create(formData);
        success('Category created successfully');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const colorPresets = [
    '#F59E0B', '#06B6D4', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899', '#6366F1', '#EF4444', '#14B8A6'
  ];

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Expense Categories</h2>
          <p className="text-xs text-slate-400 mt-1">Configure categories for shared bills and operational expenditures</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Custom Category
        </button>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const IconComponent = iconMap[cat.icon] || Receipt;

            return (
              <div
                key={cat.id}
                className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md text-white font-bold"
                      style={{ backgroundColor: cat.color }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    {cat.isSystemDefault ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                        SYSTEM
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm mb-1">{cat.name}</h3>
                  <p className="text-[11px] font-mono text-emerald-400 font-semibold mb-2">{cat.code}</p>
                  {cat.description && (
                    <p className="text-xs text-slate-400/80 line-clamp-2">{cat.description}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800/80 mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    Color Code
                  </span>
                  <span>{cat.isSystemDefault ? 'Protected' : 'Editable'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Create Custom Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Category Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Newspaper & Waste Collection"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Code (Unique Identifier) *
            </label>
            <input
              type="text"
              required
              disabled={!!editingCategory}
              placeholder="e.g. NEWSPAPER"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-slate-100 font-mono uppercase focus:outline-none focus:border-emerald-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Monthly Malayala Manorama newspaper bill and garbage disposal charges"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Color Accent
            </label>
            <div className="flex items-center gap-2 mb-2">
              {colorPresets.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    formData.color === color ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-32 bg-slate-900 border border-slate-700 rounded-xl py-1.5 px-3 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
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
              {editingCategory ? 'Update Category' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;
