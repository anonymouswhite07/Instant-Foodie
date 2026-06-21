import React, { type ComponentType } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ComponentType<{ size: number; className?: string }>;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'primary' | 'success' | 'warning' | 'info';
}

export const StatCard = ({ label, value, icon: Icon, trend, color = 'primary' }: StatCardProps) => {
  const colorMap = {
    primary: 'from-brand-primary/20 to-brand-secondary/5 text-brand-primary border-brand-primary/20',
    success: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 border-emerald-500/20',
    warning: 'from-amber-500/20 to-amber-500/5 text-amber-400 border-amber-500/20',
    info: 'from-sky-500/20 to-sky-500/5 text-sky-400 border-sky-500/20',
  };

  return (
    <div className="glass-card p-6 border border-white/5 relative overflow-hidden flex flex-col justify-between">
      {/* Background glow card */}
      <div className="absolute top-0 right-0 h-24 w-24 bg-brand-primary/5 rounded-full blur-2xl -z-10" />

      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40">{label}</span>
          <p className="text-3xl font-extrabold text-white tracking-tight">{value}</p>
        </div>

        <div className={`h-12 w-12 rounded-xl bg-gradient-to-tr ${colorMap[color]} flex items-center justify-center border shrink-0`}>
          <Icon size={24} />
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-4 text-xs font-semibold">
          {trend.isPositive ? (
            <div className="flex items-center gap-0.5 text-emerald-400">
              <TrendingUp size={14} />
              <span>+{trend.value}%</span>
            </div>
          ) : (
            <div className="flex items-center gap-0.5 text-rose-400">
              <TrendingDown size={14} />
              <span>-{trend.value}%</span>
            </div>
          )}
          <span className="text-white/30">vs last month</span>
        </div>
      )}
    </div>
  );
};
