import React, { useState, useEffect } from 'react';
import AppLayout from './components/AppLayout';
import StatsPanel from './components/StatsPanel';
import TelemetryTable from './components/TelemetryTable';
import TarpitManager from './components/TarpitManager';

// Base URL pointing to the local backend port
const API_BASE = 'http://localhost:5000';

// High-fidelity JSON mock data for instant dashboard styling preview
const MOCK_LOGS = [
  {
    _id: "mock-log-1",
    timestamp: new Date(Date.now() - 15 * 1000).toISOString(),
    sourceIp: "192.0.2.14",
    method: "POST",
    endpoint: "/api/v1/upi/transfer",
    headers: {
      "host": "localhost:3000",
      "user-agent": "python-requests/2.31.0",
      "content-type": "application/json",
      "accept-encoding": "gzip, deflate",
      "x-forwarded-for": "192.0.2.14"
    },
    queryParams: {},
    requestBody: { upiId: "victim_pay@ybl", amount: 75000 },
    latencyInjected: 30000
  },
  {
    _id: "mock-log-2",
    timestamp: new Date(Date.now() - 45 * 1000).toISOString(),
    sourceIp: "203.0.113.89",
    method: "POST",
    endpoint: "/auth/login",
    headers: {
      "host": "localhost:3000",
      "user-agent": "Mozilla/5.0 (Hydra/9.5 SSH/Web Brute Force Tool)",
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.89"
    },
    queryParams: {},
    requestBody: { username: "admin", password: "password123" },
    latencyInjected: 1600
  },
  {
    _id: "mock-log-3",
    timestamp: new Date(Date.now() - 300 * 1000).toISOString(),
    sourceIp: "198.51.100.42",
    method: "GET",
    endpoint: "/api/v1/wallet/balance",
    headers: {
      "host": "localhost:3000",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "x-forwarded-for": "198.51.100.42"
    },
    queryParams: { account: "W-9485739" },
    requestBody: {},
    latencyInjected: 50
  },
  {
    _id: "mock-log-4",
    timestamp: new Date(Date.now() - 600 * 1000).toISOString(),
    sourceIp: "45.22.89.102",
    method: "POST",
    endpoint: "/auth/login",
    headers: {
      "host": "localhost:3000",
      "user-agent": "sqlmap/1.7.2#stable",
      "content-type": "application/json",
      "x-forwarded-for": "45.22.89.102"
    },
    queryParams: {},
    requestBody: { username: "' OR 1=1 --", password: "admin'--" },
    latencyInjected: 12800
  },
  {
    _id: "mock-log-5",
    timestamp: new Date(Date.now() - 900 * 1000).toISOString(),
    sourceIp: "192.0.2.14",
    method: "POST",
    endpoint: "/api/v1/upi/transfer",
    headers: {
      "host": "localhost:3000",
      "user-agent": "python-requests/2.31.0",
      "x-forwarded-for": "192.0.2.14"
    },
    queryParams: {},
    requestBody: { upiId: "malicious_actor@okaxis", amount: 12000 },
    latencyInjected: 6400
  }
];

const MOCK_STATS = {
  totalRequests: 42,
  totalUniqueIps: 8,
  totalTimeWasted: 185000, // 185s
  endpointDistribution: [
    { _id: "/api/v1/upi/transfer", count: 20 },
    { _id: "/auth/login", count: 15 },
    { _id: "/api/v1/wallet/balance", count: 7 }
  ],
  methodDistribution: [
    { _id: "POST", count: 35 },
    { _id: "GET", count: 7 }
  ],
  timelineData: Array.from({ length: 12 }).map((_, i) => {
    const time = new Date(Date.now() - (11 - i) * 2 * 3600 * 1000);
    return {
      _id: time.toISOString(),
      count: [8, 12, 19, 5, 14, 25, 30, 15, 22, 10, 35, 42][i]
    };
  })
};

const MOCK_RULES = [
  {
    ip: "192.0.2.14",
    count: 12,
    firstSeen: new Date(Date.now() - 900 * 1000).toISOString(),
    currentLatency: 30000
  },
  {
    ip: "203.0.113.89",
    count: 8,
    firstSeen: new Date(Date.now() - 45 * 1000).toISOString(),
    currentLatency: 1600
  },
  {
    ip: "45.22.89.102",
    count: 10,
    firstSeen: new Date(Date.now() - 600 * 1000).toISOString(),
    currentLatency: 12800
  }
];

