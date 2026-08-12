import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  icon,
  action,
}) => {
  return (
    <div className={`bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
          <div className="flex items-center gap-2.5">
            {icon && <div className="p-2 rounded-lg bg-slate-800/60 text-slate-300">{icon}</div>}
            <div>
              {title && <h3 className="font-semibold text-slate-100 text-base tracking-tight">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
