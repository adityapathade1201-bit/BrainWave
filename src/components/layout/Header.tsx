import React from 'react';
import { Shield, RefreshCw, Zap, Lock, Server } from 'lucide-react';
import { useAgentGuard } from '../../context/AgentGuardContext';

interface HeaderProps {
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({ activeTab }) => {
  const { resetToDefaults, backendOnline } = useAgentGuard();

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Policy Enforcement Dashboard';
      case 'transactions':
        return 'Autonomous Payment Audit Trail';
      case 'policies':
        return 'Spend & Risk Firewall Policies';
      case 'agents':
        return 'Managed AI Agent Fleet';
      case 'risk':
        return 'Threat & Risk Analytics Center';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="border-b border-slate-800/80 bg-[#0d121f]/90 backdrop-blur-md sticky top-0 z-40 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand & Tagline */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 via-cyan-500/20 to-blue-600/20 border border-emerald-500/40 shadow-lg shadow-emerald-950/40">
          <Shield className="w-5 h-5 text-emerald-400" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5">
              AgentGuard
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                FIREWALL MVP
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            "Let AI spend. Never let AI overspend."
          </p>
        </div>
      </div>

      {/* Center title context */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-medium text-slate-300">
        <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        <span>Pre-Settlement Policy Engine: <span className="text-emerald-400 font-bold">ACTIVE</span></span>
        <span className="text-slate-600">|</span>
        <span className="text-slate-400">{getPageTitle(activeTab)}</span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <Server className={`w-3 h-3 ${backendOnline ? 'text-emerald-400' : 'text-rose-400'}`} />
          <span className="text-slate-300 font-mono text-[11px]">
            Express API: <span className={backendOnline ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>{backendOnline ? 'CONNECTED (3001)' : 'OFFLINE'}</span>
          </span>
        </div>
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
          <Lock className="w-3 h-3 text-emerald-400" />
          <span>x402 Policy Interceptor: SIMULATION</span>
        </div>
        <button
          onClick={resetToDefaults}
          title="Reset demo data to default state"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">Reset Demo</span>
        </button>
      </div>
    </header>
  );
};
