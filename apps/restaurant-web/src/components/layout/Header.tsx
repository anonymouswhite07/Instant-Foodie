import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { Bell, Menu, Store, Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  socketConnected: boolean;
  onMenuToggle?: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Header = ({ socketConnected, onMenuToggle, soundEnabled, onToggleSound }: HeaderProps) => {
  const { restaurant } = useAuth();
  const [notifications, setNotifications] = useState<Array<{ id: number; message: string; time: string }>>([
    { id: 1, message: 'New order #1042 received — 3 items, $4.50', time: '2m ago' },
    { id: 2, message: 'Customer rated your Butter Chicken ★★★★★', time: '15m ago' },
    { id: 3, message: 'Payout of $125.00 processed to your account', time: '2h ago' },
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
            {restaurant?.name || 'Restaurant Dashboard'}
          </h1>
          <p className="text-xs text-white/50 hidden sm:block">
            Manage your orders, menu, and earnings in real-time.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Sound toggle */}
        <button
          onClick={onToggleSound}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
            soundEnabled
              ? 'bg-brand-primary/15 border-brand-primary/30 text-brand-primary'
              : 'bg-white/5 border-white/10 text-white/40 hover:text-white/70'
          }`}
          title={soundEnabled ? 'Sound alerts on' : 'Sound alerts off'}
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        {/* Real-time Connection Status */}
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
          <span className="text-white/60 font-medium hidden sm:inline">
            {socketConnected ? 'Live' : 'Offline'}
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
                <span className="font-bold text-sm text-white">Order Alerts</span>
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

        {/* Restaurant logo avatar */}
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white font-extrabold shadow-md shadow-brand-primary/10 border border-brand-primary/20 shrink-0 select-none overflow-hidden">
          {restaurant?.logo ? (
            <img src={restaurant.logo} alt="restaurant" className="h-full w-full rounded-xl object-cover" />
          ) : (
            <Store size={18} />
          )}
        </div>
      </div>
    </header>
  );
};
