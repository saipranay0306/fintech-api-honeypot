import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldAlert, Eye, ChevronDown, ChevronUp, 
  Terminal, Globe, Clock, Filter, AlertTriangle 
} from 'lucide-react';

export default function TelemetryTable({ logs = [], isLoading = false, onReleaseIp, userRole }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEndpoint, setSelectedEndpoint] = useState('ALL');
  const [selectedMethod, setSelectedMethod] = useState('ALL');
  const [minLatency, setMinLatency] = useState(0);
  const [expandedRowId, setExpandedRowId] = useState(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter endpoints dynamically
  const uniqueEndpoints = useMemo(() => {
    const endpoints = new Set(logs.map(log => log.endpoint));
    return ['ALL', ...Array.from(endpoints)];
  }, [logs]);

  // Main Filtering Logic
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.sourceIp.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (log.method && log.method.toLowerCase().includes(searchTerm.toLowerCase())) ||
                            (log.endpoint && log.endpoint.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesEndpoint = selectedEndpoint === 'ALL' || log.endpoint === selectedEndpoint;
      const matchesMethod = selectedMethod === 'ALL' || log.method === selectedMethod;
      const matchesLatency = log.latencyInjected >= minLatency;

      return matchesSearch && matchesEndpoint && matchesMethod && matchesLatency;
    });
  }, [logs, searchTerm, selectedEndpoint, selectedMethod, minLatency]);

  // Paginated selection
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredLogs, currentPage]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  const toggleRow = (id) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  // Status badges colors helper
  const getLatencyBadge = (latency) => {
    if (latency <= 50) {
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        text: 'Normal (50ms)',
        dot: 'bg-emerald-500'
      };
    } else if (latency <= 2000) {
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        text: `Tarpitted (${(latency / 1000).toFixed(1)}s)`,
        dot: 'bg-amber-500'
      };
    } else {
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        text: `Severe Penalty (${(latency / 1000).toFixed(1)}s)`,
        dot: 'bg-rose-600'
      };
    }
  };

  const getEndpointBadge = (endpoint) => {
    switch (endpoint) {
      case '/api/v1/upi/transfer':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case '/api/v1/wallet/balance':
        return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case '/auth/login':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
      
      {/* Header controls section */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="text-indigo-600 w-5 h-5" />
              Honeypot Telemetry Stream
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Analyzing real-time endpoint hits, payloads, and tarpitted request delays.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-600"></span>
            </span>
            <span className="text-xs font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
              Live Feed Connected
            </span>
          </div>
        </div>

        {/* Filter controls row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by IP, endpoint..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="pl-9 pr-4 py-2 w-full text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Endpoint Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={selectedEndpoint}
              onChange={(e) => { setSelectedEndpoint(e.target.value); setCurrentPage(1); }}
              className="w-full text-sm py-2 px-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
            >
              {uniqueEndpoints.map(ep => (
                <option key={ep} value={ep}>{ep === 'ALL' ? 'All Endpoints' : ep}</option>
              ))}
            </select>
          </div>

          {/* HTTP Method Filter */}
          <select
            value={selectedMethod}
            onChange={(e) => { setSelectedMethod(e.target.value); setCurrentPage(1); }}
            className="w-full text-sm py-2 px-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
          >
            <option value="ALL">All Methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
          </select>

          {/* Latency Penalty Filter */}
          <select
            value={minLatency}
            onChange={(e) => { setMinLatency(Number(e.target.value)); setCurrentPage(1); }}
            className="w-full text-sm py-2 px-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
          >
            <option value="0">All Latencies</option>
            <option value="100">Only Tarpitted (&gt;100ms)</option>
            <option value="5000">Only Severe Penalties (&gt;5.0s)</option>
          </select>
        </div>
      </div>

      {/* Main Table view */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-4 px-6">Timestamp</th>
              <th className="py-4 px-6">Source IP</th>
              <th className="py-4 px-6">Route & Method</th>
              <th className="py-4 px-6">Injected Latency</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-100 font-sans">
            {isLoading ? (
              <tr>
                <td colSpan="5" className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm">Fetching telemetry data...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedLogs.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <Terminal className="w-8 h-8 text-slate-300" />
                    <span className="text-sm font-medium">No attack records matched filters.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedLogs.map((log) => {
                const isExpanded = expandedRowId === log._id;
                const status = getLatencyBadge(log.latencyInjected);
                const timeString = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                const dateString = new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });

                return (
                  <React.Fragment key={log._id}>
                    {/* Main Row */}
                    <tr 
                      className={`hover:bg-slate-50/80 transition-colors duration-150 cursor-pointer ${isExpanded ? 'bg-indigo-50/20' : ''}`}
                      onClick={() => toggleRow(log._id)}
                    >
                      <td className="py-4 px-6 whitespace-nowrap text-sm text-slate-500">
                        <div className="font-medium text-slate-700">{timeString}</div>
                        <div className="text-xs text-slate-400">{dateString}</div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-sm font-semibold text-slate-900">
                        <span className="inline-flex items-center gap-1">
                          <Globe className="w-4 h-4 text-slate-400" />
                          {log.sourceIp}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${log.method === 'POST' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                            {log.method}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEndpointBadge(log.endpoint)}`}>
                            {log.endpoint}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${status.bg}`}>
                          <span className={`w-2 h-2 rounded-full ${status.dot}`}></span>
                          {status.text}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-right text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleRow(log._id)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Inspect Payload"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          
                          {log.latencyInjected > 50 && (
                            <button
                              disabled={userRole !== 'admin'}
                              onClick={() => onReleaseIp(log.sourceIp)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                                userRole === 'admin' 
                                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200' 
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                              }`}
                              title={userRole !== 'admin' ? "Requires SOC Lead admin privileges" : "Release IP from tarpit"}
                            >
                              Release IP
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Details Area */}
                    {isExpanded && (
                      <tr>
                        <td colSpan="5" className="bg-slate-50/50 p-6 border-t border-b border-indigo-100/50">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            
                            {/* Request Details / Headers */}
                            <div className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                <Terminal className="w-3.5 h-3.5" /> Client Request Headers
                              </h4>
                              <div className="bg-slate-900 text-slate-100 font-mono text-xs p-4 rounded-xl shadow-inner max-h-60 overflow-y-auto">
                                <pre>{JSON.stringify(log.headers, null, 2)}</pre>
                              </div>
                            </div>

                            {/* Payload Body & Query parameters */}
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Malicious Payload (Body)
                                </h4>
                                <div className="bg-slate-900 text-emerald-400 font-mono text-xs p-4 rounded-xl shadow-inner max-h-40 overflow-y-auto">
                                  {log.requestBody && Object.keys(log.requestBody).length > 0 ? (
                                    <pre>{JSON.stringify(log.requestBody, null, 2)}</pre>
                                  ) : (
                                    <span className="text-slate-500 italic">// Empty request body (GET request or no payload sent)</span>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" /> Target Query Parameters
                                </h4>
                                <div className="bg-slate-900 text-cyan-400 font-mono text-xs p-4 rounded-xl shadow-inner max-h-20 overflow-y-auto">
                                  {log.queryParams && Object.keys(log.queryParams).length > 0 ? (
                                    <pre>{JSON.stringify(log.queryParams, null, 2)}</pre>
                                  ) : (
                                    <span className="text-slate-500 italic">// No query parameters</span>
                                  )}
                                </div>
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!isLoading && totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-xs text-slate-500 font-medium">
            Showing <span className="font-semibold text-slate-700">{filteredLogs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, filteredLogs.length)}</span> of <span className="font-semibold text-slate-700">{filteredLogs.length}</span> attack logs
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
