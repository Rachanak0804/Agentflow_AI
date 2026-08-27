import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppShell from '../../components/layout/AppShell';
import WorkflowToolbar from '../../components/canvas/WorkflowToolbar';
import WorkflowCanvas from '../../components/canvas/WorkflowCanvas';
import NodePalette from '../../components/canvas/NodePalette';
import NodeConfigPanel from '../../components/canvas/NodeConfigPanel';
import { useWorkflowStore } from '../../store/workflowStore';
import api from '../../services/api';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;
  const { fetchWorkflow, workflow, isLoading, error } = useWorkflowStore();
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchWorkflow(id);
    }
  }, [id]);

  const handleExecute = async () => {
    if (!id || isExecuting) return;
    setIsExecuting(true);
    try {
      const res = await api.post(`/workflows/${id}/execute`, {});
      const executionId = res.data.data.execution._id || res.data.data.execution.id;
      router.push(`/executions/${executionId}`);
    } catch (e) {
      console.error('Execution trigger failed:', e);
      setIsExecuting(false);
    }
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="h-[750px] flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-3" />
          <p className="text-xs text-slate-400">Loading visual workflow graph...</p>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className="p-8 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm max-w-lg mx-auto text-center mt-12">
          {error}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="h-[calc(100vh-6.5rem)] rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden flex flex-col shadow-2xl">
        <WorkflowToolbar onExecute={handleExecute} isExecuting={isExecuting} />
        <div className="flex-1 flex overflow-hidden relative">
          <NodePalette />
          <WorkflowCanvas />
          <NodeConfigPanel />
        </div>
      </div>
    </AppShell>
  );
}
