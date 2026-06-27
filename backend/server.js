const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // FIX: Use official CORS package for fine-grained control
const mongoSanitize = require('express-mongo-sanitize'); // FIX: Prevent payload injection/pollution
const { tarpitMiddleware, telemetryEmitter, ipRecords, inMemoryLogs } = require('./middleware/tarpit');
const TelemetryLog = require('./models/TelemetryLog');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fintech_honeypot';

// FIX: Prevent IP Spoofing / Rate Limit Bypasses.
// Configures Express to securely parse X-Forwarded-For headers from trusted proxies only.
app.set('trust proxy', 'loopback'); 

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// FIX: Honeypot Integrity. Strips keys starting with '$' or '.' to neutralize NoSQLi and Prototype Pollution.
app.use(mongoSanitize({ replaceWith: '_' }));

// --- CORS Configuration ---
// FIX: Restrictive CORS for Dashboard APIs
const dashboardCors = cors({
    origin: ['http://localhost:3000', 'https://admin.your-honeypot.com'], 
    methods: ['GET', 'DELETE'],
});

// FIX: Open CORS strictly for Honeypot Emulation endpoints
const honeypotCors = cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
});

// Apply restrictive CORS to the telemetry dashboard
app.use('/api/telemetry', dashboardCors);

// --- Telemetry Dashboard APIs ---

// 1. Get telemetry logs (paginated & filterable)
app.get('/api/telemetry', async (req, res) => {
    try {
        const { ip, endpoint, method, minLatency, limit = 50, page = 1 } = req.query;
        const limitNum = Math.min(Number(limit) || 50, 200);
        const pageNum = Math.max(Number(page) || 1, 1);
        
        let logs = [];
        let total = 0;
        
        const isDbConnected = mongoose.connection.readyState === 1;
        
        if (isDbConnected) {
            const query = {};
            // FIX: Ensure 'ip' is treated as a string to prevent array-based injection
            if (ip && typeof ip === 'string') {
                const safeIp = ip.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                query.sourceIp = { $regex: safeIp, $options: 'i' };
            }
            if (endpoint && typeof endpoint === 'string' && endpoint !== 'ALL') {
                query.endpoint = endpoint;
            }
            if (method && typeof method === 'string' && method !== 'ALL') {
                query.method = method;
            }
            if (minLatency) {
                const parsedLatency = Number(minLatency);
                if (!isNaN(parsedLatency)) {
                    query.latencyInjected = { $gte: parsedLatency };
                }
            }
            
            total = await TelemetryLog.countDocuments(query);
            logs = await TelemetryLog.find(query)
                .sort({ timestamp: -1 })
                .skip((pageNum - 1) * limitNum)
                .limit(limitNum);
        } else {
            // FIX: DoS via Regex. Compile the regex ONCE outside of the .filter() loop.
            let ipRegex = null;
            if (ip && typeof ip === 'string') {
                const safeIp = ip.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                ipRegex = new RegExp(safeIp, 'i');
            }

            let filtered = inMemoryLogs.filter(log => {
                if (ipRegex && !ipRegex.test(log.sourceIp)) return false;
                if (endpoint && endpoint !== 'ALL' && log.endpoint !== endpoint) return false;
                if (method && method !== 'ALL' && log.method !== method) return false;
                if (minLatency && log.latencyInjected < Number(minLatency)) return false;
                return true;
            });
            total = filtered.length;
            logs = filtered
                .slice()
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice((pageNum - 1) * limitNum, pageNum * limitNum);
        }
            
        res.status(200).json({
            logs,
            total,
            page: pageNum,
            limit: limitNum
        });
    } catch (err) {
        console.error('Error fetching telemetry logs:', err);
        res.status(500).json({ status: 'ERROR', message: 'Internal server error' });
    }
});

