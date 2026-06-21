import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { StatCard } from '../components/ui/StatCard.js';
import { DollarSign, TrendingUp, ShoppingBag, Users, Clock } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// Demo data
const REVENUE_MONTHLY = [
  { month: 'Jan', revenue: 8500, orders: 210 },
  { month: 'Feb', revenue: 9200, orders: 230 },
  { month: 'Mar', revenue: 10500, orders: 260 },
  { month: 'Apr', revenue: 9800, orders: 245 },
  { month: 'May', revenue: 11800, orders: 295 },
  { month: 'Jun', revenue: 13500, orders: 338 },
];

const PEAK_HOURS = [
  { hour: '10am', orders: 5 },
  { hour: '11am', orders: 12 },
  { hour: '12pm', orders: 28 },
  { hour: '1pm', orders: 35 },
  { hour: '2pm', orders: 22 },
  { hour: '3pm', orders: 8 },
  { hour: '4pm', orders: 6 },
  { hour: '5pm', orders: 10 },
  { hour: '6pm', orders: 18 },
  { hour: '7pm', orders: 32 },
  { hour: '8pm', orders: 42 },
  { hour: '9pm', orders: 38 },
  { hour: '10pm', orders: 20 },
  { hour: '11pm', orders: 8 },
];

const ORDER_SOURCE = [
  { name: 'App Orders', value: 65, color: '#ff5a36' },
  { name: 'Repeat Customers', value: 25, color: '#ff8e26' },
  { name: 'New Customers', value: 10, color: '#10b981' },
];

const CATEGORY_REVENUE = [
  { name: 'Main Course', revenue: 4800 },
  { name: 'Starters', revenue: 2200 },
  { name: 'Breads', revenue: 850 },
  { name: 'Rice', revenue: 1500 },
  { name: 'Beverages', revenue: 620 },
  { name: 'Desserts', revenue: 580 },
];

const TIME_RANGES = ['Today', 'This Week', 'This Month', '3 Months', '6 Months'];

export const AnalyticsPage = () => {
  const [selectedRange, setSelectedRange] = useState('This Month');

  return (
    <PageContainer
      title="Analytics"
      subtitle="Track your restaurant's performance and trends"
      action={
        <div className="flex rounded-xl overflow-hidden border border-white/10">
          {TIME_RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={`px-3 py-2 text-xs font-bold transition-colors ${
                selectedRange === range
                  ? 'bg-brand-primary text-white'
                  : 'bg-white/5 text-white/40 hover:text-white/70'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      }
    >
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value="$13,500" icon={DollarSign} trend={14} trendLabel="vs last month" color="green" />
        <StatCard title="Total Orders" value="338" icon={ShoppingBag} trend={17} trendLabel="vs last month" color="orange" />
        <StatCard title="Avg Order Value" value="$39.90" icon={TrendingUp} trend={3} trendLabel="vs last month" color="blue" />
        <StatCard title="Unique Customers" value="198" icon={Users} trend={22} trendLabel="vs last month" color="amber" />
      </div>

      {/* Revenue Trend + Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-1">Revenue Trend</h3>
          <p className="text-xs text-white/40 mb-4">Monthly revenue and order volume</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_MONTHLY} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff5a36" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff5a36" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(18,18,20,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `$${value.toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : 'Orders'
                  ]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ff5a36" strokeWidth={2.5} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Source Pie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-1">Customer Segments</h3>
          <p className="text-xs text-white/40 mb-4">Order distribution by type</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ORDER_SOURCE}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {ORDER_SOURCE.map((entry, index) => (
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
                  formatter={(value: number) => [`${value}%`, 'Share']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {ORDER_SOURCE.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-white/60">{item.name}</span>
                </div>
                <span className="text-xs font-bold text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Peak Hours + Category Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peak Hours */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-1">Peak Hours</h3>
          <p className="text-xs text-white/40 mb-4">Orders by hour of day</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PEAK_HOURS} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(18,18,20,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [value, 'Orders']}
                />
                <Bar dataKey="orders" fill="#ff5a36" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Revenue */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-1">Revenue by Category</h3>
          <p className="text-xs text-white/40 mb-4">Which categories earn the most</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_REVENUE} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} width={80} />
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
                <Bar dataKey="revenue" fill="#ff8e26" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
