import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { OrderCard, type OrderData } from '../components/orders/OrderCard.js';
import { OrderTimer } from '../components/orders/OrderTimer.js';
import { Modal } from '../components/ui/Modal.js';
import { Badge, getOrderStatusBadge } from '../components/ui/Badge.js';
import { ShoppingBag, Clock, ChefHat, CheckCircle2, Truck, User, MapPin, Package } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { SOCKET_EVENTS, ROOMS } from '@instant_foodiev1/shared';

const COLUMNS = [
  { key: 'placed', label: 'New Orders', icon: ShoppingBag, color: 'text-brand-primary', bgColor: 'bg-brand-primary/10', borderColor: 'border-brand-primary/20' },
  { key: 'preparing', label: 'Preparing', icon: ChefHat, color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/20' },
  { key: 'ready', label: 'Ready', icon: CheckCircle2, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/20' },
  { key: 'picked', label: 'Picked Up', icon: Truck, color: 'text-sky-400', bgColor: 'bg-sky-500/10', borderColor: 'border-sky-500/20' },
];

export const LiveOrdersPage = () => {
  const { restaurant } = useAuth();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  const roomId = restaurant?._id || 'demo';
  const { socket } = useSocket([ROOMS.restaurant(roomId)]);

  const fetchOrders = useCallback(async () => {
    if (!restaurant?._id) return;
    try {
      const res = await api.get<any>(`/orders/restaurant/${restaurant._id}`);
      // The API returns paginated response: { success: true, data: [...] }
      setOrders(res.data || res || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setIsLoading(false);
    }
  }, [restaurant?._id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (newOrder: any) => {
      console.log('🔔 LiveOrdersPage: New order socket event:', newOrder);
      setOrders(prev => {
        if (prev.some(o => o._id === newOrder._id)) return prev;
        return [newOrder, ...prev];
      });
    };

    const handleOrderUpdate = (updatedOrder: any) => {
      console.log('🔔 LiveOrdersPage: Order update socket event:', updatedOrder);
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
      setSelectedOrder(prev => {
        if (prev?._id === updatedOrder._id) {
          // If status changes to delivered or cancelled, remove from modal
          if (updatedOrder.status === 'delivered' || updatedOrder.status === 'cancelled') {
            return null;
          }
          return updatedOrder;
        }
        return prev;
      });
    };

    socket.on(SOCKET_EVENTS.RESTAURANT_NEW_ORDER, handleNewOrder);
    socket.on(SOCKET_EVENTS.RESTAURANT_ORDER_UPDATE, handleOrderUpdate);

    return () => {
      socket.off(SOCKET_EVENTS.RESTAURANT_NEW_ORDER, handleNewOrder);
      socket.off(SOCKET_EVENTS.RESTAURANT_ORDER_UPDATE, handleOrderUpdate);
    };
  }, [socket]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await api.put<any>(`/orders/${orderId}/status`, { status: newStatus });
      const updatedOrder = res.data || res;
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const getColumnOrders = (colKey: string) => {
    if (colKey === 'preparing') {
      return orders.filter(o => o.status === 'accepted' || o.status === 'preparing');
    }
    return orders.filter(o => o.status === colKey);
  };

  return (
    <PageContainer
      title="Live Orders"
      subtitle="Manage incoming orders in real-time"
    >
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-primary border-r-transparent border-b-transparent border-l-brand-primary/20" />
          <span className="text-xs font-bold uppercase tracking-widest text-white/30">Loading orders...</span>
        </div>
      ) : (
        /* Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const Icon = col.icon;
            const columnOrders = getColumnOrders(col.key);

            return (
              <div key={col.key} className="kanban-col p-4">
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${col.bgColor} border ${col.borderColor}`}>
                      <Icon size={16} className={col.color} />
                    </div>
                    <span className="text-sm font-bold text-white">{col.label}</span>
                  </div>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${col.bgColor} text-xs font-bold ${col.color}`}>
                    {columnOrders.length}
                  </span>
                </div>

                {/* Orders */}
                <div className="space-y-3">
                  {columnOrders.length === 0 && (
                    <div className="text-center py-12 text-white/20 text-xs font-medium">
                      No {col.label.toLowerCase()} orders
                    </div>
                  )}
                  {columnOrders.map((order) => (
                    <div key={order._id}>
                      {col.key === 'placed' && (
                        <div className="mb-2">
                          <OrderTimer
                            startTime={order.createdAt}
                            timeoutSeconds={60}
                            label="Accept"
                          />
                        </div>
                      )}
                      <OrderCard
                        order={order}
                        onClick={() => setSelectedOrder(order)}
                        onAccept={order.status === 'placed' ? () => updateOrderStatus(order._id, 'accepted') : undefined}
                        onReject={order.status === 'placed' ? () => updateOrderStatus(order._id, 'cancelled') : undefined}
                        onPrepare={order.status === 'accepted' ? () => updateOrderStatus(order._id, 'preparing') : undefined}
                        onReady={order.status === 'preparing' ? () => updateOrderStatus(order._id, 'ready') : undefined}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order #${selectedOrder?.orderNumber || selectedOrder?._id.slice(-6).toUpperCase()}`}
        size="md"
      >
        {selectedOrder && (
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/40 font-medium uppercase tracking-wider">Status</span>
              {getOrderStatusBadge(selectedOrder.status)}
            </div>

            {/* Customer Info */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-2">
              <div className="flex items-center gap-2">
                <User size={14} className="text-white/40" />
                <span className="text-sm text-white font-medium">
                  {typeof selectedOrder.userId === 'object' && selectedOrder.userId !== null
                    ? (selectedOrder.userId as any).name
                    : 'Customer'}
                </span>
              </div>
              {selectedOrder.deliveryAddress && (
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-white/40 mt-0.5 shrink-0" />
                  <span className="text-xs text-white/60">{selectedOrder.deliveryAddress.address}</span>
                </div>
              )}
            </div>

            {/* Items */}
            <div>
              <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Items</h4>
              <div className="space-y-2">
                {selectedOrder.items.map((item, i) => {
                  const itemName = typeof item.menuItemId === 'object' && item.menuItemId !== null
                    ? (item.menuItemId as any).name
                    : item.name || 'Item';
                  const qty = item.quantity || (item as any).qty || 1;
                  return (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                      <div className="flex items-center gap-2">
                        <Package size={12} className="text-white/30" />
                        <span className="text-sm text-white">{qty}x {itemName}</span>
                      </div>
                      <span className="text-sm font-bold text-white/77">${(item.price * qty).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Special Instructions */}
            {selectedOrder.specialInstructions && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/15">
                <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1">Special Instructions</p>
                <p className="text-sm text-white/80">{selectedOrder.specialInstructions}</p>
              </div>
            )}

            {/* Billing */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex justify-between text-xs text-white/50">
                <span>Subtotal</span>
                <span>${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-white/50">
                <span>Delivery Fee</span>
                <span>${selectedOrder.deliveryFee.toFixed(2)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-xs text-emerald-400">
                  <span>Discount</span>
                  <span>-${selectedOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-white/10">
                <span>Total</span>
                <span>${selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              {selectedOrder.status === 'placed' && (
                <>
                  <button
                    onClick={() => {
                      updateOrderStatus(selectedOrder._id, 'accepted');
                      setSelectedOrder(null);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:brightness-110 text-white font-bold text-sm rounded-xl transition-all active:scale-95"
                  >
                    Accept Order
                  </button>
                  <button
                    onClick={() => {
                      updateOrderStatus(selectedOrder._id, 'cancelled');
                      setSelectedOrder(null);
                    }}
                    className="py-3 px-6 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-bold text-sm rounded-xl border border-rose-500/20 transition-all active:scale-95"
                  >
                    Reject
                  </button>
                </>
              )}
              {selectedOrder.status === 'accepted' && (
                <button
                  onClick={() => {
                    updateOrderStatus(selectedOrder._id, 'preparing');
                    setSelectedOrder(null);
                  }}
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-white font-bold text-sm rounded-xl transition-all active:scale-95"
                >
                  Start Preparing
                </button>
              )}
              {selectedOrder.status === 'preparing' && (
                <button
                  onClick={() => {
                    updateOrderStatus(selectedOrder._id, 'ready');
                    setSelectedOrder(null);
                  }}
                  className="flex-1 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-bold text-sm rounded-xl transition-all active:scale-95"
                >
                  Mark Ready for Pickup
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};
