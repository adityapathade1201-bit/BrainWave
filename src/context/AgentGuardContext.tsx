import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Agent, Policy, Transaction, SpendingStats } from '../types';
import { INITIAL_AGENTS, INITIAL_POLICY, INITIAL_TRANSACTIONS } from '../data/mockData';
import {
  checkTransactionApi,
  fetchPoliciesApi,
  fetchAgentsApi,
  fetchTransactionsApi,
  resetTransactionsApi,
  updatePoliciesApi,
} from '../services/api';

interface AgentGuardContextType {
  policy: Policy;
  updatePolicy: (updated: Partial<Policy>) => Promise<void>;
  addMerchantToAllowlist: (merchant: string) => Promise<void>;
  removeMerchantFromAllowlist: (merchant: string) => Promise<void>;
  agents: Agent[];
  addAgent: (agentData: Omit<Agent, 'id' | 'createdAt' | 'spentToday' | 'transactionsToday'>) => void;
  updateAgentStatus: (agentId: string, status: Agent['status']) => void;
  transactions: Transaction[];
  simulateTransaction: (agentName: string, merchant: string, amount: number) => Promise<Transaction>;
  resetToDefaults: () => void;
  stats: SpendingStats;
  backendOnline: boolean;
  serverError: string | null;
}

const AgentGuardContext = createContext<AgentGuardContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_POLICY = 'agentguard_policy';
const LOCAL_STORAGE_KEY_AGENTS = 'agentguard_agents';
const LOCAL_STORAGE_KEY_TRANSACTIONS = 'agentguard_transactions';

