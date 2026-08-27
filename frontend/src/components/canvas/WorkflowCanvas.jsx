import React, { useCallback, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { nodeTypes } from './CustomNodes';
import { useWorkflowStore } from '../../store/workflowStore';

function CanvasInternal() {
  const reactFlowWrapper = useRef(null);
  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    setSelectedNode,
    addNode,
  } = useWorkflowStore();

  const onNodesChangeInternal = useCallback(
    (changes) => {
      // Apply React Flow node changes
      const updated = nodes.map((node) => {
        const change = changes.find((c) => c.id === node.id);
        if (!change) return node;

        if (change.type === 'position' && change.position) {
          return { ...node, position: change.position };
        }
        if (change.type === 'select') {
          return { ...node, selected: change.selected };
        }
        return node;
      });

      // Handle removals
      const removedIds = changes.filter((c) => c.type === 'remove').map((c) => c.id);
      const filtered = updated.filter((n) => !removedIds.includes(n.id));

      setNodes(filtered);
    },
    [nodes, setNodes]
  );

  const onEdgesChangeInternal = useCallback(
    (changes) => {
      const removedIds = changes.filter((c) => c.type === 'remove').map((c) => c.id);
      const filtered = edges.filter((e) => !removedIds.includes(e.id));
      setEdges(filtered);
    },
    [edges, setEdges]
  );

  const onConnectInternal = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        id: `e_${params.source}_${params.target}_${Date.now()}`,
        animated: true,
        style: { stroke: '#6366F1', strokeWidth: 2 },
      };
      setEdges(addEdge(newEdge, edges));
    },
    [edges, setEdges]
  );

  const onNodeClick = useCallback(
    (event, node) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const rawData = event.dataTransfer.getData('application/agentflow-node');
      if (!rawData) return;

      try {
        const nodeItem = JSON.parse(rawData);
        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
        const position = {
          x: event.clientX - reactFlowBounds.left - 100,
          y: event.clientY - reactFlowBounds.top - 40,
        };

        addNode({
          ...nodeItem,
          position,
        });
      } catch (e) {
        console.error('Failed to parse dropped node:', e);
      }
    },
    [addNode]
  );

  return (
    <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChangeInternal}
        onEdgesChange={onEdgesChangeInternal}
        onConnect={onConnectInternal}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{ animated: true, style: { stroke: '#6366F1', strokeWidth: 2 } }}
      >
        <Controls position="bottom-left" className="!bg-[#0F172A] !border-[#1E293B] !rounded-xl !overflow-hidden" />
        <MiniMap
          nodeColor={(n) => {
            if (n.type === 'trigger') return '#F59E0B';
            if (n.type === 'ai') return '#A855F7';
            if (n.type === 'logic') return '#14B8A6';
            return '#3B82F6';
          }}
          maskColor="rgba(9, 13, 22, 0.7)"
          className="!bg-[#0F172A] !border-[#1E293B]"
        />
        <Background color="#1E293B" gap={20} size={1} />
      </ReactFlow>
    </div>
  );
}

export default function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInternal />
    </ReactFlowProvider>
  );
}
