import React, { useState, useEffect } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { StatCard } from '../components/ui/StatCard.js';
import { OrderCard, type OrderData } from '../components/orders/OrderCard.js';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';
import {
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Clock,
  Star,
  Power,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Demo data for sandbox mode
const DEMO_REVENUE_DATA = [
  { name: 'Mon', revenue: 3200 },
  { name: 'Tue', revenue: 4100 },
  { name: 'Wed', revenue: 3800 },
  { name: 'Thu', revenue: 5200 },
  { name: 'Fri', revenue: 6100 },
  { name: 'Sat', revenue: 7400 },
  { name: 'Sun', revenue: 5800 },
];

const DEMO_STATUS_DATA = [
  { name: 'Preparing', value: 4, color: '#f59e0b' },
  { name: 'Ready', value: 2, color: '#10b981' },
  { name: 'Picked Up', value: 3, color: '#3b82f6' },
  { name: 'Delivered', value: 18, color: '#6366f1' },
];

const DEMO_RECENT_ORDERS: OrderData[] = [
  {
    _id: 'ord001',
    orderNumber: '1042',
    userId: { name: 'Rahul Sharma', phone: '+91 98765 43210' },
    items: [
      { name: 'Butter Chicken', quantity: 2, price: 350 },
      { name: 'Garlic Naan', quantity: 4, price: 60 },
      { name: 'Raita', quantity: 1, price: 50 },
    ],
    status: 'placed',
    subtotal: 990,
    deliveryFee: 40,
    discount: 0,
    total: 1030,
    specialInstructions: 'Extra spicy please!',
    createdAt: new Date(Date.now() - 180000).toISOString(),
  },
  {
    _id: 'ord002',
    orderNumber: '1041',
    userId: { name: 'Priya Patel', phone: '+91 87654 32100' },
    items: [
      { name: 'Paneer Tikka', quantity: 1, price: 280 },
      { name: 'Dal Makhani', quantity: 1, price: 220 },
    ],
    status: 'preparing',
    subtotal: 500,
    deliveryFee: 40,
    discount: 50,
    total: 490,
    createdAt: new Date(Date.now() - 600000).toISOString(),
  },
  {
    _id: 'ord003',
    orderNumber: '1040',
    userId: { name: 'Amit Kumar', phone: '+91 76543 21000' },
    items: [
      { name: 'Chicken Biryani', quantity: 1, price: 320 },
    ],
    status: 'ready',
    subtotal: 320,
    deliveryFee: 40,
    discount: 0,
    total: 360,
    createdAt: new Date(Date.now() - 900000).toISOString(),
  },
];

const DEMO_POPULAR_ITEMS = [
  { name: 'Butter Chicken', orders: 42, revenue: 14700 },
  { name: 'Chicken Biryani', orders: 38, revenue: 12160 },
  { name: 'Paneer Tikka', orders: 31, revenue: 8680 },
  { name: 'Garlic Naan', orders: 28, revenue: 1680 },
  { name: 'Dal Makhani', orders: 24, revenue: 5280 },
];

export const DashboardPage = () => {
  const { restaurant, updateRestaurant } = useAuth();
  const [isOpen, setIsOpen] = useState(restaurant?.isOpen ?? true);
  const [stats, setStats] = useState({
    todayOrders: 27,
    todayRevenue: 35600,
    pendingOrders: 4,
    avgPrepTime: 22,
    rating: 4.6,
  });
  const [recentOrders, setRecentOrders] = useState<OrderData[]>(DEMO_RECENT_ORDERS);
  const [loading, setLoading] = useState(false);

  const toggleOpen = async () => {
    const newState = !isOpen;
    setIsOpen(newState);
    updateRestaurant({ isOpen: newState });

    try {
      if (restaurant?._id) {
        await api.put(`/restaurants/${restaurant._id}`, { isOpen: newState });
      }
    } catch (err) {
      console.error('Failed to toggle open state:', err);
      setIsOpen(!newState);
      updateRestaurant({ isOpen: !newState });
    }
  };

  return (
    <PageContainer
      title="Dashboard"
      subtitle="Today's performance at a glance"
      action={
        <button
          onClick={toggleOpen}
          className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-bold text-sm transition-all duration-300 border ${
            isOpen
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/25 glow-green'
              : 'bg-rose-500/15 text-rose-400 border-rose-500/25 hover:bg-rose-500/25'
          }`}
        >
          <Power size={18} />
          <span>{isOpen ? 'Accepting Orders' : 'Currently Closed'}</span>
          <div className={`w-10 h-5 rounded-full toggle-track relative ${isOpen ? 'bg-emerald-500' : 'bg-rose-500/50'}`}>
            <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-white toggle-thumb shadow-md ${isOpen ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
        </button>
      }
    >
      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Today's Orders"
          value={stats.todayOrders}
          icon={ShoppingBag}
          trend={12}
          trendLabel="vs yesterday"
          color="orange"
        />
        <StatCard
          title="Revenue"
          value={`$${stats.todayRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend={8}
          trendLabel="vs yesterday"
          color="green"
        />
        <StatCard
          title="Pending"
          value={stats.pendingOrders}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Avg Prep"
          value={`${stats.avgPrepTime}m`}
          icon={TrendingUp}
          trend={-5}
          trendLabel="faster"
          color="blue"
        />
        <StatCard
          title="Rating"
          value={stats.rating}
          icon={Star}
          color="amber"
        />
      </div>

      {/* Charts + Recent Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-4">Weekly Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_REVENUE_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff5a36" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff5a36" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(18,18,20,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#ff5a36"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Pie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-4">Order Status</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DEMO_STATUS_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {DEMO_STATUS_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(18,18,20,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {DEMO_STATUS_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-white/60">{item.name}</span>
                </div>
                <span className="text-xs font-bold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Popular Items Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Recent Orders</h3>
            <span className="text-xs text-brand-primary font-bold cursor-pointer hover:text-brand-secondary transition-colors">
              View All →
            </span>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                compact
                onAccept={order.status === 'placed' ? () => {
                  setRecentOrders(prev =>
                    prev.map(o => o._id === order._id ? { ...o, status: 'preparing' } : o)
                  );
                } : undefined}
                onReady={order.status === 'preparing' ? () => {
                  setRecentOrders(prev =>
                    prev.map(o => o._id === order._id ? { ...o, status: 'ready' } : o)
                  );
                } : undefined}
              />
            ))}
          </div>
        </div>

        {/* Popular Items */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-4">Top Selling Items</h3>
          <div className="space-y-3">
            {DEMO_POPULAR_ITEMS.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/8 transition-colors">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg font-extrabold text-xs shrink-0 ${
                  i === 0 ? 'bg-amber-500/20 text-amber-400' :
                  i === 1 ? 'bg-slate-400/20 text-slate-300' :
                  i === 2 ? 'bg-orange-700/20 text-orange-500' :
                  'bg-white/5 text-white/40'
                }`}>
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                  <p className="text-[10px] text-white/40">{item.orders} orders</p>
                </div>
                <p className="text-sm font-bold text-brand-primary shrink-0">${item.revenue.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
