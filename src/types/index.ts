export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type TransactionStatus = 'APPROVED' | 'BLOCKED' | 'REVIEW';

export interface RuleCheck {
  rule: string;
  passed: boolean;
  message?: string;
}

export interface Agent {
  id: string;
  name: string;
  role?: string;
  status: 'ACTIVE' | 'PAUSED' | 'RESTRICTED';
  dailyBudget: number;
  spentToday: number;
  transactionsToday: number;
  maxTransactionsPerDay?: number;
  riskLevel: RiskLevel;
  createdAt?: string;
}

export interface Policy {
  maxTransactionAmount: number; // e.g. 1000
  dailyBudget: number; // e.g. 5000
  maxTransactionsPerDay: number; // e.g. 20
  allowedMerchants: string[]; // ["OpenAI API", "Google API", "AWS", "Stripe"]
  allowlist?: string[];
  riskThreshold: RiskLevel;
  reviewThresholdAmount?: number;
  blockUnknownMerchants?: boolean;
}

export interface Transaction {
  id: string;
  agentId: string;
  agentName: string;
  merchant: string;
  amount: number;
  currency?: string;
  timestamp: string;
  riskLevel: RiskLevel;
  status: TransactionStatus;
  reason: string;
  checks?: RuleCheck[];
  policyViolations?: string[];
  protocol?: string;
}

export interface SpendingStats {
  totalSpend: number;
  approvedCount: number;
  blockedCount: number;
  reviewCount: number;
  riskAlertsCount: number;
}
