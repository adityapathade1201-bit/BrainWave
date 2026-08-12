import type { Policy } from '../types';

export let currentPolicy: Policy = {
  maxTransactionAmount: 1000,

  dailyBudget: 5000,

  maxTransactionsPerDay: 20,

  allowedMerchants: [
    'OpenAI API',
    'Google API',
    'AWS',
    'Stripe',
    'GitHub API',
    'Anthropic API',
    'Amazon',
  ],

  riskThreshold: 'MEDIUM',

  reviewThresholdAmount: 750,
};

export function getPolicy(): Policy {
  return currentPolicy;
}

export function updatePolicy(
  newPolicy: Partial<Policy>
): Policy {
  currentPolicy = {
    ...currentPolicy,

    ...newPolicy,

    allowedMerchants:
      newPolicy.allowedMerchants ||
      newPolicy.allowlist ||
      currentPolicy.allowedMerchants,
  };

  return currentPolicy;
}