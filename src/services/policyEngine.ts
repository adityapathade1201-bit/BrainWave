import type { Agent, Policy, Transaction, TransactionStatus, RiskLevel } from '../types';

export interface EvaluationResult {
  status: TransactionStatus;
  riskLevel: RiskLevel;
  reason: string;
  violations: string[];
  agentId: string;
}

export type PartialTransactionInput = {
  agentName: string;
  merchant: string;
  amount: number;
  agentId?: string;
};

/**
 * Core Policy Engine
 * Evaluates an autonomous AI-agent payment request BEFORE settlement.
 *
 * Evaluation Order:
 * 1. Check maximum transaction amount.
 * 2. Check whether merchant is in the allowlist.
 * 3. Check daily spending budget.
 * 4. Check transaction frequency.
 * 5. Calculate risk level.
 * 6. Return APPROVED, REVIEW, or BLOCKED with human-readable reason.
 */
export function evaluateTransaction(
  transaction: PartialTransactionInput | Transaction,
  agent?: Agent,
  policy?: Policy,
  history: Transaction[] = []
): EvaluationResult {
  const violations: string[] = [];

  // Default fallback policy if none provided
  const activePolicy: Policy = policy || {
    maxTransactionAmount: 1000,
    dailyBudget: 5000,
    maxTransactionsPerDay: 20,
    allowedMerchants: ['OpenAI API', 'Google API', 'Stripe', 'AWS', 'GitHub API', 'Anthropic API', 'Amazon'],
    riskThreshold: 'MEDIUM',
    reviewThresholdAmount: 750,
  };

  const allowedList = activePolicy.allowedMerchants || activePolicy.allowlist || [];

  // Agent data
  const currentAgent: Agent = agent || {
    id: transaction.agentId || `agent-${Date.now()}`,
    name: transaction.agentName,
    role: 'Autonomous Agent',
    status: 'ACTIVE',
    dailyBudget: activePolicy.dailyBudget / 2,
    spentToday: 0,
    transactionsToday: 0,
    riskLevel: 'LOW',
  };

  const cleanMerchant = transaction.merchant.trim();
  const isMerchantAllowed = allowedList.some(
    (item) => item.toLowerCase() === cleanMerchant.toLowerCase()
  );

  // 1. Check maximum transaction amount
  if (transaction.amount > activePolicy.maxTransactionAmount) {
    violations.push(`Amount ₹${transaction.amount.toLocaleString()} exceeds limit of ₹${activePolicy.maxTransactionAmount.toLocaleString()}`);
    return {
      status: 'BLOCKED',
      riskLevel: 'HIGH',
      reason: `Transaction exceeds the maximum allowed transaction amount of ₹${activePolicy.maxTransactionAmount.toLocaleString()}.`,
      violations,
      agentId: currentAgent.id,
    };
  }

  // 2. Check whether merchant is in the allowlist
  if (!isMerchantAllowed) {
    violations.push(`Merchant "${cleanMerchant}" is not in the authorized merchant allowlist`);
    return {
      status: 'BLOCKED',
      riskLevel: 'HIGH',
      reason: 'Merchant is not in the authorized merchant allowlist.',
      violations,
      agentId: currentAgent.id,
    };
  }

  // 3. Check daily spending budget
  if (currentAgent.dailyBudget && (currentAgent.spentToday + transaction.amount) > currentAgent.dailyBudget) {
    violations.push(`Agent daily budget limit exceeded (Spent ₹${currentAgent.spentToday} + ₹${transaction.amount} > ₹${currentAgent.dailyBudget})`);
    return {
      status: 'BLOCKED',
      riskLevel: 'HIGH',
      reason: `Daily spending budget exceeded.`,
      violations,
      agentId: currentAgent.id,
    };
  }

  const totalSpentToday = history
    .filter((t) => t.status === 'APPROVED')
    .reduce((sum, t) => sum + t.amount, 0);

  if (totalSpentToday + transaction.amount > activePolicy.dailyBudget) {
    violations.push(`Organization daily budget limit exceeded`);
    return {
      status: 'BLOCKED',
      riskLevel: 'HIGH',
      reason: `Daily spending budget exceeded.`,
      violations,
      agentId: currentAgent.id,
    };
  }

  // 4. Check transaction frequency
  if (currentAgent.transactionsToday >= activePolicy.maxTransactionsPerDay) {
    violations.push(`Agent transaction frequency cap reached (${activePolicy.maxTransactionsPerDay} tx/day)`);
    return {
      status: 'BLOCKED',
      riskLevel: 'HIGH',
      reason: 'Maximum transaction frequency limit reached for today.',
      violations,
      agentId: currentAgent.id,
    };
  }

  // 5. Calculate a simple risk level & Review Check
  const reviewThreshold = activePolicy.reviewThresholdAmount || (activePolicy.maxTransactionAmount * 0.75);
  if (transaction.amount >= reviewThreshold || currentAgent.riskLevel === 'HIGH') {
    return {
      status: 'REVIEW',
      riskLevel: 'MEDIUM',
      reason: 'Transaction amount requires supervisor review.',
      violations: [`Amount ₹${transaction.amount.toLocaleString()} reaches review threshold of ₹${reviewThreshold.toLocaleString()}`],
      agentId: currentAgent.id,
    };
  }

  // 6. Return APPROVED with human-readable reason
  return {
    status: 'APPROVED',
    riskLevel: 'LOW',
    reason: 'Transaction is within policy limits and merchant is authorized.',
    violations: [],
    agentId: currentAgent.id,
  };
}

// Compatibility wrapper function
export function evaluatePaymentRequest(
  agentName: string,
  merchant: string,
  amount: number,
  policy: Policy,
  agents: Agent[],
  transactions: Transaction[]
): EvaluationResult {
  const agent = agents.find(
    (a) => a.name.toLowerCase() === agentName.toLowerCase() || a.id === agentName
  );

  return evaluateTransaction(
    { agentName, merchant, amount },
    agent,
    policy,
    transactions
  );
}
