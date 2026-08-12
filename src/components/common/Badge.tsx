import React from 'react';
import type { TransactionStatus, RiskLevel } from '../../types';
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface StatusBadgeProps {
  status: TransactionStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold gap-1',
    md: 'px-2.5 py-1 text-xs font-bold gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm font-bold gap-2',
  };

  switch (status) {
    case 'APPROVED':
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 ${sizeClasses[size]}`}>
          <CheckCircle2 className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
          APPROVED
        </span>
      );
    case 'BLOCKED':
      return (
        <span className={`inline-flex items-center rounded-full bg-rose-950/80 text-rose-400 border border-rose-500/30 ${sizeClasses[size]}`}>
          <XCircle className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
          BLOCKED
        </span>
      );
    case 'REVIEW':
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-950/80 text-amber-400 border border-amber-500/30 ${sizeClasses[size]}`}>
          <AlertTriangle className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
          REVIEW
        </span>
      );
    default:
      return null;
  }
};

interface RiskBadgeProps {
  level: RiskLevel;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  switch (level) {
    case 'LOW':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded bg-slate-800/80 text-emerald-400 border border-emerald-900/40">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          LOW
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded bg-slate-800/80 text-amber-400 border border-amber-900/40">
          <Shield className="w-3 h-3 text-amber-400" />
          MED
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded bg-slate-800/80 text-rose-400 border border-rose-900/40">
          <ShieldAlert className="w-3 h-3 text-rose-400" />
          HIGH
        </span>
      );
    default:
      return null;
  }
};
