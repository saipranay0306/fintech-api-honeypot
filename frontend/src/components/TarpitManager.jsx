import React, { useState } from 'react';
import { 
  Hourglass, ShieldAlert, Lock, Unlock, 
  Trash2, Sliders, RefreshCw, HelpCircle 
} from 'lucide-react';

export default function TarpitManager({ rules = [], isLoading = false, onReleaseIp, userRole }) {
  const [threshold, setThreshold] = useState(5);
  const [maxLatency, setMaxLatency] = useState(30); // In seconds
  const [multiplier, setMultiplier] = useState(2);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveConfigs = (e) => {
    e.preventDefault();
    if (userRole !== 'admin') return;

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Helper to assign threat colors based on current latency penalty
  const getPenaltyStyle = (latencyMs) => {
    if (latencyMs <= 50) {
      return {
        text: 'Minimal (50ms)',
        color: 'text-slate-500 bg-slate-100',
        bar: 'bg-slate-300 w-[5%]'
      };
    }
    const sec = latencyMs / 1000;
    if (sec <= 5) {
      return {
        text: `Medium (${sec.toFixed(1)}s delay)`,
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        bar: 'bg-amber-500 w-[40%]'
      };
    }
    return {
      text: `Severe (${sec.toFixed(1)}s delay)`,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      bar: 'bg-rose-600 w-[100%] animate-pulse'
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Tarpit Rules Tuning (Left Panel - 1 Column) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            Tarpit Parameters
          </h3>
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
            userRole === 'admin' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            {userRole === 'admin' ? (
              <>
                <Unlock className="w-3 h-3" /> SOC Lead (Write)
              </>
            ) : (
              <>
                <Lock className="w-3 h-3" /> Analyst (Read Only)
              </>
            )}
          </span>
        </div>

        <form onSubmit={handleSaveConfigs} className="space-y-4">
          {/* Parameter 1: Base Threshold */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              Request Count Threshold
              <HelpCircle className="w-3 h-3 text-slate-300" title="Requests allowed from an IP before throttling kicks in" />
            </label>
            <input
              type="number"
              min="1"
              max="20"
              disabled={userRole !== 'admin'}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full text-sm py-2 px-3 bg-slate-50 disabled:bg-slate-100/50 disabled:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
            />
          </div>

          {/* Parameter 2: Multiplier */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              Exponential Multiplier
              <HelpCircle className="w-3 h-3 text-slate-300" title="Exponential growth base for latency penalty" />
            </label>
            <input
              type="number"
              min="1.1"
              max="5"
              step="0.1"
              disabled={userRole !== 'admin'}
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value))}
              className="w-full text-sm py-2 px-3 bg-slate-50 disabled:bg-slate-100/50 disabled:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
            />
          </div>

          {/* Parameter 3: Max Latency Cap */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              Max Penalty Cap (seconds)
              <HelpCircle className="w-3 h-3 text-slate-300" title="The maximum time (seconds) to hold an attacker's request thread open" />
            </label>
            <input
              type="number"
              min="5"
              max="60"
              disabled={userRole !== 'admin'}
              value={maxLatency}
              onChange={(e) => setMaxLatency(Number(e.target.value))}
              className="w-full text-sm py-2 px-3 bg-slate-50 disabled:bg-slate-100/50 disabled:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
            />
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={userRole !== 'admin'}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
              userRole === 'admin' 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
            }`}
          >
            Apply Tuning Changes
          </button>

          {saveSuccess && (
            <p className="text-xs text-center text-emerald-600 font-semibold animate-fade-in">
              ✓ Parameters successfully deployed to active middleware
            </p>
          )}
        </form>
      </div>

      {/* Throttled IPs List (Right Panel - 2 Columns) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Hourglass className="w-5 h-5 text-indigo-600" />
              Active Tarpit Queue
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              These client IPs are currently rate-limited and experiencing simulated network latency penalties.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {rules.length} Active Tarpits
          </span>
        </div>

        {/* IP Queue List */}
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="text-center py-10 text-slate-400">
              <div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <span className="text-xs">Updating tarpitted queue...</span>
            </div>
          ) : rules.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
              <RefreshCw className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-500">Tarpit queue is currently empty.</p>
              <p className="text-xs text-slate-400 mt-1">No attackers have exceeded the API rate limit yet.</p>
            </div>
          ) : (
            rules.map((rule) => {
              const penalty = getPenaltyStyle(rule.currentLatency);
              return (
                <div 
                  key={rule.ip} 
                  className="p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-slate-300"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900 font-mono">{rule.ip}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-500">
                        Hits: <span className="font-semibold text-slate-700">{rule.count}</span>
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-400 font-medium">
                        First hit: {new Date(rule.firstSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>

                    {/* Latency Penalty Indicator Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Current Delay Applied:</span>
                        <span className={`font-semibold px-2 py-0.5 rounded text-[10px] uppercase border ${penalty.color}`}>
                          {penalty.text}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${penalty.bar}`}></div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0">
                    <button
                      disabled={userRole !== 'admin'}
                      onClick={() => onReleaseIp(rule.ip)}
                      className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-semibold ${
                        userRole === 'admin'
                          ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                          : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                      title={userRole !== 'admin' ? "Requires SOC Lead admin privileges" : "Release IP from queue"}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Release IP</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
}
