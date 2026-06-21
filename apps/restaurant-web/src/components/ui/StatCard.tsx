import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  color?: 'orange' | 'green' | 'blue' | 'amber' | 'rose';
}

const colorMap = {
  orange: {
    bg: 'bg-brand-primary/15',
    text: 'text-brand-primary',
    border: 'border-brand-primary/20',
    glow: 'shadow-brand-primary/10',
  },
  green: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    glow: 'shadow-emerald-500/10',
  },
  blue: {
    bg: 'bg-sky-500/15',
    text: 'text-sky-400',
    border: 'border-sky-500/20',
    glow: 'shadow-sky-500/10',
  },
  amber: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    glow: 'shadow-amber-500/10',
  },
  rose: {
    bg: 'bg-rose-500/15',
    text: 'text-rose-400',
    border: 'border-rose-500/20',
    glow: 'shadow-rose-500/10',
  },
};

export const StatCard = ({ title, value, icon: Icon, trend, trendLabel, color = 'orange' }: StatCardProps) => {
  const colors = colorMap[color];

  return (
    <div className={`glass-card p-5 flex items-start justify-between group`}>
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-white/40">{title}</p>
        <p className="text-3xl font-extrabold text-white tracking-tight">{value}</p>
        {trend !== undefined && (
          <div className="flex items-center gap-1.5">
            {trend >= 0 ? (
              <TrendingUp size={14} className="text-emerald-400" />
            ) : (
              <TrendingDown size={14} className="text-rose-400" />
            )}
            <span className={`text-xs font-bold ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend >= 0 ? '+' : ''}{trend}%
            </span>
            {trendLabel && (
              <span className="text-[10px] text-white/30 font-medium">{trendLabel}</span>
            )}
          </div>
        )}
      </div>

      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors.bg} border ${colors.border} shadow-lg ${colors.glow} transition-transform group-hover:scale-110`}>
        <Icon size={22} className={colors.text} />
      </div>
    </div>
  );
};
