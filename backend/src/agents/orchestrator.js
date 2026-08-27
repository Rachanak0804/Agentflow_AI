const plannerAgent = require('./plannerAgent');
const executionAgent = require('./executionAgent');
const validationAgent = require('./validationAgent');
const recoveryAgent = require('./recoveryAgent');
const monitoringAgent = require('./monitoringAgent');
const Execution = require('../models/Execution');
const Workflow = require('../models/Workflow');
const AgentMemory = require('../models/AgentMemory');
const notificationService = require('../services/notificationService');
const { emitToExecution } = require('../config/socket');

// Check if LangGraph / LangChain substrate is installed
let langGraphStatus = 'not-installed';
try {
  require.resolve('@langchain/langgraph');
  langGraphStatus = 'available';
} catch (e) {
  langGraphStatus = 'not-installed';
}

class MultiAgentOrchestrator {
  constructor() {
    this.activeExecutions = new Map(); // tracks cancellation/pause state in-memory
  }

  getLangGraphStatus() {
    return langGraphStatus;
  }

  setExecutionControl(executionId, command) {
    this.activeExecutions.set(String(executionId), command);
  }

  async runWorkflow(executionId) {
    const execution = await Execution.findById(executionId);
    if (!execution) throw new Error('Execution not found');

    const workflow = execution.workflowSnapshot || (await Workflow.findById(execution.workflowId));
    const userId = execution.owner;
    const startTime = Date.now();

    this.activeExecutions.set(String(executionId), 'RUNNING');

    await Execution.findByIdAndUpdate(executionId, {
      status: 'RUNNING',
      startedAt: new Date(),
    });
    emitToExecution(executionId, 'execution:status', { status: 'RUNNING', executionId });

    // Step 0: Monitoring Agent emits run initialization
    await monitoringAgent.emitEvent({
      executionId,
      workflowId: execution.workflowId,
      agent: 'monitoring',
      level: 'info',
      eventType: 'ORCHESTRATION_START',
      message: `Multi-Agent Orchestrator engaged (LangGraph substrate: ${langGraphStatus}). Initializing pipeline for "${workflow.name}".`,
      metadata: { langGraph: langGraphStatus, nodeCount: (workflow.nodes || []).length },
    });

    // Step 1: PLANNER AGENT
    await monitoringAgent.emitEvent({
      executionId,
      workflowId: execution.workflowId,
      agent: 'planner',
      level: 'info',
      eventType: 'PLANNING_START',
      message: 'Planner Agent analyzing graph topology and building DAG execution sequence...',
    });

    const planResult = await plannerAgent.plan(workflow);

    if (!planResult.success) {
      await Execution.findByIdAndUpdate(executionId, {
        status: 'FAILED',
        error: { message: planResult.error },
        duration: Date.now() - startTime,
        completedAt: new Date(),
      });
      await monitoringAgent.emitEvent({
        executionId,
        workflowId: execution.workflowId,
        agent: 'planner',
        level: 'error',
        eventType: 'PLANNING_FAILED',
        message: planResult.error,
      });
      emitToExecution(executionId, 'execution:status', { status: 'FAILED', error: planResult.error });
      return;
    }

    // Persist Planner Memory
    await AgentMemory.create({
      workflowId: execution.workflowId,
      executionId,
      agent: 'planner',
      memoryKey: 'execution_plan',
      memoryValue: { steps: planResult.steps, confidence: planResult.confidence },
      confidence: planResult.confidence,
    });

    await monitoringAgent.emitEvent({
      executionId,
      workflowId: execution.workflowId,
      agent: 'planner',
      level: 'success',
      eventType: 'PLAN_GENERATED',
      message: planResult.planSummary,
      metadata: { steps: planResult.steps, confidence: planResult.confidence },
    });

    // Step 2: Sequential Node Execution via Agents
    const runtimeContext = {
      inputs: execution.inputs || {},
      outputs: {},
    };

    const nodesToRun = planResult.executionOrder;

    for (let i = 0; i < nodesToRun.length; i++) {
      const node = nodesToRun[i];
      const nodeLabel = node.data?.label || node.id;

      // Check Pause / Cancel signals
      const controlState = this.activeExecutions.get(String(executionId));
      if (controlState === 'CANCELLED') {
        await Execution.findByIdAndUpdate(executionId, {
          status: 'CANCELLED',
          completedAt: new Date(),
          duration: Date.now() - startTime,
        });
        await monitoringAgent.emitEvent({
          executionId,
          workflowId: execution.workflowId,
          nodeId: node.id,
          agent: 'monitoring',
          level: 'warning',
          eventType: 'EXECUTION_CANCELLED',
          message: `Execution terminated by operator before node "${nodeLabel}".`,
        });
        emitToExecution(executionId, 'execution:status', { status: 'CANCELLED' });
        return;
      }

      if (controlState === 'PAUSED') {
        await Execution.findByIdAndUpdate(executionId, {
          status: 'PAUSED',
          currentNode: node.id,
          outputs: runtimeContext.outputs,
        });
        await monitoringAgent.emitEvent({
          executionId,
          workflowId: execution.workflowId,
          nodeId: node.id,
          agent: 'monitoring',
          level: 'warning',
          eventType: 'EXECUTION_PAUSED',
          message: `Execution paused at node "${nodeLabel}". Awaiting operator resume command.`,
        });
        emitToExecution(executionId, 'execution:status', { status: 'PAUSED' });
        return;
      }

      await Execution.findByIdAndUpdate(executionId, {
        currentNode: node.id,
      });
      emitToExecution(executionId, 'execution:node_start', { nodeId: node.id, nodeLabel });

      // Execution Agent Attempt Loop (with Recovery support)
      let nodeSucceeded = false;
      let currentRetries = 0;
      const maxRetries = 2;
      let nodeOutput = null;

      while (!nodeSucceeded && currentRetries <= maxRetries) {
        try {
          await monitoringAgent.emitEvent({
            executionId,
            workflowId: execution.workflowId,
            nodeId: node.id,
            agent: 'execution',
            level: 'info',
            eventType: 'NODE_START',
            message: `Execution Agent running node: "${nodeLabel}" (${node.data?.category || node.type} / ${node.data?.provider || 'core'})`,
            metadata: { nodeId: node.id, attempt: currentRetries + 1 },
          });

          // Run Node via Execution Agent
          nodeOutput = await executionAgent.executeNode(node, runtimeContext, userId);

          // Step 3: VALIDATION AGENT
          const validationResult = validationAgent.validateNodeOutput(node, nodeOutput);
          if (!validationResult.valid) {
            throw new Error(`Validation Failed: ${validationResult.error}`);
          }

          await monitoringAgent.emitEvent({
            executionId,
            workflowId: execution.workflowId,
            nodeId: node.id,
            agent: 'validation',
            level: 'success',
            eventType: 'VALIDATION_PASSED',
            message: `Validation Agent: Passed schema check for node "${nodeLabel}".`,
            metadata: { score: validationResult.score },
          });

          // Save outputs to context
          runtimeContext.outputs[node.id] = {
            output: nodeOutput,
            timestamp: new Date().toISOString(),
          };

          await monitoringAgent.emitEvent({
            executionId,
            workflowId: execution.workflowId,
            nodeId: node.id,
            agent: 'execution',
            level: 'success',
            eventType: 'NODE_SUCCESS',
            message: `Node "${nodeLabel}" completed successfully.`,
            metadata: { output: nodeOutput },
          });

          nodeSucceeded = true;
          emitToExecution(executionId, 'execution:node_complete', { nodeId: node.id, output: nodeOutput });
        } catch (nodeError) {
          // Step 4: RECOVERY AGENT
          await monitoringAgent.emitEvent({
            executionId,
            workflowId: execution.workflowId,
            nodeId: node.id,
            agent: 'recovery',
            level: 'warning',
            eventType: 'RECOVERY_TRIGGERED',
            message: `Recovery Agent analyzing failure on node "${nodeLabel}": ${nodeError.message}`,
          });

          const recoveryResult = await recoveryAgent.handleRecovery(node, nodeError, currentRetries, maxRetries);

          if (recoveryResult.decision === 'retry_with_backoff') {
            await monitoringAgent.emitEvent({
              executionId,
              workflowId: execution.workflowId,
              nodeId: node.id,
              agent: 'recovery',
              level: 'warning',
              eventType: 'RETRY_SCHEDULED',
              message: recoveryResult.message,
              metadata: { delayMs: recoveryResult.delayMs, nextRetry: recoveryResult.nextRetryCount },
            });
            await new Promise((r) => setTimeout(r, recoveryResult.delayMs));
            currentRetries = recoveryResult.nextRetryCount;
          } else {
            // Escalation
            await monitoringAgent.emitEvent({
              executionId,
              workflowId: execution.workflowId,
              nodeId: node.id,
              agent: 'recovery',
              level: 'error',
              eventType: 'ESCALATION',
              message: recoveryResult.message,
              metadata: recoveryResult.escalationPayload,
            });

            await Execution.findByIdAndUpdate(executionId, {
              status: 'FAILED',
              error: {
                message: nodeError.message,
                nodeId: node.id,
                classification: recoveryResult.classification,
              },
              outputs: runtimeContext.outputs,
              duration: Date.now() - startTime,
              completedAt: new Date(),
            });

            await notificationService.createNotification({
              owner: userId,
              workflowId: execution.workflowId,
              executionId,
              type: 'failure',
              title: `Workflow Execution Failed: ${workflow.name}`,
              message: `Node "${nodeLabel}" encountered error: ${nodeError.message} (${recoveryResult.classification})`,
            });

            emitToExecution(executionId, 'execution:status', {
              status: 'FAILED',
              error: nodeError.message,
              nodeId: node.id,
            });
            return;
          }
        }
      }
    }

    // Step 5: Successful Completion
    const totalDuration = Date.now() - startTime;
    await Execution.findByIdAndUpdate(executionId, {
      status: 'COMPLETED',
      outputs: runtimeContext.outputs,
      duration: totalDuration,
      completedAt: new Date(),
    });

    // Update workflow stats
    const currentWf = await Workflow.findById(execution.workflowId);
    if (currentWf) {
      await Workflow.findByIdAndUpdate(execution.workflowId, {
        executionCount: (currentWf.executionCount || 0) + 1,
        lastExecutionAt: new Date(),
      });
    }

    await monitoringAgent.emitEvent({
      executionId,
      workflowId: execution.workflowId,
      agent: 'monitoring',
      level: 'success',
      eventType: 'ORCHESTRATION_COMPLETE',
      message: `All ${nodesToRun.length} nodes successfully executed across agent chain in ${(totalDuration / 1000).toFixed(2)}s.`,
      metadata: { durationMs: totalDuration, nodesExecuted: nodesToRun.length },
    });

    await notificationService.createNotification({
      owner: userId,
      workflowId: execution.workflowId,
      executionId,
      type: 'success',
      title: `Workflow Completed: ${workflow.name}`,
      message: `Successfully executed ${nodesToRun.length} nodes in ${(totalDuration / 1000).toFixed(2)}s.`,
    });

    emitToExecution(executionId, 'execution:status', { status: 'COMPLETED', duration: totalDuration });
  }
}

module.exports = new MultiAgentOrchestrator();
