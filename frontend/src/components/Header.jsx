import React, { useState, useEffect } from 'react';
import { Database, ShieldAlert, Wifi, Clock } from 'lucide-react';

export default function Header({ role }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
      
      {/* Page Title & Connection Status */}
      <div className="flex items-center gap-3">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Honeypot Cluster:</span>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
            Node-1 Online
          </span>
        </div>
      </div>

      {/* Metrics & Info */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
        
        {/* Threat Level */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
          <span>Threat Level: <span className="text-indigo-600 uppercase font-bold">Elevated</span></span>
        </div>

        {/* Database Status */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
          <Database className="w-3.5 h-3.5 text-indigo-600" />
          <span>Telemetry DB: <span className="text-emerald-600 font-bold">Connected</span></span>
        </div>

        {/* Time Display */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-slate-500">{formattedDate} {formattedTime}</span>
        </div>

      </div>

    </header>
  );
}