export const AgentGuardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [policy, setPolicy] = useState<Policy>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_POLICY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merchants = parsed.allowedMerchants || parsed.allowlist || INITIAL_POLICY.allowedMerchants;
      return { ...parsed, allowedMerchants: merchants, allowlist: merchants };
    }
    return INITIAL_POLICY;
  });

  const [agents, setAgents] = useState<Agent[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_AGENTS);
    return saved ? JSON.parse(saved) : INITIAL_AGENTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_TRANSACTIONS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [backendOnline, setBackendOnline] = useState<boolean>(true);
  const [serverError, setServerError] = useState<string | null>(null);

  // Sync initial backend data on startup if backend is running
  useEffect(() => {
    async function loadBackendData() {
      try {
        const [backendPolicies, backendAgents, backendTxs] = await Promise.all([
          fetchPoliciesApi(),
          fetchAgentsApi(),
          fetchTransactionsApi(),
        ]);
        if (backendPolicies) {
          const merchants = backendPolicies.allowedMerchants || backendPolicies.allowlist || [];
          setPolicy({ ...backendPolicies, allowedMerchants: merchants, allowlist: merchants });
        }
        if (backendAgents) setAgents(backendAgents);
        if (backendTxs) setTransactions(backendTxs);
        setBackendOnline(true);
        setServerError(null);
      } catch (err) {
        console.warn('Backend server not connected on startup, using cached local data:', err);
        setBackendOnline(false);
      }
    }
    loadBackendData();
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_POLICY, JSON.stringify(policy));
  }, [policy]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_AGENTS, JSON.stringify(agents));
  }, [agents]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  const updatePolicy = async (updated: Partial<Policy>) => {
    const merchants = updated.allowedMerchants || updated.allowlist || policy.allowedMerchants || policy.allowlist || [];
    const newPolicyObj = { ...policy, ...updated, allowedMerchants: merchants, allowlist: merchants };
    setPolicy(newPolicyObj);

    try {
      await updatePoliciesApi(newPolicyObj);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  const addMerchantToAllowlist = async (merchant: string) => {
    const trimmed = merchant.trim();
    if (!trimmed) return;
    const currentList = policy.allowedMerchants || policy.allowlist || [];
    if (currentList.some((m) => m.toLowerCase() === trimmed.toLowerCase())) return;

    const updatedList = [...currentList, trimmed];
    const newPolicyObj = { ...policy, allowedMerchants: updatedList, allowlist: updatedList };
    setPolicy(newPolicyObj);

    try {
      await updatePoliciesApi(newPolicyObj);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  const removeMerchantFromAllowlist = async (merchant: string) => {
    const currentList = policy.allowedMerchants || policy.allowlist || [];
    const updatedList = currentList.filter((m) => m.toLowerCase() !== merchant.toLowerCase());
    const newPolicyObj = { ...policy, allowedMerchants: updatedList, allowlist: updatedList };
    setPolicy(newPolicyObj);

    try {
      await updatePoliciesApi(newPolicyObj);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  const addAgent = (agentData: Omit<Agent, 'id' | 'createdAt' | 'spentToday' | 'transactionsToday'>) => {
    const newAgent: Agent = {
      ...agentData,
      id: `agent-${Date.now()}`,
      spentToday: 0,
      transactionsToday: 0,
      createdAt: new Date().toISOString(),
    };
    setAgents((prev) => [...prev, newAgent]);
  };

  const updateAgentStatus = (agentId: string, status: Agent['status']) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === agentId ? { ...a, status } : a))
    );
  };

  const simulateTransaction = async (agentName: string, merchant: string, amount: number): Promise<Transaction> => {
    try {
      const matchedAgent = agents.find(
        (a) => a.name.toLowerCase() === agentName.toLowerCase() || a.id === agentName
      );

      // POST /api/transactions/check
      const response = await checkTransactionApi(
        agentName,
        merchant,
        amount,
        matchedAgent?.id
      );

      const newTx = response.transaction;

      // Add to transaction history
      setTransactions((prev) => [newTx, ...prev]);

      // Refresh agent state from backend after the transaction to keep backend authoritative
      try {
        const refreshedAgents = await fetchAgentsApi();
        setAgents(refreshedAgents);
      } catch (agentFetchError) {
        // If backend cannot be refreshed, keep the local agent state from the transaction result.
        setAgents((prev) =>
          prev.map((a) => {
            if (a.name.toLowerCase() === agentName.toLowerCase() || a.id === newTx.agentId) {
              return {
                ...a,
                transactionsToday: a.transactionsToday + 1,
                spentToday: newTx.status === 'APPROVED' ? a.spentToday + newTx.amount : a.spentToday,
                riskLevel: newTx.riskLevel === 'HIGH' ? 'HIGH' : a.riskLevel,
              };
            }
            return a;
          })
        );
      }

      setBackendOnline(true);
      setServerError(null);
      return newTx;
    } catch (err: any) {
      setBackendOnline(false);
      setServerError(err.message || 'Policy engine unavailable. Transaction was not evaluated.');
      throw err;
    }
  };

  const resetToDefaults = async () => {
    try {
      await resetTransactionsApi();
      const [backendAgents, backendPolicies, backendTxs] = await Promise.all([
        fetchAgentsApi(),
        fetchPoliciesApi(),
        fetchTransactionsApi(),
      ]);
      setAgents(backendAgents);
      const merchants = backendPolicies.allowedMerchants || backendPolicies.allowlist || [];
      setPolicy({ ...backendPolicies, allowedMerchants: merchants, allowlist: merchants });
      setTransactions(backendTxs);
      setBackendOnline(true);
      setServerError(null);
    } catch (err: any) {
      console.warn('Reset failed or backend unavailable:', err);
      setBackendOnline(false);
      setServerError(err.message || 'Failed to reset backend demo data.');
      setPolicy(INITIAL_POLICY);
      setAgents(INITIAL_AGENTS);
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_POLICY);
      localStorage.removeItem(LOCAL_STORAGE_KEY_AGENTS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_TRANSACTIONS);
    }
  };

  // Stats calculation
  const approvedCount = transactions.filter((t) => t.status === 'APPROVED').length;
  const blockedCount = transactions.filter((t) => t.status === 'BLOCKED').length;
  const reviewCount = transactions.filter((t) => t.status === 'REVIEW').length;
  const totalSpend = transactions
    .filter((t) => t.status === 'APPROVED')
    .reduce((sum, t) => sum + t.amount, 0);
  const riskAlertsCount = transactions.filter((t) => t.riskLevel === 'HIGH' || t.status === 'BLOCKED').length;

  const stats: SpendingStats = {
    totalSpend,
    approvedCount,
    blockedCount,
    reviewCount,
    riskAlertsCount,
  };

  return (
    <AgentGuardContext.Provider
      value={{
        policy,
        updatePolicy,
        addMerchantToAllowlist,
        removeMerchantFromAllowlist,
        agents,
        addAgent,
        updateAgentStatus,
        transactions,
        simulateTransaction,
        resetToDefaults,
        stats,
        backendOnline,
        serverError,
      }}
    >
      {children}
    </AgentGuardContext.Provider>
  );
};

export const useAgentGuard = () => {
  const context = useContext(AgentGuardContext);
  if (!context) {
    throw new Error('useAgentGuard must be used within an AgentGuardProvider');
  }
  return context;
};
