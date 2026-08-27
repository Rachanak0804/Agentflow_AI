const orchestrator = require('../agents/orchestrator');

class InMemoryQueue {
  constructor() {
    this.jobs = [];
    this.isProcessing = false;
  }

  async add(jobName, data) {
    const job = {
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: jobName,
      data,
      createdAt: new Date(),
    };
    this.jobs.push(job);
    this.processNext();
    return job;
  }

  async processNext() {
    if (this.isProcessing || this.jobs.length === 0) return;
    this.isProcessing = true;
    const job = this.jobs.shift();

    try {
      if (job.name === 'execute-workflow') {
        // Run asynchronously without blocking HTTP response
        setImmediate(async () => {
          try {
            await orchestrator.runWorkflow(job.data.executionId);
          } catch (err) {
            console.error(`[InMemoryQueue] Error running workflow ${job.data.executionId}:`, err);
          }
        });
      }
    } catch (e) {
      console.error('[InMemoryQueue] Job processing error:', e);
    } finally {
      this.isProcessing = false;
      if (this.jobs.length > 0) {
        this.processNext();
      }
    }
  }
}

module.exports = new InMemoryQueue();
