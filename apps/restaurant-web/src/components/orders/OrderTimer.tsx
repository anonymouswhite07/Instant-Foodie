import React, { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';

interface OrderTimerProps {
  startTime: string;
  timeoutSeconds?: number;
  onTimeout?: () => void;
  label?: string;
}

export const OrderTimer = ({ startTime, timeoutSeconds = 60, onTimeout, label }: OrderTimerProps) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const endTime = new Date(startTime).getTime() + timeoutSeconds * 1000;

    const update = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.ceil((endTime - now) / 1000));
      setRemaining(diff);

      if (diff <= 0 && onTimeout) {
        onTimeout();
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime, timeoutSeconds, onTimeout]);

  const percentage = (remaining / timeoutSeconds) * 100;
  const isUrgent = remaining <= 15;
  const isCritical = remaining <= 5;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
      isCritical
        ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
        : isUrgent
          ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
          : 'bg-white/5 border-white/10 text-white/60'
    }`}>
      <Timer size={12} className={isCritical ? 'animate-pulse' : ''} />
      <span>{label || 'Expires'}: {formatTime(remaining)}</span>

      {/* Mini progress bar */}
      <div className="w-12 h-1 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isCritical ? 'bg-rose-500' : isUrgent ? 'bg-amber-500' : 'bg-brand-primary'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
