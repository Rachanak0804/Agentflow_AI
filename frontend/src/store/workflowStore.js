import { create } from 'zustand';
import api from '../services/api';

export const useWorkflowStore = create((set, get) => ({
  workflow: null,
  nodes: [],
  edges: [],
  selectedNode: null,
  isDirty: false,
  isLoading: false,
  isSaving: false,
  isGenerating: false,
  error: null,

  setNodes: (nodes) => set({ nodes, isDirty: true }),
  setEdges: (edges) => set({ edges, isDirty: true }),

  setSelectedNode: (node) => set({ selectedNode: node }),

  fetchWorkflow: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get(`/workflows/${id}`);
      const wf = res.data.data.workflow;
      set({
        workflow: wf,
        nodes: wf.nodes || [],
        edges: wf.edges || [],
        selectedNode: null,
        isDirty: false,
        isLoading: false,
      });
      return wf;
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to load workflow';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  addNode: ({ category, provider, action, label, position, defaultProps = {} }) => {
    const id = `node_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newNode = {
      id,
      type: category, // trigger | action | ai | logic
      position: position || { x: 300, y: 200 },
      data: {
        label: label || `${provider || category} step`,
        category,
        provider,
        action,
        config: { ...defaultProps },
      },
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      selectedNode: newNode,
      isDirty: true,
    }));
  },

  updateNodeData: (nodeId, updatedData) => {
    set((state) => {
      const newNodes = state.nodes.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...n.data,
              ...updatedData,
            },
          };
        }
        return n;
      });

      const updatedSelected = state.selectedNode?.id === nodeId
        ? { ...state.selectedNode, data: { ...state.selectedNode.data, ...updatedData } }
        : state.selectedNode;

      return {
        nodes: newNodes,
        selectedNode: updatedSelected,
        isDirty: true,
      };
    });
  },

  updateNodeConfig: (nodeId, newConfig) => {
    set((state) => {
      const newNodes = state.nodes.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...n.data,
              config: {
                ...(n.data.config || {}),
                ...newConfig,
              },
            },
          };
        }
        return n;
      });

      const updatedSelected = state.selectedNode?.id === nodeId
        ? {
            ...state.selectedNode,
            data: {
              ...state.selectedNode.data,
              config: {
                ...(state.selectedNode.data.config || {}),
                ...newConfig,
              },
            },
          }
        : state.selectedNode;

      return {
        nodes: newNodes,
        selectedNode: updatedSelected,
        isDirty: true,
      };
    });
  },

  removeNode: (nodeId) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNode: state.selectedNode?.id === nodeId ? null : state.selectedNode,
      isDirty: true,
    }));
  },

  saveWorkflow: async (additionalData = {}) => {
    const { workflow, nodes, edges } = get();
    if (!workflow) return;

    set({ isSaving: true, error: null });
    try {
      const payload = {
        name: workflow.name,
        description: workflow.description,
        status: workflow.status,
        tags: workflow.tags,
        trigger: workflow.trigger,
        nodes,
        edges,
        ...additionalData,
      };

      const res = await api.put(`/workflows/${workflow._id || workflow.id}`, payload);
      const updated = res.data.data.workflow;

      set({
        workflow: updated,
        nodes: updated.nodes || [],
        edges: updated.edges || [],
        isDirty: false,
        isSaving: false,
      });
      return updated;
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to save workflow';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  generateFromPrompt: async (prompt) => {
    set({ isGenerating: true, error: null });
    try {
      const res = await api.post('/workflows/generate', { prompt });
      const generated = res.data.data.workflow;

      set({
        workflow: {
          name: generated.name,
          description: generated.description,
          tags: generated.tags || ['AI Generated'],
          status: 'draft',
        },
        nodes: generated.nodes || [],
        edges: generated.edges || [],
        selectedNode: null,
        isDirty: true,
        isGenerating: false,
      });

      return generated;
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'AI generation failed';
      set({ isGenerating: false, error: message });
      throw err;
    }
  },
}));
