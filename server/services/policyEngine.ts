import type {
  Agent,
  Policy,
  Transaction,
  RuleCheck,
  EvaluationResponse,
  RiskLevel,
  TransactionStatus,
} from '../types';

export function evaluateTransaction(
  request: {
    agentId?: string;
    agentName?: string;
    merchant: string;
    amount: number;
  },
  agent?: Agent,
  policy?: Policy,
  _history: Transaction[] = []
): EvaluationResponse {
  const activePolicy: Policy = policy || {
    maxTransactionAmount: 1000,
    dailyBudget: 5000,
    maxTransactionsPerDay: 20,
    allowedMerchants: [
      'OpenAI API',
      'Google API',
      'AWS',
      'Stripe',
    ],
    riskThreshold: 'MEDIUM',
    reviewThresholdAmount: 750,
  };

  const activeAgent: Agent = agent || {
    id: request.agentId || 'custom-bot',
    name:
      request.agentName ||
      request.agentId ||
      'CustomBot',
    role: 'Autonomous Agent',
    status: 'ACTIVE',
    dailyBudget: activePolicy.dailyBudget,
    spentToday: 0,
    transactionsToday: 0,
    maxTransactionsPerDay:
      activePolicy.maxTransactionsPerDay,
    riskLevel: 'LOW',
  };

  const cleanMerchant = request.merchant.trim();

  const checks: RuleCheck[] = [];

  let primaryReason: string | null = null;

  let decision: TransactionStatus = 'APPROVED';

  // =========================================================
  // RULE 1 — MAXIMUM TRANSACTION AMOUNT
  // =========================================================

  const maxTxPassed =
    request.amount <=
    activePolicy.maxTransactionAmount;

  checks.push({
    rule: 'Maximum Transaction',
    passed: maxTxPassed,
    message: maxTxPassed
      ? `Amount ₹${request.amount.toLocaleString()} is within maximum allowed transaction amount ₹${activePolicy.maxTransactionAmount.toLocaleString()}`
      : `Amount ₹${request.amount.toLocaleString()} exceeds the maximum allowed transaction amount of ₹${activePolicy.maxTransactionAmount.toLocaleString()}`,
  });

  if (!maxTxPassed && !primaryReason) {
    primaryReason =
      'Transaction exceeds the maximum allowed transaction amount.';

    decision = 'BLOCKED';
  }

  // =========================================================
  // RULE 2 — MERCHANT ALLOWLIST
  // =========================================================

  const allowedMerchants =
    activePolicy.allowedMerchants ||
    activePolicy.allowlist ||
    [];

  const merchantPassed = allowedMerchants.some(
    (merchant: string) =>
      merchant.toLowerCase() ===
      cleanMerchant.toLowerCase()
  );

  checks.push({
    rule: 'Merchant Allowlist',
    passed: merchantPassed,
    message: merchantPassed
      ? `Merchant "${cleanMerchant}" is authorized in allowlist`
      : `Merchant "${cleanMerchant}" is not in the authorized merchant allowlist`,
  });

  if (!merchantPassed && !primaryReason) {
    primaryReason =
      'Merchant is not in the authorized merchant allowlist.';

    decision = 'BLOCKED';
  }

  // =========================================================
  // RULE 3 — DAILY BUDGET
  // =========================================================

  const currentApprovedSpend =
    activeAgent.spentToday || 0;

  const budgetPassed =
    currentApprovedSpend + request.amount <=
    activeAgent.dailyBudget;

  checks.push({
    rule: 'Daily Budget',
    passed: budgetPassed,
    message: budgetPassed
      ? `Spend ₹${(
          currentApprovedSpend + request.amount
        ).toLocaleString()} is within daily budget ₹${activeAgent.dailyBudget.toLocaleString()}`
      : `Spend ₹${(
          currentApprovedSpend + request.amount
        ).toLocaleString()} exceeds daily spending budget ₹${activeAgent.dailyBudget.toLocaleString()}`,
  });

  if (!budgetPassed && !primaryReason) {
    primaryReason =
      "Transaction would exceed the agent's daily spending budget.";

    decision = 'BLOCKED';
  }

  // =========================================================
  // RULE 4 — TRANSACTION FREQUENCY
  // =========================================================

  const frequencyLimit =
    activeAgent.maxTransactionsPerDay ||
    activePolicy.maxTransactionsPerDay;

  const frequencyPassed =
    activeAgent.transactionsToday <
    frequencyLimit;

  checks.push({
    rule: 'Frequency',
    passed: frequencyPassed,
    message: frequencyPassed
      ? `Transactions today (${activeAgent.transactionsToday}) within daily cap of ${frequencyLimit}`
      : `Transactions today (${activeAgent.transactionsToday}) reached maximum frequency limit of ${frequencyLimit}`,
  });

  if (!frequencyPassed && !primaryReason) {
    primaryReason =
      'Agent has exceeded the permitted transaction frequency.';

    decision = 'BLOCKED';
  }

  // =========================================================
  // RULE 5 — RISK CALCULATION
  // =========================================================

  const failedCount = checks.filter(
    (check) => !check.passed
  ).length;

  let computedRiskLevel: RiskLevel = 'LOW';

  if (
    !merchantPassed ||
    request.amount >
      activePolicy.maxTransactionAmount ||
    failedCount >= 1
  ) {
    computedRiskLevel = 'HIGH';
  } else if (
    request.amount >=
      (activePolicy.reviewThresholdAmount || 750) ||
    activeAgent.transactionsToday >=
      frequencyLimit - 2 ||
    activeAgent.riskLevel === 'MEDIUM'
  ) {
    computedRiskLevel = 'MEDIUM';
  }

  // =========================================================
  // REVIEW DECISION
  // =========================================================

  const reviewThreshold =
    activePolicy.reviewThresholdAmount || 750;

  if (
    decision !== 'BLOCKED' &&
    (
      computedRiskLevel === 'MEDIUM' ||
      request.amount >= reviewThreshold
    )
  ) {
    decision = 'REVIEW';

    if (!primaryReason) {
      primaryReason =
        'Transaction amount requires supervisor review.';
    }
  }

  // =========================================================
  // APPROVED
  // =========================================================

  if (
    decision === 'APPROVED' &&
    !primaryReason
  ) {
    primaryReason =
      'Transaction is within budget and merchant is authorized.';
  }

  // =========================================================
  // CREATE TRANSACTION RECORD
  // =========================================================

  const newTransaction: Transaction = {
    id: `tx-${Math.floor(
      1000 + Math.random() * 9000
    )}`,

    agentId: activeAgent.id,

    agentName: activeAgent.name,

    merchant: cleanMerchant,

    amount: request.amount,

    currency: 'INR',

    timestamp: new Date().toISOString(),

    riskLevel: computedRiskLevel,

    status: decision,

    reason:
      primaryReason ||
      'Evaluated by Policy Engine',

    checks,

    protocol: 'x402',
  };

  return {
    transaction: newTransaction,

    decision,

    riskLevel: computedRiskLevel,

    reason:
      primaryReason ||
      'Evaluated by Policy Engine',

    checks,
  };
}