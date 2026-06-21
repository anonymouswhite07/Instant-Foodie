import React from 'react';

interface BadgeProps {
  variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary';
  children: React.ReactNode;
  pulse?: boolean;
}

const variantClasses: Record<BadgeProps['variant'], string> = {
  success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  error: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
  info: 'bg-sky-500/15 text-sky-400 border-sky-500/20',
  neutral: 'bg-white/10 text-white/60 border-white/10',
  primary: 'bg-brand-primary/15 text-brand-primary border-brand-primary/25',
};

export const Badge = ({ variant, children, pulse }: BadgeProps) => {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider border ${variantClasses[variant]}`}>
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            variant === 'success' ? 'bg-emerald-400' : 
            variant === 'warning' ? 'bg-amber-400' : 
            variant === 'error' ? 'bg-rose-400' :
            variant === 'primary' ? 'bg-brand-primary' : 'bg-white/50'
          }`} />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
            variant === 'success' ? 'bg-emerald-500' : 
            variant === 'warning' ? 'bg-amber-500' : 
            variant === 'error' ? 'bg-rose-500' :
            variant === 'primary' ? 'bg-brand-primary' : 'bg-white/50'
          }`} />
        </span>
      )}
      {children}
    </span>
  );
};

// Convenience helper for order statuses
export const getOrderStatusBadge = (status: string) => {
  const map: Record<string, { variant: BadgeProps['variant']; label: string; pulse: boolean }> = {
    placed: { variant: 'primary', label: 'New', pulse: true },
    accepted: { variant: 'info', label: 'Accepted', pulse: false },
    preparing: { variant: 'warning', label: 'Preparing', pulse: true },
    ready: { variant: 'success', label: 'Ready', pulse: true },
    picked: { variant: 'info', label: 'Picked Up', pulse: false },
    delivered: { variant: 'success', label: 'Delivered', pulse: false },
    cancelled: { variant: 'error', label: 'Cancelled', pulse: false },
  };

  const config = map[status] || { variant: 'neutral' as const, label: status, pulse: false };
  return <Badge variant={config.variant} pulse={config.pulse}>{config.label}</Badge>;
};
