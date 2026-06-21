import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { Bell, Radio, Shield, Menu, X } from 'lucide-react';

interface HeaderProps {
  socketConnected: boolean;
  onMenuToggle?: () => void;
}

export const Header = ({ socketConnected, onMenuToggle }: HeaderProps) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Array<{ id: number; message: string; time: string }>>([
    { id: 1, message: 'New restaurant registration request: "La Pizzeria"', time: '5m ago' },
    { id: 2, message: 'Rider John Doe submitted documents for approval', time: '1h ago' },
    { id: 3, message: 'Payout withdrawal request approved', time: '3h ago' },
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="glass h-20 border-b border-white/5 px-6 md:px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuToggle}
          className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white"
        >
          <Menu size={20} />
        </button>
        
        <div>
          <h1 className="text-lg font-bold text-white leading-tight">
            Welcome back, {user?.name || 'Admin'}
          </h1>
          <p className="text-xs text-white/50 hidden sm:block">
            Monitor and manage your food delivery platform in real-time.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Real-time Socket Connection Status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                socketConnected ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            ></span>
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                socketConnected ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            ></span>
          </span>
          <span className="text-white/60 font-medium">
            {socketConnected ? 'Live Connection' : 'Offline'}
          </span>
        </div>

        {/* Notifications dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Bell size={18} />
            {notifications.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-primary text-[10px] font-bold text-white border-2 border-brand-dark glow-orange">
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass rounded-2xl border border-white/10 p-4 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                <span className="font-bold text-sm text-white">Platform Activity</span>
                <button
                  onClick={() => setNotifications([])}
                  className="text-[10px] text-brand-primary hover:text-brand-secondary font-bold uppercase tracking-wider"
                >
                  Clear All
                </button>
              </div>

              {notifications.length === 0 ? (
                <div className="py-6 text-center text-white/40 text-xs">
                  No new notifications.
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer text-left border border-white/5"
                    >
                      <p className="text-xs text-white/80 leading-relaxed font-medium">
                        {item.message}
                      </p>
                      <span className="text-[9px] text-white/40 mt-1 block font-semibold">
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-right Profile Avatar */}
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white font-extrabold shadow-md shadow-brand-primary/10 border border-brand-primary/20 shrink-0 select-none">
          {user?.avatar ? (
            <img src={user.avatar} alt="admin profile" className="h-full w-full rounded-xl object-cover" />
          ) : (
            <Shield size={18} />
          )}
        </div>
      </div>
    </header>
  );
};
