import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export const LoadingSpinner = ({ size = 'md', fullPage = false }: LoadingSpinnerProps) => {
  const sizeMap = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-16 w-16 border-4',
  };

  const spinner = (
    <div
      className={`animate-spin rounded-full border-t-brand-primary border-r-transparent border-b-transparent border-l-brand-primary/20 ${sizeMap[size]}`}
    />
  );

  if (fullPage) {
    return (
      <div className="min-h-[50vh] w-full flex flex-col items-center justify-center gap-3">
        {spinner}
        <span className="text-sm font-semibold tracking-widest text-white/40 uppercase">Loading Data...</span>
      </div>
    );
  }

  return spinner;
};
