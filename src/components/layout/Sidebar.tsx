import React from 'react';
import { LayoutDashboard, ArrowRightLeft, ShieldCheck, Bot, Activity } from 'lucide-react';
import { useAgentGuard } from '../../context/AgentGuardContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { stats } = useAgentGuard();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      icon: ArrowRightLeft,
      badge: stats.approvedCount + stats.blockedCount + stats.reviewCount,
    },
    {
      id: 'policies',
      label: 'Policies',
      icon: ShieldCheck,
      badge: null,
    },
    {
      id: 'agents',
      label: 'AI Agents',
      icon: Bot,
      badge: null,
    },
    {
      id: 'risk',
      label: 'Risk Center',
      icon: Activity,
      badge: stats.riskAlertsCount > 0 ? stats.riskAlertsCount : null,
      badgeColor: 'bg-rose-950 text-rose-400 border-rose-800',
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#0d121f] border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        {/* Navigation list */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Policy Management
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-950/80 to-slate-900 text-emerald-400 border border-emerald-500/30 shadow-md shadow-emerald-950/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold border ${
                        item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick status summary widget */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Interception Mode</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              Pre-Commit
            </span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Active Agents:</span>
              <span className="text-white font-semibold">4</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Firewall Engine:</span>
              <span className="text-cyan-400 font-semibold">v1.2 (Active)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer system details */}
      <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">AgentGuard Enforcement Layer</p>
        <p>Targeting x402 AI Agent Protocol</p>
      </div>
    </aside>
  );
};
