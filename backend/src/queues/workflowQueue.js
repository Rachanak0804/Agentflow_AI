const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const env = require('../config/env');
const inMemoryQueue = require('./inMemoryQueue');
const orchestrator = require('../agents/orchestrator');

let bullQueue = null;
let bullWorker = null;
let isRedisAvailable = false;

try {
  const redisConnection = new IORedis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy: () => null, // don't infinitely reconnect if Redis is down
  });

  redisConnection.on('connect', () => {
    isRedisAvailable = true;
    console.log('[Queue] Redis connected for BullMQ queue.');
  });

  redisConnection.on('error', () => {
    isRedisAvailable = false;
  });

  bullQueue = new Queue('workflow-executions', { connection: redisConnection });
  bullWorker = new Worker(
    'workflow-executions',
    async (job) => {
      if (job.name === 'execute-workflow') {
        await orchestrator.runWorkflow(job.data.executionId);
      }
    },
    { connection: redisConnection }
  );
} catch (err) {
  isRedisAvailable = false;
  console.warn('[Queue] Redis not available, using in-memory background worker queue.');
}

const addExecutionJob = async (executionId) => {
  if (isRedisAvailable && bullQueue) {
    try {
      return await bullQueue.add('execute-workflow', { executionId }, {
        attempts: 1, // Let RecoveryAgent handle internal retries
        removeOnComplete: true,
      });
    } catch (e) {
      console.warn('[Queue] BullMQ dispatch failed, falling back to inMemoryQueue:', e.message);
    }
  }

  return inMemoryQueue.add('execute-workflow', { executionId });
};

module.exports = {
  addExecutionJob,
  isRedisAvailable: () => isRedisAvailable,
};
