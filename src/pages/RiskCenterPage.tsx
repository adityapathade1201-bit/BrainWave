import React from 'react';
import { useAgentGuard } from '../context/AgentGuardContext';
import { StatusBadge, RiskBadge } from '../components/common/Badge';
import { Activity, ShieldAlert, AlertOctagon, PieChart, ShieldX } from 'lucide-react';

export const RiskCenterPage: React.FC = () => {
  const { transactions, agents } = useAgentGuard();

  const highRiskTx = transactions.filter((t) => t.riskLevel === 'HIGH' || t.status === 'BLOCKED');
  const totalTx = transactions.length;
  const highRiskCount = highRiskTx.length;
  const riskPercentage = totalTx > 0 ? Math.round((highRiskCount / totalTx) * 100) : 0;

  // Block reasons tally
  const reasonMap: Record<string, number> = {};
  transactions
    .filter((t) => t.status === 'BLOCKED')
    .forEach((t) => {
      const reasonKey = t.reason.includes('allowlist')
        ? 'Unallowed Merchant Endpoint'
        : t.reason.includes('limit')
        ? 'Exceeded Single Tx Limit'
        : t.reason.includes('budget')
        ? 'Daily Budget Cap Breach'
        : 'Frequency Anomaly';
      reasonMap[reasonKey] = (reasonMap[reasonKey] || 0) + 1;
    });

  const totalBlocked = transactions.filter((t) => t.status === 'BLOCKED').length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-rose-400" />
            Threat & Risk Analytics Center
          </h2>
          <p className="text-sm text-slate-400">
            Real-time vulnerability telemetry, anomaly flags, and policy block metrics for AI agent payment requests.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-400 text-xs font-bold self-start sm:self-auto">
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span>Risk Shield: MAX PROTECTION</span>
        </div>
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Risk Score */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Risk Score</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-amber-400 mono-font">
              {riskPercentage > 40 ? 'HIGH' : riskPercentage > 15 ? 'MED' : 'LOW'}
            </span>
            <span className="text-xs font-mono text-slate-400">{riskPercentage}% Flagged</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                riskPercentage > 40 ? 'bg-rose-500' : riskPercentage > 15 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(10, riskPercentage)}%` }}
            />
          </div>
        </div>

        {/* High Risk Interceptions */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Blocked Threats</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-rose-400 mono-font">{totalBlocked}</span>
            <span className="text-xs font-semibold text-rose-400 px-2 py-0.5 rounded bg-rose-950 border border-rose-900">
              100% Intercepted
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Prevented unauthorized settlement</p>
        </div>

        {/* Flagged Agents */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">High Risk Agents</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-white mono-font">
              {agents.filter((a) => a.riskLevel === 'HIGH').length}
            </span>
            <span className="text-xs font-mono text-slate-400">of {agents.length} active agents</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Monitored for elevated activity</p>
        </div>

        {/* Policy Violations Total */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-4 shadow-lg glass-panel-hover">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Policy Violations</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-cyan-400 mono-font">
              {transactions.reduce((sum, t) => sum + (t.policyViolations?.length || (t.status === 'BLOCKED' ? 1 : 0)), 0)}
            </span>
            <span className="text-xs font-semibold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-900">
              Log Recorded
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Pre-settlement rule triggers</p>
        </div>
      </div>

      {/* Middle Grid: Block Reasons & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block Reasons Breakdown */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800/60">
            <ShieldX className="w-4 h-4 text-rose-400" />
            <h3 className="font-bold text-white text-base">Top Interception & Block Reasons</h3>
          </div>

          <div className="space-y-4 my-2">
            {Object.keys(reasonMap).length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No blocked transactions recorded yet.</p>
            ) : (
              Object.entries(reasonMap).map(([reason, count]) => {
                const pct = totalBlocked > 0 ? Math.round((count / totalBlocked) * 100) : 0;
                return (
                  <div key={reason} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-semibold">{reason}</span>
                      <span className="text-rose-400 font-mono font-bold">
                        {count} incidents ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Risk Distribution Visuals */}
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800/60">
            <PieChart className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-base">Risk Distribution</h3>
          </div>

          <div className="grid grid-cols-3 gap-3 my-4">
            <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-900/40 text-center">
              <span className="text-xs font-semibold text-emerald-400 uppercase">Low Risk</span>
              <p className="text-2xl font-black text-white mt-1 font-mono">
                {transactions.filter((t) => t.riskLevel === 'LOW').length}
              </p>
              <span className="text-[11px] text-slate-500">Normal operations</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-900/40 text-center">
              <span className="text-xs font-semibold text-amber-400 uppercase">Med Risk</span>
              <p className="text-2xl font-black text-white mt-1 font-mono">
                {transactions.filter((t) => t.riskLevel === 'MEDIUM').length}
              </p>
              <span className="text-[11px] text-slate-500">Requires review</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-900/40 text-center">
              <span className="text-xs font-semibold text-rose-400 uppercase">High Risk</span>
              <p className="text-2xl font-black text-white mt-1 font-mono">
                {transactions.filter((t) => t.riskLevel === 'HIGH').length}
              </p>
              <span className="text-[11px] text-slate-500">Auto blocked</span>
            </div>
          </div>
        </div>
      </div>

      {/* High Risk Transactions List */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800/60">
          <AlertOctagon className="w-4 h-4 text-rose-400" />
          <h3 className="font-bold text-white text-base">High-Risk & Blocked Incident Log</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-3 px-2">ID</th>
                <th className="pb-3 px-2">Agent</th>
                <th className="pb-3 px-2">Merchant</th>
                <th className="pb-3 px-2">Amount</th>
                <th className="pb-3 px-2">Risk</th>
                <th className="pb-3 px-2">Status</th>
                <th className="pb-3 px-2">Violation & Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {highRiskTx.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500 text-xs">
                    No high-risk transactions recorded.
                  </td>
                </tr>
              ) : (
                highRiskTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3 px-2 font-mono text-xs text-slate-400">{tx.id}</td>
                    <td className="py-3 px-2 font-semibold text-white">{tx.agentName}</td>
                    <td className="py-3 px-2 text-slate-300">{tx.merchant}</td>
                    <td className="py-3 px-2 font-black mono-font text-white">₹{tx.amount.toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <RiskBadge level={tx.riskLevel} />
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={tx.status} size="sm" />
                    </td>
                    <td className="py-3 px-2 text-xs text-rose-300">{tx.reason}</td>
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
