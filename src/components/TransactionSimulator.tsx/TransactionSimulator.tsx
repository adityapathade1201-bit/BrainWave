import React, { useState } from 'react';

import { useAgentGuard } from '../../context/AgentGuardContext';

import type { Transaction } from '../../types';

import {
  StatusBadge,
  RiskBadge,
} from '../common/Badge';

import {
  Play,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Shield,
  Terminal,
  AlertOctagon,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';

export const TransactionSimulator: React.FC =
  () => {
    const {
      agents,
      policy,
      simulateTransaction,
      resetToDefaults,
    } = useAgentGuard();

    const [agentName, setAgentName] =
      useState('ResearchBot');

    const [merchant, setMerchant] =
      useState('OpenAI API');

    const [amount, setAmount] =
      useState<number | ''>(50);

    const [lastResult, setLastResult] =
      useState<Transaction | null>(null);

    const [isEvaluating, setIsEvaluating] =
      useState(false);

    const [isResetting, setIsResetting] =
      useState(false);

    const [evalError, setEvalError] =
      useState<string | null>(null);

    const currentMerchants =
      policy.allowedMerchants ||
      policy.allowlist ||
      [];

    // =====================================================
    // SIMULATE TRANSACTION
    // =====================================================

    const handleSimulate = async (
      e: React.FormEvent
    ) => {
      e.preventDefault();

      if (
        !agentName ||
        !merchant ||
        !amount ||
        Number(amount) <= 0
      ) {
        return;
      }

      setIsEvaluating(true);

      setLastResult(null);

      setEvalError(null);

      try {
        const result =
          await simulateTransaction(
            agentName,
            merchant,
            Number(amount)
          );

        setLastResult(result);
      } catch (err: any) {
        setEvalError(
          err.message ||
            'Policy engine unavailable. Transaction was not evaluated.'
        );
      } finally {
        setIsEvaluating(false);
      }
    };

    // =====================================================
    // PRESET SCENARIOS
    // =====================================================

    const setScenario = (
      scenarioAgent: string,
      scenarioMerchant: string,
      scenarioAmount: number
    ) => {
      setAgentName(scenarioAgent);

      setMerchant(scenarioMerchant);

      setAmount(scenarioAmount);

      setLastResult(null);

      setEvalError(null);
    };

    // =====================================================
    // RESET BACKEND DEMO
    // =====================================================


    return (
      <div className="bg-gradient-to-b from-[#141c2e] to-[#0f1524] border border-cyan-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden">

        {/* TOP ACCENT */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-400 to-blue-500" />

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80">

          <div className="flex items-center gap-2.5">

            <div className="p-2 rounded-lg bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
              <Play className="w-4 h-4 fill-cyan-400" />
            </div>

            <div>

              <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2">

                Autonomous Payment
                Interceptor Simulator

                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                  EXPRESS BACKEND ENGINE
                </span>

              </h3>

              <p className="text-xs text-slate-400">
                Every autonomous payment request is
                intercepted and evaluated before
                settlement.
              </p>

            </div>

          </div>

          {/* PRESETS */}

          <div className="flex items-center gap-1.5 flex-wrap">

            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              Presets:
            </span>

            {/* TEST 1 */}

            <button
              type="button"
              onClick={() =>
                setScenario(
                  'ResearchBot',
                  'OpenAI API',
                  50
                )
              }
              className="px-2 py-1 text-[11px] rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 hover:bg-emerald-900/60 transition cursor-pointer"
            >
              Test 1: Normal Payment ₹50
            </button>

            {/* TEST 2 */}

            <button
              type="button"
              onClick={() =>
                setScenario(
                  'ResearchBot',
                  'UnknownAPI',
                  500
                )
              }
              className="px-2 py-1 text-[11px] rounded bg-rose-950/60 text-rose-300 border border-rose-800/50 hover:bg-rose-900/60 transition cursor-pointer"
            >
              Test 2: Unknown API ₹500
            </button>

            {/* TEST 3 */}

            <button
              type="button"
              onClick={() =>
                setScenario(
                  'ShoppingBot',
                  'Amazon',
                  1500
                )
              }
              className="px-2 py-1 text-[11px] rounded bg-rose-950/60 text-rose-300 border border-rose-800/50 hover:bg-rose-900/60 transition cursor-pointer"
            >
              Test 3: Exceeds Limit ₹1,500
            </button>

            {/* TEST 4 */}

            <button
              type="button"
              onClick={() =>
                setScenario(
                  'ResearchBot',
                  'Google API',
                  900
                )
              }
              className="px-2 py-1 text-[11px] rounded bg-amber-950/60 text-amber-300 border border-amber-800/50 hover:bg-amber-900/60 transition cursor-pointer"
            >
              Test 4: Review ₹900
            </button>

            {/* RESET */}

            <button
              type="button"
              onClick={async () => {
                setIsResetting(true);
                setLastResult(null);
                setEvalError(null);
                try {
                  await resetToDefaults();
                  setAgentName('ResearchBot');
                  setMerchant('OpenAI API');
                  setAmount(50);
                  window.alert('Demo data reset successfully.');
                } catch (error) {
                  console.error('Reset failed:', error);
                  setEvalError(
                    'Could not reset backend demo data. Make sure the Express server is running.'
                  );
                } finally {
                  setIsResetting(false);
                }
              }}
              disabled={isResetting}
              className="px-2 py-1 text-[11px] rounded bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
            >
              <RotateCcw
                className={`w-3 h-3 ${
                  isResetting
                    ? 'animate-spin'
                    : ''
                }`}
              />

              {isResetting
                ? 'Resetting...'
                : 'Reset Demo'}
            </button>

          </div>

        </div>

        {/* ================================================= */}
        {/* FORM */}
        {/* ================================================= */}

        <form
          onSubmit={handleSimulate}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >

          {/* AGENT */}

          <div>

            <label className="block text-xs font-semibold text-slate-300 mb-1">
              AI Agent Name
            </label>

            <div className="relative">

              <input
                type="text"
                list="agent-suggestions"
                value={agentName}
                onChange={(e) =>
                  setAgentName(e.target.value)
                }
                placeholder="e.g. ResearchBot"
                className="w-full px-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                required
              />

              <datalist id="agent-suggestions">

                {agents.map((agent) => (
                  <option
                    key={agent.id}
                    value={agent.name}
                  />
                ))}

              </datalist>

            </div>

          </div>

          {/* MERCHANT */}

          <div>

            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Target Merchant / Endpoint
            </label>

            <div className="relative">

              <input
                type="text"
                list="merchant-suggestions"
                value={merchant}
                onChange={(e) =>
                  setMerchant(e.target.value)
                }
                placeholder="e.g. OpenAI API"
                className="w-full px-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                required
              />

              <datalist id="merchant-suggestions">

                {currentMerchants.map(
                  (merchantName) => (
                    <option
                      key={merchantName}
                      value={merchantName}
                    />
                  )
                )}

                <option value="UnknownAPI" />

                <option value="Unknown Merchant" />

                <option value="Amazon" />

              </datalist>

            </div>

          </div>

          {/* AMOUNT */}

          <div>

            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Amount (INR ₹)
            </label>

            <div className="relative">

              <span className="absolute left-3 top-2.5 text-slate-400 font-semibold text-sm">
                ₹
              </span>

              <input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) =>
                  setAmount(
                    e.target.value === ''
                      ? ''
                      : Number(e.target.value)
                  )
                }
                placeholder="100"
                className="w-full pl-7 pr-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-lg text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                required
              />

            </div>

          </div>

          {/* SUBMIT */}

          <div className="sm:col-span-3 flex justify-end">

            <button
              type="submit"
              disabled={isEvaluating}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 hover:from-emerald-400 hover:via-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 cursor-pointer"
            >

              {isEvaluating ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />

                  <span>
                    EVALUATING ON BACKEND...
                  </span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 stroke-[2.5]" />

                  <span>
                    CHECK PAYMENT
                  </span>

                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}

            </button>

          </div>

        </form>

        {/* ================================================= */}
        {/* ERROR */}
        {/* ================================================= */}

        {evalError && (
          <div className="mt-5 p-4 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 flex items-center gap-3">

            <AlertOctagon className="w-6 h-6 text-rose-400 shrink-0" />

            <div>

              <h4 className="font-bold text-sm text-white">
                INTERCEPTION FAILED
              </h4>

              <p className="text-xs text-rose-300 mt-0.5">
                {evalError}
              </p>

            </div>

          </div>
        )}

        {/* ================================================= */}
        {/* RESULT */}
        {/* ================================================= */}

        {lastResult && !evalError && (
          <div className="mt-5 pt-4 border-t border-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-300">

            <div
              className={`p-4 rounded-xl border ${
                lastResult.status ===
                'APPROVED'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : lastResult.status ===
                    'BLOCKED'
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              }`}
            >

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                {/* RESULT HEADER */}

                <div className="flex items-start sm:items-center gap-3">

                  {lastResult.status ===
                    'APPROVED' && (
                    <div className="p-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  )}

                  {lastResult.status ===
                    'BLOCKED' && (
                    <div className="p-2 rounded-xl bg-rose-500 text-slate-950 font-extrabold shrink-0">
                      <XCircle className="w-6 h-6" />
                    </div>
                  )}

                  {lastResult.status ===
                    'REVIEW' && (
                    <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold shrink-0">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  )}

                  <div>

                    <div className="flex items-center gap-2 flex-wrap">

                      <h4 className="text-base font-extrabold tracking-wide">

                        {lastResult.status ===
                          'APPROVED' &&
                          '✓ PAYMENT APPROVED'}

                        {lastResult.status ===
                          'BLOCKED' &&
                          '✕ PAYMENT BLOCKED'}

                        {lastResult.status ===
                          'REVIEW' &&
                          '⚠ PAYMENT REQUIRES REVIEW'}

                      </h4>

                      <StatusBadge
                        status={
                          lastResult.status
                        }
                        size="sm"
                      />

                      <RiskBadge
                        level={
                          lastResult.riskLevel
                        }
                      />

                    </div>

                    <p className="text-sm font-semibold mt-1 text-white">

                      Reason:{' '}

                      <span className="font-normal opacity-90">
                        {lastResult.reason}
                      </span>

                    </p>

                  </div>

                </div>

                {/* TRANSACTION INFO */}

                <div className="text-right shrink-0">

                  <span className="text-lg font-black mono-font text-white">
                    ₹
                    {lastResult.amount.toLocaleString()}
                  </span>

                  <p className="text-xs text-slate-400 font-mono">
                    {lastResult.agentName}
                    {' → '}
                    {lastResult.merchant}
                  </p>

                </div>

              </div>

              {/* ================================================= */}
              {/* RULE CHECKS */}
              {/* ================================================= */}

              {lastResult.checks &&
                lastResult.checks.length >
                  0 && (
                  <div className="mt-3 pt-3 border-t border-slate-800/60 text-xs">

                    <p className="font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">

                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />

                      Policy Enforcement
                      Rule Checks:

                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 font-mono">

                      {lastResult.checks.map(
                        (check, index) => (
                          <div
                            key={index}
                            className={`p-2 rounded border flex items-center justify-between gap-1 text-[11px] ${
                              check.passed
                                ? 'bg-emerald-950/60 border-emerald-800/40 text-emerald-300'
                                : 'bg-rose-950/60 border-rose-800/40 text-rose-300'
                            }`}
                          >

                            <span>
                              {check.rule}
                            </span>

                            {check.passed ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <X className="w-3.5 h-3.5 text-rose-400" />
                            )}

                          </div>
                        )
                      )}

                    </div>

                  </div>
                )}

            </div>

          </div>
        )}

      </div>
    );
  };