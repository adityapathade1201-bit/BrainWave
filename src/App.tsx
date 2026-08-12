import { useState } from 'react';
import { AgentGuardProvider } from './context/AgentGuardContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { AgentsPage } from './pages/AgentsPage';
import { RiskCenterPage } from './pages/RiskCenterPage';

export function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Header */}
      <Header activeTab={activeTab} />

      {/* Main Container with Sidebar + Page View */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Page Content View Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage onNavigateToTransactions={() => setActiveTab('transactions')} />
          )}
          {activeTab === 'transactions' && <TransactionsPage />}
          {activeTab === 'policies' && <PoliciesPage />}
          {activeTab === 'agents' && <AgentsPage />}
          {activeTab === 'risk' && <RiskCenterPage />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AgentGuardProvider>
      <AppContent />
    </AgentGuardProvider>
  );
}