// 2. Get aggregated statistics for the dashboard
app.get('/api/telemetry/stats', async (req, res) => {
    try {
        const isDbConnected = mongoose.connection.readyState === 1;
        
        let totalRequests = 0;
        let totalUniqueIps = 0;
        let totalTimeWasted = 0;
        let endpointDistribution = [];
        let methodDistribution = [];
        let timelineData = [];
        
        if (isDbConnected) {
            totalRequests = await TelemetryLog.countDocuments({});
            const uniqueIpsResult = await TelemetryLog.distinct('sourceIp');
            totalUniqueIps = uniqueIpsResult.length;
            
            const timeWastedResult = await TelemetryLog.aggregate([
                { $match: { latencyInjected: { $gt: 50 } } },
                { $group: { _id: null, total: { $sum: '$latencyInjected' } } }
            ]);
            totalTimeWasted = timeWastedResult.length > 0 ? timeWastedResult[0].total : 0;
            
            endpointDistribution = await TelemetryLog.aggregate([
                { $group: { _id: '$endpoint', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]);
            
            methodDistribution = await TelemetryLog.aggregate([
                { $group: { _id: '$method', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]);
            
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            timelineData = await TelemetryLog.aggregate([
                { $match: { timestamp: { $gte: oneDayAgo } } },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: "%Y-%m-%d %H:00", date: "$timestamp" }
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]);
        } else {
            // Local JS aggregations
            totalRequests = inMemoryLogs.length;
            const uniqueIps = new Set(inMemoryLogs.map(l => l.sourceIp));
            totalUniqueIps = uniqueIps.size;
            totalTimeWasted = inMemoryLogs.reduce((sum, log) => log.latencyInjected > 50 ? sum + log.latencyInjected : sum, 0);
            
            const endpointsMap = {};
            inMemoryLogs.forEach(log => {
                endpointsMap[log.endpoint] = (endpointsMap[log.endpoint] || 0) + 1;
            });
            endpointDistribution = Object.entries(endpointsMap).map(([key, val]) => ({ _id: key, count: val }));
            
            const methodsMap = {};
            inMemoryLogs.forEach(log => {
                methodsMap[log.method] = (methodsMap[log.method] || 0) + 1;
            });
            methodDistribution = Object.entries(methodsMap).map(([key, val]) => ({ _id: key, count: val }));
            
            const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
            const timelineMap = {};
            inMemoryLogs.forEach(log => {
                const t = new Date(log.timestamp);
                if (t.getTime() >= oneDayAgo) {
                    const hourStr = t.toISOString().substring(0, 13) + ':00';
                    timelineMap[hourStr] = (timelineMap[hourStr] || 0) + 1;
                }
            });
            timelineData = Object.entries(timelineMap)
                .map(([key, val]) => ({ _id: key, count: val }))
                .sort((a, b) => a._id.localeCompare(b._id));
        }
        
        res.status(200).json({
            totalRequests,
            totalUniqueIps,
            totalTimeWasted,
            endpointDistribution,
            methodDistribution,
            timelineData
        });
    } catch (err) {
        console.error('Error computing telemetry stats:', err);
        res.status(500).json({ status: 'ERROR', message: 'Internal server error' });
    }
});

// 3. Get active dynamic rate-limiting rules (IPs currently throttled)
app.get('/api/telemetry/rules', (req, res) => {
    try {
        const rules = [];
        ipRecords.forEach((value, key) => {
            rules.push({
                ip: key,
                count: value.count,
                firstSeen: new Date(value.firstSeen).toISOString(),
                currentLatency: value.count > 5 ? Math.min(50 * Math.pow(2, value.count - 5), 30000) : 50
            });
        });
        res.status(200).json(rules);
    } catch (err) {
        console.error('Error fetching throttling rules:', err);
        res.status(500).json({ status: 'ERROR', message: 'Internal server error' });
    }
});

// 4. Release an IP from the active tarpit
app.delete('/api/telemetry/rules/:ip', (req, res) => {
    try {
        const { ip } = req.params;
        const ipStr = String(ip);
        if (ipRecords.has(ipStr)) {
            ipRecords.delete(ipStr);
            res.status(200).json({ status: 'SUCCESS', message: `IP ${ipStr} successfully released from tarpit` });
        } else {
            res.status(404).json({ status: 'FAILURE', message: `IP ${ipStr} is not currently tarpitted` });
        }
    } catch (err) {
        console.error('Error releasing IP from tarpit:', err);
        res.status(500).json({ status: 'ERROR', message: 'Internal server error' });
    }
});

// 5. Server-Sent Events (SSE) stream for real-time dashboard updates
let sseClients = [];
app.get('/api/telemetry/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders(); // Establish connection immediately
    
    // Add client to stream list
    sseClients.push(res);
    
    // Heartbeat to keep connection alive
    const heartbeat = setInterval(() => {
        res.write(': keepalive\n\n');
    }, 15000);
    
    req.on('close', () => {
        clearInterval(heartbeat);
        sseClients = sseClients.filter(client => client !== res);
    });
});

// Stream new logs to all SSE clients
telemetryEmitter.on('new-log', (log) => {
    sseClients.forEach(client => {
        client.write(`data: ${JSON.stringify(log)}\n\n`);
    });
});

// Apply dynamic rate-limiting tarpit to all honeypot routes
app.use(tarpitMiddleware);

// --- Financial API Emulation Endpoints ---

// FIX: Apply the open CORS policy strictly to the Honeypot emulations.
app.use('/api/v1', honeypotCors);
app.use('/auth', honeypotCors);

// 1. UPI Transfer Emulation
app.post('/api/v1/upi/transfer', (req, res) => {
    const { upiId, amount } = req.body;
    
    if (!upiId || !amount) {
        return res.status(400).json({
            status: 'FAILURE',
            errorCode: 'INVALID_REQUEST',
            message: 'upiId and amount are required fields'
        });
    }

    res.status(200).json({
        status: 'SUCCESS',
        transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`,
        message: 'Transfer successfully processed',
        timestamp: new Date().toISOString()
    });
});

// 2. Wallet Balance Emulation
app.get('/api/v1/wallet/balance', (req, res) => {
    res.status(200).json({
        status: 'SUCCESS',
        walletId: 'W-9485739',
        balance: 14500.50,
        currency: 'INR',
        lastUpdated: new Date().toISOString()
    });
});

// 3. Auth Login Emulation
app.post('/auth/login', (req, res) => {
    // Honey-trap response: Simulate invalid credentials to absorb brute force
    res.status(401).json({
        status: 'FAILURE',
        errorCode: 'AUTH_FAILED',
        message: 'Invalid username or password provided'
      });
});

// Catch-all
app.use((req, res) => {
    res.status(404).json({
        status: 'FAILURE',
        message: 'Endpoint not found'
    });
});

// MongoDB Connection and Server Start
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to Telemetry Database');
        app.listen(PORT, () => {
            console.log(`Honeypot Backend listening on port ${PORT}`);
        });
    })
    .catch(err => {
        console.warn(`MongoDB Connection error: ${err.message}. Starting backend in In-Memory fallback mode...`);
        app.listen(PORT, () => {
            console.log(`Honeypot Backend listening (In-Memory Fallback Mode) on port ${PORT}`);
        });
    });


