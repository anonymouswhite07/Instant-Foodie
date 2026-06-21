import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { MenuItemCard, type MenuItemData } from '../components/menu/MenuItemCard.js';
import { Modal } from '../components/ui/Modal.js';
import { Plus, Search, Filter, Leaf, Drumstick, FolderOpen } from 'lucide-react';

// Demo data
const DEMO_CATEGORIES = ['All', 'Starters', 'Main Course', 'Breads', 'Rice', 'Desserts', 'Beverages'];

const DEMO_MENU_ITEMS: MenuItemData[] = [
  { _id: 'm1', name: 'Butter Chicken', description: 'Creamy tomato-based curry with tender chicken pieces, finished with butter and cream', image: '', price: 350, isVeg: false, isAvailable: true, category: 'Main Course', tags: ['bestseller', 'spicy'], addOns: [{ name: 'Extra Gravy', price: 50 }, { name: 'Boneless', price: 30 }] },
  { _id: 'm2', name: 'Paneer Tikka', description: 'Marinated cottage cheese cubes grilled in tandoor with bell peppers and onions', image: '', price: 280, discountPrice: 250, isVeg: true, isAvailable: true, category: 'Starters', tags: ['popular'] },
  { _id: 'm3', name: 'Chicken Biryani', description: 'Fragrant basmati rice layered with spiced chicken, saffron, and caramelized onions', image: '', price: 320, isVeg: false, isAvailable: true, category: 'Rice', tags: ['bestseller'] },
  { _id: 'm4', name: 'Dal Makhani', description: 'Black lentils slow-cooked overnight with butter, cream, and aromatic spices', image: '', price: 220, isVeg: true, isAvailable: true, category: 'Main Course', tags: [] },
  { _id: 'm5', name: 'Garlic Naan', description: 'Soft leavened bread topped with garlic and fresh coriander, baked in tandoor', image: '', price: 60, isVeg: true, isAvailable: true, category: 'Breads', tags: [] },
  { _id: 'm6', name: 'Fish Curry', description: 'Fresh fish fillets in a tangy coconut-based curry with curry leaves', image: '', price: 380, isVeg: false, isAvailable: false, category: 'Main Course', tags: ['new'] },
  { _id: 'm7', name: 'Gulab Jamun', description: 'Soft milk-solid dumplings soaked in rose-flavored sugar syrup', image: '', price: 120, isVeg: true, isAvailable: true, category: 'Desserts', tags: [] },
  { _id: 'm8', name: 'Mango Lassi', description: 'Thick yogurt smoothie blended with fresh Alphonso mango pulp', image: '', price: 90, isVeg: true, isAvailable: true, category: 'Beverages', tags: ['seasonal'] },
  { _id: 'm9', name: 'Tandoori Chicken', description: 'Half chicken marinated in yogurt and spices, roasted in clay oven', image: '', price: 420, isVeg: false, isAvailable: true, category: 'Starters', tags: ['popular'] },
  { _id: 'm10', name: 'Jeera Rice', description: 'Fragrant basmati rice tempered with cumin seeds and ghee', image: '', price: 150, isVeg: true, isAvailable: true, category: 'Rice', tags: [] },
];

interface MenuFormData {
  name: string;
  description: string;
  price: string;
  discountPrice: string;
  isVeg: boolean;
  category: string;
  tags: string;
}

const EMPTY_FORM: MenuFormData = {
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  isVeg: true,
  category: 'Main Course',
  tags: '',
};

