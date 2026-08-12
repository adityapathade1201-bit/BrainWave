import React, { useState } from 'react';
import { useAgentGuard } from '../context/AgentGuardContext';
import { ShieldCheck, Plus, Trash2, Save, Sliders, CheckCircle2, AlertCircle } from 'lucide-react';
import type { RiskLevel } from '../types';

export const PoliciesPage: React.FC = () => {
  const { policy, updatePolicy, addMerchantToAllowlist, removeMerchantFromAllowlist } = useAgentGuard();

  const [maxTx, setMaxTx] = useState(policy.maxTransactionAmount);
  const [dailyBudget, setDailyBudget] = useState(policy.dailyBudget);
  const [maxTxPerDay, setMaxTxPerDay] = useState(policy.maxTransactionsPerDay);
  const [reviewThreshold, setReviewThreshold] = useState(policy.reviewThresholdAmount || 750);
  const [riskThreshold, setRiskThreshold] = useState<RiskLevel>(policy.riskThreshold || 'MEDIUM');
  const [newMerchant, setNewMerchant] = useState('');
  const [saveNotification, setSaveNotification] = useState(false);

  const currentMerchants = policy.allowedMerchants || policy.allowlist || [];

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicy({
      maxTransactionAmount: Number(maxTx),
      dailyBudget: Number(dailyBudget),
      maxTransactionsPerDay: Number(maxTxPerDay),
      reviewThresholdAmount: Number(reviewThreshold),
      riskThreshold: riskThreshold,
    });
    setSaveNotification(true);
    setTimeout(() => setSaveNotification(false), 3000);
  };

  const handleAddMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchant.trim()) return;
    addMerchantToAllowlist(newMerchant.trim());
    setNewMerchant('');
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            Configurable Spend & Risk Firewall Policies
          </h2>
          <p className="text-sm text-slate-400">
            Define organization rules enforced against every incoming AI agent payment request prior to settlement.
          </p>
        </div>

        {saveNotification && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Policies Updated & Enforced Live!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column (Cards 1, 2, 3, 5) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSavePolicy} className="space-y-6">
            {/* Card 1: Max Transaction Amount */}
            <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800/60">
                <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-500/20">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">1. Maximum Single Transaction Amount</h3>
                  <p className="text-xs text-slate-400">Any single request exceeding this value will be automatically BLOCKED.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Max Transaction Limit (INR ₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      min="1"
                      value={maxTx}
                      onChange={(e) => setMaxTx(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Supervisor Review Threshold (INR ₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      min="1"
                      value={reviewThreshold}
                      onChange={(e) => setReviewThreshold(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Transactions between review threshold and max limit flag for REVIEW.</p>
                </div>
              </div>
            </div>

            {/* Card 2 & 3: Daily Spending Budget & Transaction Frequency */}
            <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800/60">
                <div className="p-2 rounded-lg bg-cyan-950/60 text-cyan-400 border border-cyan-500/20">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">2 & 3. Daily Budget & Velocity Limits</h3>
                  <p className="text-xs text-slate-400">Control organizational daily spending cap & high-frequency agent loops.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Daily Spending Budget (INR ₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      min="1"
                      value={dailyBudget}
                      onChange={(e) => setDailyBudget(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Example: ₹5,000 / day across org</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Maximum Transactions Per Day
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxTxPerDay}
                    onChange={(e) => setMaxTxPerDay(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                    required
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Prevents infinite loop payment drained attacks</p>
                </div>
              </div>
            </div>

            {/* Card 5: Risk Threshold Policy */}
            <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800/60">
                <div className="p-2 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-500/20">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">5. Global Risk Sensitivity Threshold</h3>
                  <p className="text-xs text-slate-400">Strictness of anomaly detection & automated intervention.</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(['LOW', 'MEDIUM', 'HIGH'] as RiskLevel[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setRiskThreshold(level)}
                    className={`py-3 px-3 rounded-xl border text-center font-bold text-xs transition ${
                      riskThreshold === level
                        ? level === 'LOW'
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-500'
                          : level === 'MEDIUM'
                          ? 'bg-amber-950 text-amber-400 border-amber-500'
                          : 'bg-rose-950 text-rose-400 border-rose-500'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {level} RISK SENSITIVITY
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-950/50 flex items-center gap-2 transition"
              >
                <Save className="w-4 h-4" />
                <span>SAVE & APPLY POLICIES</span>
              </button>
            </div>
          </form>
        </div>

        {/* Column 2: Merchant Allowlist (Card 4) */}
        <div className="space-y-6">
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 shadow-xl glass-panel-hover h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
                <div>
                  <h3 className="font-bold text-white text-base">4. Merchant Allowlist</h3>
                  <p className="text-xs text-slate-400">Only authorized endpoints are approved.</p>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
                  {currentMerchants.length} Allowed
                </span>
              </div>

              {/* Add Merchant Input */}
              <form onSubmit={handleAddMerchant} className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="e.g. OpenAI API, Stripe..."
                  value={newMerchant}
                  onChange={(e) => setNewMerchant(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 transition shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </form>

              {/* List of Allowed Merchants */}
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {currentMerchants.map((m) => (
                  <div
                    key={m}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <span className="text-xs font-semibold text-slate-200">{m}</span>
                    <button
                      onClick={() => removeMerchantFromAllowlist(m)}
                      title="Remove merchant from allowlist"
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800/80 text-[11px] text-slate-500">
              <p className="font-semibold text-slate-400">Unapproved Merchants Behavior:</p>
              <p className="text-rose-400 mt-0.5">Strictly BLOCKED with High Risk classification.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
