import React from 'react';
import { useAgentGuard } from '../../context/AgentGuardContext';
import { BarChart3, PieChart, ShieldCheck, ShieldX, Bot } from 'lucide-react';

export const SpendingAnalytics: React.FC = () => {
  const { transactions, agents } = useAgentGuard();

  const approvedTotal = transactions
    .filter((t) => t.status === 'APPROVED')
    .reduce((sum, t) => sum + t.amount, 0);

  const blockedTotal = transactions
    .filter((t) => t.status === 'BLOCKED')
    .reduce((sum, t) => sum + t.amount, 0);

  const reviewTotal = transactions
    .filter((t) => t.status === 'REVIEW')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalAttempted = approvedTotal + blockedTotal + reviewTotal;

  // Agent spend breakdown
  const agentSpendMap = agents.map((agent) => {
    const approvedAmount = transactions
      .filter((t) => (t.agentName.toLowerCase() === agent.name.toLowerCase() || t.agentId === agent.id) && t.status === 'APPROVED')
      .reduce((sum, t) => sum + t.amount, 0);

    const blockedAmount = transactions
      .filter((t) => (t.agentName.toLowerCase() === agent.name.toLowerCase() || t.agentId === agent.id) && t.status === 'BLOCKED')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      name: agent.name,
      approvedAmount,
      blockedAmount,
      dailyBudget: agent.dailyBudget,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Chart 1: Approved vs Blocked Spend Ratio */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-white text-base tracking-tight">Spend Interception Breakdown</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Total Attempted: ₹{totalAttempted.toLocaleString()}
          </span>
        </div>

        {/* Visual Progress Bars */}
        <div className="space-y-4 my-2">
          {/* Approved */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Approved & Settled
              </span>
              <span className="text-white font-mono font-bold">
                ₹{approvedTotal.toLocaleString()}{' '}
                <span className="text-slate-500 font-normal">
                  ({totalAttempted > 0 ? Math.round((approvedTotal / totalAttempted) * 100) : 0}%)
                </span>
              </span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden p-0.5 border border-slate-800">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${totalAttempted > 0 ? (approvedTotal / totalAttempted) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Blocked */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                <ShieldX className="w-3.5 h-3.5" /> Prevented / Overspend Saved
              </span>
              <span className="text-white font-mono font-bold">
                ₹{blockedTotal.toLocaleString()}{' '}
                <span className="text-slate-500 font-normal">
                  ({totalAttempted > 0 ? Math.round((blockedTotal / totalAttempted) * 100) : 0}%)
                </span>
              </span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden p-0.5 border border-slate-800">
              <div
                className="bg-rose-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${totalAttempted > 0 ? (blockedTotal / totalAttempted) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Pending Review */}
          {reviewTotal > 0 && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  Pending Supervisor Review
                </span>
                <span className="text-white font-mono font-bold">
                  ₹{reviewTotal.toLocaleString()}{' '}
                  <span className="text-slate-500 font-normal">
                    ({Math.round((reviewTotal / totalAttempted) * 100)}%)
                  </span>
                </span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(reviewTotal / totalAttempted) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
          <span>AgentGuard Firewall Protection Impact:</span>
          <span className="text-emerald-400 font-bold">₹{blockedTotal.toLocaleString()} Saved</span>
        </div>
      </div>

      {/* Chart 2: Spending by Agent */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-base tracking-tight">Spending by AI Agent</h3>
          </div>
          <span className="text-xs text-slate-400">Approved vs Budget</span>
        </div>

        <div className="space-y-3.5 my-2">
          {agentSpendMap.map((agent) => {
            const pct = Math.min(100, Math.round((agent.approvedAmount / agent.dailyBudget) * 100));
            return (
              <div key={agent.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-slate-400" />
                    {agent.name}
                  </span>
                  <div className="font-mono text-xs">
                    <span className="text-emerald-400 font-bold">₹{agent.approvedAmount.toLocaleString()}</span>
                    <span className="text-slate-500"> / ₹{agent.dailyBudget.toLocaleString()}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800 flex">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
