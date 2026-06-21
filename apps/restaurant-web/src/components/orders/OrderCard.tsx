import React from 'react';
import { Clock, User, MapPin, Package } from 'lucide-react';
import { getOrderStatusBadge } from '../ui/Badge.js';

export interface OrderData {
  _id: string;
  orderNumber?: string;
  userId?: { name: string; phone: string } | string;
  items: Array<{
    menuItemId?: { name: string; price: number } | string;
    name?: string;
    quantity: number;
    price: number;
    addOns?: Array<{ name: string; price: number }>;
  }>;
  status: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryAddress?: {
    label?: string;
    address: string;
  };
  specialInstructions?: string;
  createdAt: string;
  statusTimeline?: Array<{ status: string; timestamp: string }>;
}

interface OrderCardProps {
  order: OrderData;
  onAccept?: () => void;
  onReject?: () => void;
  onPrepare?: () => void;
  onReady?: () => void;
  onClick?: () => void;
  compact?: boolean;
}

export const OrderCard = ({ order, onAccept, onReject, onPrepare, onReady, onClick, compact }: OrderCardProps) => {
  const customerName = typeof order.userId === 'object' && order.userId !== null
    ? order.userId.name
    : 'Customer';

  const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const itemNames = order.items.map(item => {
    const name = typeof item.menuItemId === 'object' && item.menuItemId !== null
      ? item.menuItemId.name
      : item.name || 'Item';
    const quantity = item.quantity || (item as any).qty || 1;
    return `${quantity}x ${name}`;
  });

  const isNew = order.status === 'placed';
  const isAccepted = order.status === 'accepted';
  const isPreparing = order.status === 'preparing';

  return (
    <div
      onClick={onClick}
      className={`glass-card p-4 cursor-pointer ${isNew ? 'pulse-new border-brand-primary/30' : ''} ${compact ? 'p-3' : ''}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white">
            #{order.orderNumber || order._id.slice(-6).toUpperCase()}
          </span>
          {getOrderStatusBadge(order.status)}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-white/40 font-medium">
          <Clock size={10} />
          <span>{timeAgo(order.createdAt)}</span>
        </div>
      </div>

      {/* Customer */}
      <div className="flex items-center gap-2 mb-2">
        <User size={12} className="text-white/40" />
        <span className="text-xs text-white/60 font-medium">{customerName}</span>
      </div>

      {/* Items */}
      <div className="mb-3 space-y-1">
        {itemNames.slice(0, compact ? 2 : 5).map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <Package size={10} className="text-white/30 shrink-0" />
            <span className="text-xs text-white/70 truncate">{item}</span>
          </div>
        ))}
        {itemNames.length > (compact ? 2 : 5) && (
          <span className="text-[10px] text-white/40 pl-4">+{itemNames.length - (compact ? 2 : 5)} more items</span>
        )}
      </div>

      {/* Special instructions */}
      {order.specialInstructions && !compact && (
        <div className="mb-3 p-2 rounded-lg bg-amber-500/10 border border-amber-500/15">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">Note</p>
          <p className="text-xs text-white/70">{order.specialInstructions}</p>
        </div>
      )}

      {/* Total */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <span className="text-xs text-white/40 font-medium">{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
        <span className="text-sm font-extrabold text-white">${order.total.toFixed(2)}</span>
      </div>

      {/* Actions */}
      {(onAccept || onReject || onPrepare || onReady) && (
        <div className="flex gap-2 mt-3">
          {isNew && onAccept && (
            <button
              onClick={(e) => { e.stopPropagation(); onAccept(); }}
              className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:brightness-110 text-white font-bold text-xs rounded-xl transition-all active:scale-95"
            >
              Accept
            </button>
          )}
          {isNew && onReject && (
            <button
              onClick={(e) => { e.stopPropagation(); onReject(); }}
              className="py-2.5 px-4 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-bold text-xs rounded-xl border border-rose-500/20 transition-all active:scale-95"
            >
              Reject
            </button>
          )}
          {isAccepted && onPrepare && (
            <button
              onClick={(e) => { e.stopPropagation(); onPrepare(); }}
              className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-white font-bold text-xs rounded-xl transition-all active:scale-95"
            >
              Prepare
            </button>
          )}
          {isPreparing && onReady && (
            <button
              onClick={(e) => { e.stopPropagation(); onReady(); }}
              className="flex-1 py-2.5 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-bold text-xs rounded-xl transition-all active:scale-95"
            >
              Mark Ready
            </button>
          )}
        </div>
      )}
    </div>
  );
};
