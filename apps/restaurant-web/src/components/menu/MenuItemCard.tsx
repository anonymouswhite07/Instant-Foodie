import React from 'react';
import { Pencil, Trash2, Leaf, Drumstick, Eye, EyeOff } from 'lucide-react';

export interface MenuItemData {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  discountPrice?: number;
  isVeg: boolean;
  isAvailable: boolean;
  category?: string;
  addOns?: Array<{ name: string; price: number }>;
  tags?: string[];
}

interface MenuItemCardProps {
  item: MenuItemData;
  onEdit: () => void;
  onDelete: () => void;
  onToggleAvailability: () => void;
}

export const MenuItemCard = ({ item, onEdit, onDelete, onToggleAvailability }: MenuItemCardProps) => {
  const hasDiscount = item.discountPrice && item.discountPrice < item.price;

  return (
    <div className={`glass-card p-4 flex gap-4 group ${!item.isAvailable ? 'opacity-60' : ''}`}>
      {/* Image */}
      <div className="w-20 h-20 rounded-xl bg-white/5 border border-white/10 shrink-0 overflow-hidden flex items-center justify-center">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <Drumstick size={24} className="text-white/20" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                item.isVeg
                  ? 'border-emerald-500 text-emerald-500'
                  : 'border-rose-500 text-rose-500'
              }`}>
                <span className={`h-2 w-2 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              </span>
              <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
            </div>
            {item.description && (
              <p className="text-[11px] text-white/40 leading-relaxed line-clamp-2 mb-1.5">{item.description}</p>
            )}
            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.tags.map((tag, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white/40 bg-white/5 uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Price */}
          <div className="text-right shrink-0">
            {hasDiscount ? (
              <>
                <p className="text-sm font-extrabold text-brand-primary">${item.discountPrice}</p>
                <p className="text-[10px] text-white/30 line-through">${item.price}</p>
              </>
            ) : (
              <p className="text-sm font-extrabold text-white">${item.price}</p>
            )}
          </div>
        </div>

        {/* Add-ons count */}
        {item.addOns && item.addOns.length > 0 && (
          <p className="text-[10px] text-white/30 mt-1">
            {item.addOns.length} add-on{item.addOns.length > 1 ? 's' : ''} available
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onToggleAvailability(); }}
          className={`h-8 w-8 rounded-lg flex items-center justify-center border transition-colors ${
            item.isAvailable
              ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/25'
              : 'bg-rose-500/15 border-rose-500/25 text-rose-400 hover:bg-rose-500/25'
          }`}
          title={item.isAvailable ? 'Mark unavailable' : 'Mark available'}
        >
          {item.isAvailable ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          title="Edit item"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="h-8 w-8 rounded-lg bg-rose-500/10 border border-rose-500/15 flex items-center justify-center text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/20 transition-colors"
          title="Delete item"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};
