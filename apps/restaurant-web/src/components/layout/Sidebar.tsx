import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import {
  LayoutDashboard,
  ShoppingBag,
  BookOpen,
  BarChart3,
  Star,
  Store,
  DollarSign,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar = ({ collapsed, setCollapsed }: SidebarProps) => {
  const { restaurant, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Live Orders', path: '/orders', icon: ShoppingBag },
    { name: 'Menu', path: '/menu', icon: BookOpen },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Reviews', path: '/reviews', icon: Star },
    { name: 'Profile', path: '/profile', icon: Store },
    { name: 'Payouts', path: '/payouts', icon: DollarSign },
  ];

  return (
    <aside
      className={`glass h-screen fixed left-0 top-0 z-20 flex flex-col justify-between border-r border-white/5 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div>
        {/* Brand header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary glow-orange">
              <UtensilsCrossed size={20} className="text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-wide text-white leading-none text-glow">Instant Foodie</span>
                <span className="text-xs text-white/40 mt-1 uppercase tracking-widest font-semibold">Restaurant</span>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-brand-primary/20 hover:border-brand-primary/40 transition-colors"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 px-3 py-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={20}
                      className={`transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-white' : 'text-white/60 group-hover:text-brand-primary'
                      }`}
                    />
                    {!collapsed && <span className="text-sm tracking-wide">{item.name}</span>}
                    
                    {collapsed && (
                      <div className="absolute left-24 scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-150 origin-left pointer-events-none z-50 rounded-lg bg-brand-dark border border-white/10 px-3 py-1.5 text-xs text-white shadow-xl">
                        {item.name}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Restaurant profile & logout */}
      <div className="p-4 border-t border-white/5">
        {!collapsed && restaurant && (
          <div className="flex items-center gap-3 p-2 mb-3 rounded-xl bg-white/5 border border-white/5">
            <div className="h-9 w-9 rounded-full bg-brand-primary/25 border border-brand-primary/30 flex items-center justify-center text-brand-primary font-bold text-sm shrink-0 overflow-hidden">
              {restaurant.logo ? (
                <img src={restaurant.logo} alt={restaurant.name} className="h-full w-full rounded-full object-cover" />
              ) : (
                restaurant.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-none mb-1">{restaurant.name}</p>
              <div className="flex items-center gap-1 text-[10px] text-white/50 font-medium">
                <span className={`h-1.5 w-1.5 rounded-full ${restaurant.isOpen ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <span>{restaurant.isOpen ? 'Accepting Orders' : 'Closed'}</span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className={`flex w-full items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 group relative ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut size={20} className="transition-transform group-hover:translate-x-1" />
          {!collapsed && <span>Sign Out</span>}
          {collapsed && (
            <div className="absolute left-24 scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-150 origin-left pointer-events-none z-50 rounded-lg bg-brand-dark border border-white/10 px-3 py-1.5 text-xs text-red-300 shadow-xl">
              Sign Out
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
