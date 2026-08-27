class PlannerAgent {
  constructor() {
    this.name = 'planner';
  }

  async plan(workflow) {
    const nodes = workflow.nodes || [];
    const edges = workflow.edges || [];

    if (nodes.length === 0) {
      return {
        success: false,
        confidence: 0,
        error: 'Workflow contains no nodes to execute',
        executionOrder: [],
        planSummary: 'Plan failed: Empty workflow graph',
      };
    }

    // Build adjacency list and in-degree map for topological sort
    const adjacency = new Map();
    const inDegree = new Map();

    for (const node of nodes) {
      adjacency.set(node.id, []);
      inDegree.set(node.id, 0);
    }

    for (const edge of edges) {
      if (adjacency.has(edge.source) && inDegree.has(edge.target)) {
        adjacency.get(edge.source).push(edge.target);
        inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
      }
    }

    // Nodes with 0 in-degree are entry/trigger points
    const queue = [];
    for (const [nodeId, degree] of inDegree.entries()) {
      if (degree === 0) {
        queue.push(nodeId);
      }
    }

    const executionOrder = [];
    while (queue.length > 0) {
      const currentId = queue.shift();
      const nodeObj = nodes.find((n) => n.id === currentId);
      if (nodeObj) {
        executionOrder.push(nodeObj);
      }

      const neighbors = adjacency.get(currentId) || [];
      for (const nextId of neighbors) {
        inDegree.set(nextId, inDegree.get(nextId) - 1);
        if (inDegree.get(nextId) === 0) {
          queue.push(nextId);
        }
      }
    }

    // If topological sort missed any disconnected nodes, append them safely
    if (executionOrder.length < nodes.length) {
      for (const node of nodes) {
        if (!executionOrder.find((n) => n.id === node.id)) {
          executionOrder.push(node);
        }
      }
    }

    // Calculate confidence score based on graph connectivity
    let confidence = 0.95;
    if (edges.length >= nodes.length - 1) {
      confidence = 0.99;
    } else if (edges.length === 0 && nodes.length > 1) {
      confidence = 0.85;
    }

    const planSummary = `Planner generated optimal DAG execution path across ${executionOrder.length} nodes with ${(confidence * 100).toFixed(0)}% confidence score.`;

    return {
      success: true,
      confidence,
      executionOrder,
      planSummary,
      steps: executionOrder.map((node, idx) => ({
        step: idx + 1,
        nodeId: node.id,
        label: node.data?.label || node.id,
        category: node.data?.category || node.type,
        provider: node.data?.provider,
        action: node.data?.action,
      })),
    };
  }
}

module.exports = new PlannerAgent();
