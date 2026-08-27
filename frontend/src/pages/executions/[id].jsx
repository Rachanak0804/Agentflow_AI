import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { ArrowLeft, Clock, Layers, Sparkles, CheckCircle, AlertTriangle, Play, RefreshCw } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import ExecutionTimeline from '../../components/execution/ExecutionTimeline';
import ExecutionControls from '../../components/execution/ExecutionControls';
import { useExecutionStore } from '../../store/executionStore';
import api from '../../services/api';

export default function ExecutionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const {
    activeExecution,
    logs,
    currentNodeId,
    status,
    isLoading,
    error,
    fetchExecution,
    subscribeToExecution,
    reset,
  } = useExecutionStore();

  useEffect(() => {
    if (id) {
      fetchExecution(id);
      const unsub = subscribeToExecution(id);
      return () => {
        unsub?.();
        reset();
      };
    }
  }, [id]);

  const handleRerun = async () => {
    if (!activeExecution?.workflowId) return;
    try {
      const res = await api.post(`/workflows/${activeExecution.workflowId}/execute`, {});
      const newExecutionId = res.data.data.execution._id || res.data.data.execution.id;
      router.push(`/executions/${newExecutionId}`);
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading && !activeExecution) {
    return (
      <AppShell>
        <div className="py-24 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-3" />
          <p className="text-xs text-slate-400">Connecting to live execution stream...</p>
        </div>
      </AppShell>
    );
  }

  const durationText = activeExecution?.duration
    ? `${(activeExecution.duration / 1000).toFixed(2)}s`
    : status === 'RUNNING'
    ? 'In progress...'
    : '0s';

  return (
    <AppShell>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] shadow-xl">
          <div className="flex items-center gap-3">
            <Link
              href="/executions"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  {activeExecution?.workflowSnapshot?.name || 'Workflow Execution'}
                </h1>
                <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-[#131D33] border border-[#1E293B]">
                  ID: {String(id).slice(0, 8)}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-Agent Pipeline Telemetry & Observability Stream
              </p>
            </div>
          </div>

          <ExecutionControls executionId={id} onRerun={handleRerun} />
        </div>

        {/* Execution Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Execution Duration</span>
            <div className="mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span className="text-lg font-bold text-white font-mono">{durationText}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Workflow Graph</span>
            <div className="mt-1 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span className="text-lg font-bold text-white font-mono">
                {activeExecution?.workflowSnapshot?.nodes?.length || 0} Nodes
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Agent Events Logged</span>
            <div className="mt-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-lg font-bold text-white font-mono">{logs.length} Steps</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Recovery Retries</span>
            <div className="mt-1 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-lg font-bold text-white font-mono">
                {activeExecution?.retryCount || 0} Retries
              </span>
            </div>
          </div>
        </div>

        {/* Live Timeline Component */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1E293B]">
            <div>
              <h2 className="text-sm font-bold text-white">Live Multi-Agent Step Timeline</h2>
              <p className="text-xs text-slate-400">Streamed synchronously over WebSockets</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchExecution(id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#131D33] transition-colors"
                title="Sync Latest"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <ExecutionTimeline logs={logs} activeNodeId={currentNodeId} />
        </div>
      </div>
    </AppShell>
  );
}
