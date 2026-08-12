import type { Policy, Agent, Transaction, TransactionStatus, RiskLevel } from '../types';

const API_BASE_URL = '/api';

export interface BackendCheckResponse {
  transaction: Transaction;
  decision: TransactionStatus;
  riskLevel: RiskLevel;
  reason: string;
  checks?: Array<{ rule: string; passed: boolean; message?: string }>;
}

export async function checkTransactionApi(
  agentName: string,
  merchant: string,
  amount: number,
  agentId?: string
): Promise<BackendCheckResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/transactions/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agentId: agentId || agentName.toLowerCase().replace(/\s+/g, '-'),
        agentName,
        merchant,
        amount,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Policy engine returned error code');
    }

    return await res.json();
  } catch (error) {
    console.error('Policy Engine API connection failure:', error);
    throw new Error('Policy engine unavailable. Transaction was not evaluated.');
  }
}

export async function fetchTransactionsApi(): Promise<Transaction[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/transactions`);
    if (!res.ok) throw new Error('Failed to fetch transactions');
    return await res.json();
  } catch (error) {
    console.warn('Backend server unavailable, falling back to local state:', error);
    throw error;
  }
}

export async function resetTransactionsApi(): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/transactions/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to reset transactions');
    }
    return await res.json();
  } catch (error) {
    console.error('Failed to reset transactions on server:', error);
    throw new Error('Policy engine unavailable. Reset failed.');
  }
}

export async function fetchPoliciesApi(): Promise<Policy> {
  try {
    const res = await fetch(`${API_BASE_URL}/policies`);
    if (!res.ok) throw new Error('Failed to fetch policies');
    return await res.json();
  } catch (error) {
    console.warn('Backend server unavailable for policies:', error);
    throw error;
  }
}

export async function updatePoliciesApi(policy: Partial<Policy>): Promise<Policy> {
  try {
    const res = await fetch(`${API_BASE_URL}/policies`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(policy),
    });
    if (!res.ok) throw new Error('Failed to update policy');
    return await res.json();
  } catch (error) {
    console.error('Failed to update policies on server:', error);
    throw new Error('Policy engine unavailable. Policy changes were not saved to server.');
  }
}

export async function fetchAgentsApi(): Promise<Agent[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/agents`);
    if (!res.ok) throw new Error('Failed to fetch agents');
    return await res.json();
  } catch (error) {
    console.warn('Backend server unavailable for agents:', error);
    throw error;
  }
}
