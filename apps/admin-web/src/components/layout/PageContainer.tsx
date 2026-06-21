import React, { type ReactNode } from 'react';

interface PageContainerProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

export const PageContainer = ({ title, subtitle, action, children }: PageContainerProps) => {
  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto">
      {/* Title + Action bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight text-glow">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-white/50 mt-1">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0 flex items-center">{action}</div>}
      </div>

      {/* Main Content Area */}
      <div className="animate-fade-in">
        {children}
      </div>
    </div>
  );
};
