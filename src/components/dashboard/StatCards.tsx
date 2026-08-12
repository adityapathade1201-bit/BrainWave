import React from 'react';
import { useAgentGuard } from '../../context/AgentGuardContext';
import { IndianRupee, CheckCircle2, ShieldX, ShieldAlert, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCards: React.FC = () => {
  const { stats } = useAgentGuard();

  const totalTxCount = stats.approvedCount + stats.blockedCount + stats.reviewCount;
  const approvalRate = totalTxCount > 0 ? Math.round((stats.approvedCount / totalTxCount) * 100) : 0;
  const blockRate = totalTxCount > 0 ? Math.round((stats.blockedCount / totalTxCount) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Card 1: Total Spend */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Approved Spend</span>
          <div className="p-2 rounded-lg bg-cyan-950/60 text-cyan-400 border border-cyan-500/20">
            <IndianRupee className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-2xl font-black text-white mono-font">
            ₹{stats.totalSpend.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" />
            +12.4%
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">Across all active agent spending</p>
      </div>

      {/* Card 2: Approved Transactions */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Approved Requests</span>
          <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-2xl font-black text-emerald-400 mono-font">
            {stats.approvedCount}
          </span>
          <span className="text-xs font-semibold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/20">
            {approvalRate}% approved
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">Met all spending & allowlist rules</p>
      </div>

      {/* Card 3: Blocked Transactions */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Blocked Payments</span>
          <div className="p-2 rounded-lg bg-rose-950/60 text-rose-400 border border-rose-500/20">
            <ShieldX className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-2xl font-black text-rose-400 mono-font">
            {stats.blockedCount}
          </span>
          <span className="text-xs font-semibold text-rose-400 px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/20">
            {blockRate}% blocked
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">Intercepted before settlement</p>
      </div>

      {/* Card 4: Risk Alerts */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Risk Alerts / Review</span>
          <div className="p-2 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-500/20">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-2xl font-black text-amber-400 mono-font">
            {stats.riskAlertsCount}
          </span>
          <span className="text-xs font-medium text-amber-400 flex items-center gap-0.5">
            <ArrowDownRight className="w-3 h-3" />
            {stats.reviewCount} pending review
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">High risk & policy flags</p>
      </div>
    </div>
  );
};
