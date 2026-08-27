import { create } from 'zustand';
import api from '../services/api';
import { getSocket, joinExecutionRoom, leaveExecutionRoom } from '../services/socket';

export const useExecutionStore = create((set, get) => ({
  activeExecution: null,
  logs: [],
  currentNodeId: null,
  status: 'PENDING',
  isLoading: false,
  error: null,

  fetchExecution: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const [execRes, timelineRes] = await Promise.all([
        api.get(`/executions/${id}`),
        api.get(`/executions/${id}/timeline`),
      ]);

      const exec = execRes.data.data.execution;
      const logs = timelineRes.data.data.logs || [];

      set({
        activeExecution: exec,
        logs,
        currentNodeId: exec.currentNode,
        status: exec.status,
        isLoading: false,
      });

      return { execution: exec, logs };
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to fetch execution';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  subscribeToExecution: (executionId) => {
    const socket = getSocket();
    if (!socket || !executionId) return;

    joinExecutionRoom(executionId);

    const handleLog = (logEntry) => {
      set((state) => ({
        logs: [...state.logs, logEntry],
      }));
    };

    const handleStatus = (data) => {
      set((state) => ({
        status: data.status,
        activeExecution: state.activeExecution ? { ...state.activeExecution, status: data.status, duration: data.duration } : null,
      }));
    };

    const handleNodeStart = (data) => {
      set({ currentNodeId: data.nodeId });
    };

    const handleNodeComplete = (data) => {
      // Node completed
    };

    socket.on('execution:log', handleLog);
    socket.on('execution:status', handleStatus);
    socket.on('execution:node_start', handleNodeStart);
    socket.on('execution:node_complete', handleNodeComplete);

    return () => {
      socket.off('execution:log', handleLog);
      socket.off('execution:status', handleStatus);
      socket.off('execution:node_start', handleNodeStart);
      socket.off('execution:node_complete', handleNodeComplete);
      leaveExecutionRoom(executionId);
    };
  },

  pause: async (id) => {
    try {
      await api.post(`/executions/${id}/pause`);
      set({ status: 'PAUSED' });
    } catch (err) {
      console.error('Pause failed:', err);
    }
  },

  resume: async (id) => {
    try {
      await api.post(`/executions/${id}/resume`);
      set({ status: 'RUNNING' });
    } catch (err) {
      console.error('Resume failed:', err);
    }
  },

  cancel: async (id) => {
    try {
      await api.post(`/executions/${id}/cancel`);
      set({ status: 'CANCELLED' });
    } catch (err) {
      console.error('Cancel failed:', err);
    }
  },

  reset: () => {
    set({
      activeExecution: null,
      logs: [],
      currentNodeId: null,
      status: 'PENDING',
      error: null,
    });
  },
}));
