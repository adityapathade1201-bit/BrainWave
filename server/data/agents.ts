import type { Agent } from '../types';

export let agents: Agent[] = [
  {
    id: 'research-bot',
    name: 'ResearchBot',
    role: 'Autonomous Web & Literature Research Agent',
    status: 'ACTIVE',
    dailyBudget: 1000,
    spentToday: 0,
    transactionsToday: 0,
    maxTransactionsPerDay: 10,
    riskLevel: 'LOW',
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    id: 'data-bot',
    name: 'DataBot',
    role: 'ETL & Cloud API Ingestion Pipeline',
    status: 'ACTIVE',
    dailyBudget: 2000,
    spentToday: 0,
    transactionsToday: 0,
    maxTransactionsPerDay: 20,
    riskLevel: 'MEDIUM',
    createdAt: '2026-02-01T08:00:00Z',
  },
  {
    id: 'shopping-bot',
    name: 'ShoppingBot',
    role: 'Autonomous Procurement & API Provisioner',
    status: 'ACTIVE',
    dailyBudget: 3000,
    spentToday: 0,
    transactionsToday: 0,
    maxTransactionsPerDay: 15,
    riskLevel: 'HIGH',
    createdAt: '2026-02-10T08:00:00Z',
  },
  {
    id: 'devops-bot',
    name: 'DevOpsAgent',
    role: 'Cloud Infrastructure Autoscaler',
    status: 'ACTIVE',
    dailyBudget: 5000,
    spentToday: 0,
    transactionsToday: 0,
    maxTransactionsPerDay: 25,
    riskLevel: 'LOW',
    createdAt: '2026-03-01T08:00:00Z',
  },
];

export function getAgents(): Agent[] {
  return agents;
}

export function findAgentByIdOrName(
  query?: string
): Agent | undefined {
  if (!query) return undefined;

  const q = query.toLowerCase().trim();

  return agents.find(
    (a) =>
      a.id.toLowerCase() === q ||
      a.name.toLowerCase() === q
  );
}

export function updateAgentStats(
  agentId: string,
  amount: number,
  isApproved: boolean
) {
  agents = agents.map((agent) => {
    if (agent.id !== agentId) {
      return agent;
    }

    return {
      ...agent,

      // Every transaction attempt counts toward
      // the transaction-frequency protection.
      transactionsToday: agent.transactionsToday + 1,

      // Only approved transactions increase spending.
      spentToday: isApproved
        ? agent.spentToday + amount
        : agent.spentToday,
    };
  });
}

/**
 * Reset all runtime/demo statistics.
 *
 * This does NOT delete the agents.
 * It only resets today's spending and transaction counters.
 */
export function resetAgentsData() {
  agents = agents.map((agent) => ({
    ...agent,
    spentToday: 0,
    transactionsToday: 0,
  }));
}