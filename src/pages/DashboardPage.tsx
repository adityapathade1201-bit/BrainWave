import React from 'react';
import { StatCards } from '../components/dashboard/StatCards';
import { TransactionSimulator } from '../components/dashboard/TransactionSimulator';
import { LiveTransactionMonitor } from '../components/dashboard/LiveTransactionMonitor';
import { SpendingAnalytics } from '../components/dashboard/SpendingAnalytics';

interface DashboardPageProps {
  onNavigateToTransactions: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigateToTransactions }) => {
  return (
    <div className="space-y-6">
      {/* 4 Overview Stat Cards */}
      <StatCards />

      {/* Prominent Transaction Simulator */}
      <TransactionSimulator />

      {/* Spending Analytics Section */}
      <SpendingAnalytics />

      {/* Live Intercepted Transactions Monitor */}
      <LiveTransactionMonitor onNavigateToTransactions={onNavigateToTransactions} />
    </div>
  );
};
