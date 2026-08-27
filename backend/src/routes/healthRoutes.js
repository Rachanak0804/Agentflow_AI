const express = require('express');
const { getDBStatus } = require('../config/db');
const { isRedisAvailable } = require('../queues/workflowQueue');
const orchestrator = require('../agents/orchestrator');

const router = express.Router();
const startTime = Date.now();

router.get('/', (req, res) => {
  const dbStatus = getDBStatus();
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  res.status(200).json({
    status: 'healthy',
    service: 'Agentflow_AI Backend',
    version: '1.0.0',
    uptime: `${uptimeSeconds}s`,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    system: {
      database: dbStatus.isMongoConnected ? 'mongodb-connected' : 'in-memory-fallback',
      redis: isRedisAvailable() ? 'connected' : 'in-memory-queue',
      langGraphSubstrate: orchestrator.getLangGraphStatus(),
      socketIO: 'active',
    },
  });
});

module.exports = router;