export default function App() {
  const [currentView, setCurrentView] = useState('overview');
  const [role, setRole] = useState('admin'); // 'admin' or 'analyst'
  
  // Set default initial state to mock data so the UI looks beautiful offline
  const [logs, setLogs] = useState(MOCK_LOGS);
  const [stats, setStats] = useState(MOCK_STATS);
  const [rules, setRules] = useState(MOCK_RULES);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch initial telemetry logs, stats, and active tarpit rules
  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      const logsRes = await fetch(`${API_BASE}/api/telemetry?limit=100`);
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData.logs || MOCK_LOGS);
      }

      const statsRes = await fetch(`${API_BASE}/api/telemetry/stats`);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      const rulesRes = await fetch(`${API_BASE}/api/telemetry/rules`);
      if (rulesRes.ok) {
        const rulesData = await rulesRes.json();
        setRules(rulesData || MOCK_RULES);
      }
    } catch (err) {
      console.warn('Backend server unreachable. Retaining offline JSON mock data.', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch only active rules and stats (for background refreshes)
  const fetchStatsAndRules = async () => {
    try {
      const [statsRes, rulesRes] = await Promise.all([
        fetch(`${API_BASE}/api/telemetry/stats`),
        fetch(`${API_BASE}/api/telemetry/rules`)
      ]);
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
      
      if (rulesRes.ok) {
        const rulesData = await rulesRes.json();
        setRules(rulesData || MOCK_RULES);
      }
    } catch (err) {
      // Fail silently, keep retaining currently stored states
    }
  };

  useEffect(() => {
    // Run initial fetch
    fetchAllData();

    // Establish Server-Sent Events (SSE) stream connection for live updates
    const eventSource = new EventSource(`${API_BASE}/api/telemetry/stream`);

    eventSource.onmessage = (event) => {
      try {
        const newLog = JSON.parse(event.data);
        
        // Prepend new log to logs list
        setLogs((prev) => {
          const updatedLogs = [newLog, ...prev.filter(l => l._id !== newLog._id)];
          // Keep a sliding window buffer of 300 logs in client memory
          return updatedLogs.slice(0, 300);
        });

        // Trigger a background refresh of stats and tarpit rules
        fetchStatsAndRules();
      } catch (err) {
        console.error('Error parsing SSE event data:', err);
      }
    };

    eventSource.onerror = (err) => {
      // EventSource handles reconnection automatically
    };

    // Fallback polling for rules and general stats every 5 seconds
    const interval = setInterval(fetchStatsAndRules, 5000);

    return () => {
      eventSource.close();
      clearInterval(interval);
    };
  }, []);

  // Action: Release IP from tarpit (Admin-only)
  const handleReleaseIp = async (ip) => {
    if (role !== 'admin') {
      alert('Action Denied: Administrator (SOC Lead) privileges required.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/telemetry/rules/${ip}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        // Remove from local rules state
        setRules((prev) => prev.filter(rule => rule.ip !== ip));
        // Refresh stats/logs
        fetchStatsAndRules();
      } else {
        const errData = await res.json();
        alert(`Error: ${errData.message}`);
      }
    } catch (err) {
      // If offline, simulate the release locally for visual demo
      console.warn('Server offline. Simulating IP release locally.');
      setRules((prev) => prev.filter(rule => rule.ip !== ip));
      // Locally decrement stats counters to reflect release
      setStats(prev => ({
        ...prev,
        totalTimeWasted: Math.max(0, prev.totalTimeWasted - 10000)
      }));
    }
  };

  // View router helper
  const renderView = () => {
    switch (currentView) {
      case 'overview':
        return <StatsPanel stats={stats} activeRulesCount={rules.length} />;
      case 'telemetry':
        return (
          <TelemetryTable 
            logs={logs} 
            isLoading={isLoading} 
            onReleaseIp={handleReleaseIp} 
            userRole={role} 
          />
        );
      case 'tarpit':
        return (
          <TarpitManager 
            rules={rules} 
            isLoading={isLoading} 
            onReleaseIp={handleReleaseIp} 
            userRole={role} 
          />
        );
      default:
        return <StatsPanel stats={stats} activeRulesCount={rules.length} />;
    }
  };

  return (
    <AppLayout 
      currentView={currentView} 
      onViewChange={setCurrentView}
      role={role} 
      onRoleChange={setRole}
    >
      {renderView()}
    </AppLayout>
  );
}
