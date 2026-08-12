import React, { useState } from 'react';
import { useAgentGuard } from '../context/AgentGuardContext';
import { RiskBadge } from '../components/common/Badge';
import { Bot, Plus, CheckCircle, PauseCircle } from 'lucide-react';
import type { RiskLevel } from '../types';

export const AgentsPage: React.FC = () => {
  const { agents, addAgent, updateAgentStatus } = useAgentGuard();
  const [showAddModal, setShowAddModal] = useState(false);

  // Add agent state
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [dailyBudget, setDailyBudget] = useState(1000);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('LOW');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAgent({
      name: name.trim(),
      role: role.trim() || 'Autonomous AI Worker',
      status: 'ACTIVE',
      dailyBudget: Number(dailyBudget),
      riskLevel,
    });
    setName('');
    setRole('');
    setDailyBudget(1000);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Bot className="w-6 h-6 text-cyan-400" />
            Managed AI Agent Fleet
          </h2>
          <p className="text-sm text-slate-400">
            Monitor spend profiles, daily transaction counts, and risk levels for autonomous AI agents.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>REGISTER NEW AGENT</span>
        </button>
      </div>

      {/* Agents Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map((agent) => {
          const budgetPct = Math.min(100, Math.round((agent.spentToday / agent.dailyBudget) * 100));

          return (
            <div
              key={agent.id}
              className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover flex flex-col justify-between relative overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 to-emerald-500" />

              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-base tracking-tight">{agent.name}</h3>
                      <p className="text-xs text-slate-400">{agent.role}</p>
                    </div>
                  </div>

                  <RiskBadge level={agent.riskLevel} />
                </div>

                {/* Status indicator */}
                <div className="flex items-center justify-between py-2 border-y border-slate-800/60 my-3 text-xs">
                  <span className="text-slate-400">Agent Status:</span>
                  {agent.status === 'ACTIVE' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                      <PauseCircle className="w-3.5 h-3.5" />
                      Paused
                    </span>
                  )}
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[11px] text-slate-500 uppercase font-semibold">Daily Budget</span>
                    <p className="text-sm font-black mono-font text-white mt-0.5">
                      ₹{agent.dailyBudget.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[11px] text-slate-500 uppercase font-semibold">Tx Today</span>
                    <p className="text-sm font-black mono-font text-cyan-400 mt-0.5">
                      {agent.transactionsToday}
                    </p>
                  </div>
                </div>

                {/* Budget Utilization bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Spent Today:</span>
                    <span className="text-white font-bold">
                      ₹{agent.spentToday.toLocaleString()} ({budgetPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        budgetPct > 80 ? 'bg-rose-500' : budgetPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${budgetPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-3 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-[11px] text-slate-500">x402 Identity Verified</span>
                <button
                  onClick={() =>
                    updateAgentStatus(agent.id, agent.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')
                  }
                  className={`px-3 py-1 text-xs font-semibold rounded-lg border transition ${
                    agent.status === 'ACTIVE'
                      ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                  }`}
                >
                  {agent.status === 'ACTIVE' ? 'Pause Agent' : 'Activate Agent'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Agent Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Bot className="w-5 h-5 text-cyan-400" /> Register AI Agent
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Agent Name</label>
                <input
                  type="text"
                  placeholder="e.g. ProcurementBot"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role / Function</label>
                <input
                  type="text"
                  placeholder="e.g. Automated SaaS Billing Manager"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Budget Limit (₹)</label>
                <input
                  type="number"
                  min="100"
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Risk Level</label>
                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold"
                >
                  Create Agent Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
