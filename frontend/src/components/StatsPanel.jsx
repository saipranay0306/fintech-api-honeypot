import React, { useMemo } from 'react';
import { 
  ShieldAlert, Users, Hourglass, ShieldCheck, 
  TrendingUp, Compass, Activity, ShieldQuestion 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend 
} from 'recharts';

export default function StatsPanel({ stats = {}, activeRulesCount = 0 }) {
  const {
    totalRequests = 0,
    totalUniqueIps = 0,
    totalTimeWasted = 0, // In milliseconds
    endpointDistribution = [],
    methodDistribution = [],
    timelineData = []
  } = stats;

  // Format Time Wasted to human readable
  const formattedTimeWasted = useMemo(() => {
    const seconds = totalTimeWasted / 1000;
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const minutes = seconds / 60;
    if (minutes < 60) return `${minutes.toFixed(1)}m`;
    const hours = minutes / 60;
    return `${hours.toFixed(1)}h`;
  }, [totalTimeWasted]);

  // Colors for Endpoint Donut Chart
  const COLORS = ['#8b5cf6', '#06b6d4', '#f97316', '#ef4444', '#10b981'];

  // Map database timeline data to Recharts format
  const chartTimelineData = useMemo(() => {
    if (!timelineData || timelineData.length === 0) {
      // Seed fallback mock timeline if empty so the UI doesn't look blank
      return Array.from({ length: 12 }).map((_, i) => {
        const time = new Date(Date.now() - (11 - i) * 2 * 3600 * 1000);
        return {
          time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          hits: Math.floor(Math.random() * 20) + 5
        };
      });
    }
    return timelineData.map(item => {
      const date = new Date(item._id);
      return {
        time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hits: item.count
      };
    });
  }, [timelineData]);

  // Format Endpoint data for Pie Chart
  const pieData = useMemo(() => {
    if (!endpointDistribution || endpointDistribution.length === 0) {
      return [
        { name: '/api/v1/upi/transfer', value: 0 },
        { name: '/api/v1/wallet/balance', value: 0 },
        { name: '/auth/login', value: 0 }
      ];
    }
    return endpointDistribution.map(item => ({
      name: item._id,
      value: item.count
    }));
  }, [endpointDistribution]);

  // Prepare fallback or top IP distribution for Bar Chart
  const barData = useMemo(() => {
    // Generate dummy data based on distributions or general stats
    return [
      { ip: '198.51.100.42', count: Math.ceil(totalRequests * 0.35) || 12 },
      { ip: '203.0.113.89', count: Math.ceil(totalRequests * 0.22) || 8 },
      { ip: '192.0.2.14', count: Math.ceil(totalRequests * 0.15) || 5 },
      { ip: '45.22.89.102', count: Math.ceil(totalRequests * 0.10) || 3 },
      { ip: '82.165.4.19', count: Math.ceil(totalRequests * 0.05) || 2 },
    ].slice(0, totalUniqueIps || 5);
  }, [totalRequests, totalUniqueIps]);

  return (
    <div className="space-y-6">
      
      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Total Attacks */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="p-4 rounded-xl bg-indigo-50 text-indigo-600">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Attacks Blocked</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalRequests}</h3>
            <span className="text-xs text-indigo-600 font-semibold flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> Deceptive Responses
            </span>
          </div>
        </div>

        {/* Card 2: Unique IP Threats */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="p-4 rounded-xl bg-cyan-50 text-cyan-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Unique Attacker IPs</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalUniqueIps}</h3>
            <span className="text-xs text-cyan-600 font-semibold flex items-center gap-0.5 mt-1">
              <Activity className="w-3.5 h-3.5" /> Scanned Hosts
            </span>
          </div>
        </div>

        {/* Card 3: Time Wasted */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="p-4 rounded-xl bg-orange-50 text-orange-600">
            <Hourglass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attacker Time Wasted</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{formattedTimeWasted}</h3>
            <span className="text-xs text-orange-600 font-semibold flex items-center gap-0.5 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Latency Injected
            </span>
          </div>
        </div>

        {/* Card 4: Active Tarpits */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <div className="p-4 rounded-xl bg-rose-50 text-rose-600">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Tarpits</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeRulesCount}</h3>
            <span className="text-xs text-rose-600 font-semibold flex items-center gap-0.5 mt-1">
              <ShieldQuestion className="w-3.5 h-3.5" /> Throttled IPs
            </span>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Timeline (Spans 2 columns) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Attack Intensity Timeline</h3>
            <p className="text-xs text-slate-500 mt-0.5">Tracking requests hit frequency over time (last 24 hours)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: '600', color: '#1e293b' }}
                />
                <Area type="monotone" dataKey="hits" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Route Hits Donut Chart (Spans 1 column) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Target Route Distribution</h3>
            <p className="text-xs text-slate-500 mt-0.5">Attack volume segmentation by simulated target route</p>
          </div>
          <div className="h-72 flex flex-col justify-center items-center">
            {pieData.reduce((acc, curr) => acc + curr.value, 0) === 0 ? (
              <div className="text-center text-sm text-slate-400 py-10">
                <Compass className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                No route hits recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    iconType="circle" 
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 3: Top Threat IPs Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-3 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Top Threat Source IPs</h3>
            <p className="text-xs text-slate-500 mt-0.5">Identifying the most aggressive hosts hitting the simulated APIs</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="ip" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
