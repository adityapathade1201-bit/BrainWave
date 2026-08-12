import React, { useState } from 'react';
import { useAgentGuard } from '../../context/AgentGuardContext';
import { StatusBadge, RiskBadge } from '../common/Badge';
import { Activity, Search, Clock, Bot, Store, ChevronRight } from 'lucide-react';

export const LiveTransactionMonitor: React.FC<{ onNavigateToTransactions?: () => void }> = ({
  onNavigateToTransactions,
}) => {
  const { transactions } = useAgentGuard();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredTransactions = transactions.filter((tx) => {
    const matchesStatus = filterStatus === 'ALL' || tx.status === filterStatus;
    const matchesSearch =
      tx.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-500/20">
            <Activity className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2">
              Live Intercepted Transactions
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
            </h3>
            <p className="text-xs text-slate-400">Real-time autonomous agent payment request feed</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search agent / merchant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-slate-700 w-44"
            />
          </div>

          <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
            {['ALL', 'APPROVED', 'BLOCKED', 'REVIEW'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                  filterStatus === st
                    ? 'bg-slate-800 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions list */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="pb-3 px-2">Agent</th>
              <th className="pb-3 px-2">Merchant</th>
              <th className="pb-3 px-2">Amount</th>
              <th className="pb-3 px-2">Timestamp</th>
              <th className="pb-3 px-2">Risk</th>
              <th className="pb-3 px-2">Status</th>
              <th className="pb-3 px-2">Enforcement Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                  No matching transactions found.
                </td>
              </tr>
            ) : (
              filteredTransactions.slice(0, 7).map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-900/50 transition">
                  <td className="py-3 px-2 font-medium text-white">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded bg-slate-800 text-cyan-400">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <span>{tx.agentName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-slate-500" />
                      <span>{tx.merchant}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 font-black mono-font text-white">
                    ₹{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{formatTime(tx.timestamp)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <RiskBadge level={tx.riskLevel} />
                  </td>
                  <td className="py-3 px-2">
                    <StatusBadge status={tx.status} size="sm" />
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-400 max-w-xs truncate">
                    {tx.reason}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onNavigateToTransactions && (
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex justify-end">
          <button
            onClick={onNavigateToTransactions}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
          >
            <span>View Full Audit Trail</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
