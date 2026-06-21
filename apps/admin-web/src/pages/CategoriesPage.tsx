import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { Badge } from '../components/ui/Badge.js';
import { Modal } from '../components/ui/Modal.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { api } from '../services/api.js';
import { Layers, Plus, Pencil, Trash2, HelpCircle } from 'lucide-react';

interface CategoryRecord {
  _id: string;
  name: string;
  icon?: string;
  isActive: boolean;
  createdAt?: string;
}

export const CategoriesPage = () => {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<any>('/admin/categories');
      if (res.success && res.data) {
        setCategories(res.data);
      } else {
        throw new Error(res.message || 'Failed to retrieve categories');
      }
    } catch (err: any) {
      console.error(err);
      setError('Backend connection failed. Displaying simulated platform food categories.');
      
      // Sandbox fallback data for pristine aesthetics
      setCategories([
        { _id: 'cat1', name: 'Burgers', icon: 'sandwich', isActive: true },
        { _id: 'cat2', name: 'Pizzas', icon: 'pizza', isActive: true },
        { _id: 'cat3', name: 'Pan-Asian', icon: 'bowl', isActive: true },
        { _id: 'cat4', name: 'Desserts', icon: 'cake', isActive: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setName('');
    setIcon('');
    setIsActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (cat: CategoryRecord) => {
    setEditingCategory(cat);
    setName(cat.name);
    setIcon(cat.icon || '');
    setIsActive(cat.isActive);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const payload = { name, icon, isActive };
      let res: any;
      if (editingCategory) {
        // Edit mode
        setCategories(prev =>
          prev.map(c => (c._id === editingCategory._id ? { ...c, ...payload } : c))
        );
        res = await api.put<any>(`/admin/categories/${editingCategory._id}`, payload);
      } else {
        // Create mode
        res = await api.post<any>('/admin/categories', payload);
        if (res.success && res.data) {
          setCategories(prev => [...prev, res.data]);
        }
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      console.error(err);
      fetchCategories();
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? All menu links will be removed.')) return;

    try {
      setCategories(prev => prev.filter(c => c._id !== id));
      await api.delete(`/admin/categories/${id}`);
    } catch (err) {
      console.error(err);
      fetchCategories();
    }
  };

  return (
    <PageContainer
      title="Food Categories"
      subtitle="Organize restaurant menus, structure product taxonomies, and manage menu directory categories."
      action={
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-brand-primary/20 glow-orange flex items-center gap-2"
        >
          <Plus size={15} />
          Create Category
        </button>
      }
    >
      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-6 flex items-center gap-3">
          <HelpCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner fullPage />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="glass-card p-6 border border-white/5 relative flex flex-col justify-between"
            >
              {/* Category card header */}
              <div className="flex items-start justify-between gap-4">
                <div className="h-12 w-12 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                  <Layers size={22} />
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat._id)}
                    className="h-8 w-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 hover:text-white hover:bg-rose-500 hover:border-transparent transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Category info */}
              <div className="mt-6 space-y-2">
                <h4 className="font-extrabold text-white text-lg leading-tight">{cat.name}</h4>
                <div className="flex items-center gap-2">
                  <Badge color={cat.isActive ? 'success' : 'neutral'} pulse={cat.isActive}>
                    {cat.isActive ? 'active' : 'disabled'}
                  </Badge>
                  {cat.icon && (
                    <span className="text-[10px] text-white/30 font-semibold tracking-wider uppercase">Icon: {cat.icon}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Category Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={editingCategory ? 'Update Category' : 'Create Category'}
        >
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Category Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Category Name (e.g. Burgers)"
                className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary"
              />
            </div>
            
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Category Icon Glyph</label>
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Lucide Icon Glyph (e.g. pizza, sandwich)"
                className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5">
              <div>
                <h5 className="font-bold text-white text-xs">Active Status</h5>
                <span className="text-[10px] text-white/30 font-medium">Visible to customers in the catalog</span>
              </div>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-5 w-5 rounded-lg border-white/10 bg-white/5 text-brand-primary focus:ring-brand-primary"
              />
            </div>

            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-4.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all"
            >
              {formLoading ? 'Applying details...' : editingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </form>
        </Modal>
      )}
    </PageContainer>
  );
};