export const MenuPage = () => {
  const [items, setItems] = useState<MenuItemData[]>(DEMO_MENU_ITEMS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<MenuItemData | null>(null);
  const [form, setForm] = useState<MenuFormData>(EMPTY_FORM);

  const filteredItems = items.filter(item => {
    if (activeCategory !== 'All' && item.category !== activeCategory) return false;
    if (vegFilter === 'veg' && !item.isVeg) return false;
    if (vegFilter === 'nonveg' && item.isVeg) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleToggleAvailability = (id: string) => {
    setItems(prev => prev.map(item =>
      item._id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ));
  };

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(item => item._id !== id));
  };

  const handleEdit = (item: MenuItemData) => {
    setEditItem(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      discountPrice: item.discountPrice ? String(item.discountPrice) : '',
      isVeg: item.isVeg,
      category: item.category || 'Main Course',
      tags: item.tags?.join(', ') || '',
    });
    setShowAddModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.price) return;

    const newItem: MenuItemData = {
      _id: editItem?._id || `m${Date.now()}`,
      name: form.name,
      description: form.description,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
      isVeg: form.isVeg,
      isAvailable: true,
      category: form.category,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    if (editItem) {
      setItems(prev => prev.map(i => i._id === editItem._id ? { ...i, ...newItem } : i));
    } else {
      setItems(prev => [newItem, ...prev]);
    }

    setShowAddModal(false);
    setEditItem(null);
    setForm(EMPTY_FORM);
  };

  const categoryCounts = DEMO_CATEGORIES.map(cat => ({
    name: cat,
    count: cat === 'All' ? items.length : items.filter(i => i.category === cat).length,
  }));

  return (
    <PageContainer
      title="Menu Management"
      subtitle={`${items.length} items across ${DEMO_CATEGORIES.length - 1} categories`}
      action={
        <button
          onClick={() => { setEditItem(null); setForm(EMPTY_FORM); setShowAddModal(true); }}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-bold text-sm rounded-2xl transition-all active:scale-95 shadow-lg shadow-brand-primary/20"
        >
          <Plus size={18} />
          <span>Add Item</span>
        </button>
      }
    >
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu items..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* Veg / Non-Veg Filter */}
        <div className="flex rounded-xl overflow-hidden border border-white/10">
          <button
            onClick={() => setVegFilter('all')}
            className={`px-3 py-2 text-xs font-bold transition-colors ${
              vegFilter === 'all' ? 'bg-white/10 text-white' : 'bg-white/5 text-white/40 hover:text-white/70'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setVegFilter('veg')}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-1 transition-colors ${
              vegFilter === 'veg' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-white/40 hover:text-white/70'
            }`}
          >
            <Leaf size={12} /> Veg
          </button>
          <button
            onClick={() => setVegFilter('nonveg')}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-1 transition-colors ${
              vegFilter === 'nonveg' ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-white/40 hover:text-white/70'
            }`}
          >
            <Drumstick size={12} /> Non-Veg
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categoryCounts.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setActiveCategory(cat.name)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === cat.name
                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            {cat.name}
            <span className="ml-1.5 opacity-60">{cat.count}</span>
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-white/30">
          <FolderOpen size={48} className="mb-3 opacity-30" />
          <p className="text-sm font-medium">No items found</p>
          <p className="text-xs mt-1">Try adjusting your filters or add a new item</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filteredItems.map((item) => (
            <MenuItemCard
              key={item._id}
              item={item}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item._id)}
              onToggleAvailability={() => handleToggleAvailability(item._id)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setEditItem(null); }}
        title={editItem ? 'Edit Menu Item' : 'Add Menu Item'}
      >
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Item Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Butter Chicken"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the dish..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors resize-none"
            />
          </div>

          {/* Price + Discount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Price ($)</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                placeholder="350"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Discount Price</label>
              <input
                type="number"
                value={form.discountPrice}
                onChange={(e) => setForm(prev => ({ ...prev, discountPrice: e.target.value }))}
                placeholder="Optional"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
              />
            </div>
          </div>

          {/* Category + Veg */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors"
              >
                {DEMO_CATEGORIES.filter(c => c !== 'All').map(cat => (
                  <option key={cat} value={cat} className="bg-brand-dark">{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Type</label>
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => setForm(prev => ({ ...prev, isVeg: true }))}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                    form.isVeg
                      ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                      : 'bg-white/5 border-white/10 text-white/40'
                  }`}
                >
                  <Leaf size={14} /> Veg
                </button>
                <button
                  onClick={() => setForm(prev => ({ ...prev, isVeg: false }))}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                    !form.isVeg
                      ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
                      : 'bg-white/5 border-white/10 text-white/40'
                  }`}
                >
                  <Drumstick size={14} /> Non-Veg
                </button>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Tags (comma separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm(prev => ({ ...prev, tags: e.target.value }))}
              placeholder="bestseller, spicy, new"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSave}
            disabled={!form.name || !form.price}
            className="w-full py-4 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-extrabold text-sm rounded-2xl transition-all active:scale-95 shadow-lg shadow-brand-primary/20 disabled:opacity-50"
          >
            {editItem ? 'Update Item' : 'Add to Menu'}
          </button>
        </div>
      </Modal>
    </PageContainer>
  );
};
