const EventEmitter = require('events');
const mongoose = require('mongoose');
const TelemetryLog = require('../models/TelemetryLog');

// Event emitter to stream new logs in real-time
const telemetryEmitter = new EventEmitter();

// In-memory rate limiting store (for honeypot purposes)
const ipRecords = new Map();

// Local cache for logs when MongoDB is offline
const inMemoryLogs = [];

// Helper to extract IP handling spoofed headers
const getClientIp = (req) => {
    const forwardedIpsStr = req.headers['x-forwarded-for'];
    if (forwardedIpsStr) {
        // Take the first IP from X-Forwarded-For array, which is the original client IP
        const IPs = forwardedIpsStr.split(',');
        return IPs[0].trim();
    }
    return req.connection.remoteAddress || req.socket.remoteAddress;
};

const tarpitMiddleware = async (req, res, next) => {
    const ip = getClientIp(req);
    
    // Ignore internal API requests from the dashboard itself to avoid tarpitting SOC analysts
    if (req.path.startsWith('/api/telemetry')) {
        return next();
    }

    const now = Date.now();
    let record = ipRecords.get(ip) || { count: 0, firstSeen: now };
    
    // Reset block every 10 minutes to avoid memory leaks
    if (now - record.firstSeen > 10 * 60 * 1000) {
        record = { count: 0, firstSeen: now };
    }
    
    record.count += 1;
    ipRecords.set(ip, record);

    // Dynamic rate-limiting: exponentially increase latency based on request count
    // Base latency 50ms, max 30000ms (30s)
    let latency = 50;
    if (record.count > 5) {
        latency = Math.min(50 * Math.pow(2, record.count - 5), 30000);
    }
    
    // Telemetry logging
    const logEntry = new TelemetryLog({
        sourceIp: ip,
        method: req.method,
        endpoint: req.originalUrl,
        headers: req.headers,
        queryParams: req.query,
        requestBody: req.body,
        latencyInjected: latency
    });

    try {
        await logEntry.save();
        // Emit the saved log for the real-time stream
        telemetryEmitter.emit('new-log', logEntry);
    } catch (err) {
        // Fallback to in-memory storage if MongoDB is down
        const fallbackLog = logEntry.toObject ? logEntry.toObject() : logEntry;
        fallbackLog._id = fallbackLog._id || new mongoose.Types.ObjectId().toString();
        fallbackLog.timestamp = fallbackLog.timestamp || new Date();
        fallbackLog.createdAt = fallbackLog.createdAt || new Date();
        
        inMemoryLogs.push(fallbackLog);
        telemetryEmitter.emit('new-log', fallbackLog);
    }

    if (latency > 50) {
        // Hold the connection open to tarpit the attacker
        setTimeout(() => {
            next();
        }, latency);
    } else {
        next();
    }
};

module.exports = {
    tarpitMiddleware,
    telemetryEmitter,
    ipRecords,
    getClientIp,
    inMemoryLogs
};


