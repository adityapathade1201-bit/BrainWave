import React, { useState } from 'react';
import { useAgentGuard } from '../context/AgentGuardContext';
import { StatusBadge, RiskBadge } from '../components/common/Badge';
import { ArrowRightLeft, Search, Filter, Download, Bot, Store } from 'lucide-react';

export const TransactionsPage: React.FC = () => {
  const { transactions } = useAgentGuard();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredTransactions = transactions.filter((tx) => {
    const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter;
    const matchesSearch =
      tx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } catch {
      return isoString;
    }
  };

  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Agent', 'Merchant', 'Amount (INR)', 'Currency', 'Risk Level', 'Status', 'Reason', 'Timestamp'];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.agentName,
      tx.merchant,
      tx.amount,
      tx.currency,
      tx.riskLevel,
      tx.status,
      `"${tx.reason.replace(/"/g, '""')}"`,
      tx.timestamp,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agentguard_transactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <ArrowRightLeft className="w-6 h-6 text-cyan-400" />
            Autonomous Payment Audit Trail
          </h2>
          <p className="text-sm text-slate-400">
            Immutable log of all AI agent payment interception decisions, risk evaluations, and policy reasons.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center gap-2 transition self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-cyan-400" />
          <span>EXPORT AUDIT LOG (CSV)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter by ID, Agent, Merchant, Reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          {['ALL', 'APPROVED', 'BLOCKED', 'REVIEW'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                statusFilter === st
                  ? st === 'APPROVED'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                    : st === 'BLOCKED'
                    ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                    : st === 'REVIEW'
                    ? 'bg-amber-950 text-amber-400 border border-amber-500/40'
                    : 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-3 px-3">Transaction ID</th>
                <th className="pb-3 px-3">Agent</th>
                <th className="pb-3 px-3">Merchant</th>
                <th className="pb-3 px-3">Amount</th>
                <th className="pb-3 px-3">Risk Level</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3">Policy Enforcement Reason</th>
                <th className="pb-3 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 text-sm">
                    No transactions matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/60 transition group">
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-400 font-semibold">
                      {tx.id}
                      <span className="block text-[10px] text-slate-600 font-mono">{tx.protocol || 'x402'}</span>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-slate-800 text-cyan-400">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                        <span>{tx.agentName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-slate-500" />
                        <span>{tx.merchant}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-black mono-font text-white text-base">
                      ₹{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3">
                      <RiskBadge level={tx.riskLevel} />
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={tx.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-300 max-w-sm">
                      <p className="font-medium text-slate-200">{tx.reason}</p>
                      {tx.policyViolations && tx.policyViolations.length > 0 && (
                        <div className="mt-1 text-[11px] text-rose-400 font-mono">
                          {tx.policyViolations.join(' • ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-400 font-mono whitespace-nowrap">
                      {formatDate(tx.timestamp)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
