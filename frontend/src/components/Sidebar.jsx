import React from 'react';
import { 
  BarChart2, ShieldAlert, Hourglass, Shield, 
  UserCheck, ShieldAlert as AlertIcon, ToggleLeft, ToggleRight 
} from 'lucide-react';

export default function Sidebar({ currentView, onViewChange, role, onRoleChange }) {
  const menuItems = [
    { id: 'overview', label: 'Analytics Overview', icon: BarChart2 },
    { id: 'telemetry', label: 'Telemetry Stream', icon: ShieldAlert },
    { id: 'tarpit', label: 'Active Tarpits', icon: Hourglass },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col h-full border-r border-slate-800 flex-shrink-0">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl text-white shadow-lg shadow-indigo-500/20">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-extrabold text-sm tracking-widest text-slate-200">FINSHIELD</h1>
          <p className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">Deception SOC</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status Indicators */}
      <div className="px-6 py-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Deception Host:</span>
          <span className="font-semibold text-emerald-400">ACTIVE</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Honeypots:</span>
          <span className="font-semibold text-slate-300">3 API targets</span>
        </div>
      </div>

      {/* RBAC Simulation Switcher (Bottom Panel) */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="p-3.5 rounded-xl bg-slate-850/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Identity</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              role === 'admin' 
                ? 'bg-indigo-950/40 text-indigo-400 border-indigo-900/60' 
                : 'bg-amber-950/40 text-amber-400 border-amber-900/60'
            }`}>
              {role === 'admin' ? 'Admin' : 'Analyst'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <UserCheck className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-300 truncate">{role === 'admin' ? 'SOC Lead' : 'Security Analyst'}</p>
              <p className="text-[10px] text-slate-500 truncate">{role === 'admin' ? 'Full Read/Write Access' : 'Read Only Access'}</p>
            </div>
          </div>

          {/* Toggle Button */}
          <button
            onClick={() => onRoleChange(role === 'admin' ? 'analyst' : 'admin')}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors border border-slate-750"
          >
            {role === 'admin' ? (
              <>
                <ToggleRight className="w-4.5 h-4.5 text-indigo-400" />
                <span>Simulate Reader Role</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-4.5 h-4.5 text-slate-400" />
                <span>Simulate Admin Role</span>
              </>
            )}
          </button>
        </div>
      </div>

    </aside>
  );
}
