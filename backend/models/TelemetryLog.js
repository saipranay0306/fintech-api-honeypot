const mongoose = require('mongoose');

const telemetryLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  sourceIp: {
    type: String,
    required: true,
    trim: true
  },
  method: {
    type: String,
    required: true,
    trim: true,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD']
  },
  endpoint: {
    type: String,
    required: true,
    trim: true
  },
  headers: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  queryParams: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  requestBody: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  latencyInjected: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  strict: true,
  timestamps: true, // adds createdAt, updatedAt
  collection: 'telemetry_logs'
});

module.exports = mongoose.model('TelemetryLog', telemetryLogSchema);
