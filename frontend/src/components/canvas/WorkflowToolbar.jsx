import React from 'react';
import { Play, Save, Copy, Check, Sparkles, Layers, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useWorkflowStore } from '../../store/workflowStore';

export default function WorkflowToolbar({ onExecute, isExecuting }) {
  const { workflow, isDirty, isSaving, saveWorkflow, updateNodeData } = useWorkflowStore();

  const handleStatusToggle = () => {
    if (!workflow) return;
    const newStatus = workflow.status === 'active' ? 'draft' : 'active';
    saveWorkflow({ status: newStatus });
  };

  return (
    <div className="h-14 bg-[#0F172A]/90 backdrop-blur-md border-b border-[#1E293B] px-6 flex items-center justify-between z-10 select-none">
      {/* Left Details */}
      <div className="flex items-center gap-3">
        <Link
          href="/workflows"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
          title="Back to Workflows"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white tracking-tight truncate max-w-[260px]">
              {workflow?.name || 'Untitled Automation'}
            </h2>
            <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
              v{workflow?.version || 1}
            </span>
          </div>
        </div>

        <button
          onClick={handleStatusToggle}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all ${
            workflow?.status === 'active'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-slate-700/30 text-slate-400 border border-slate-700'
          }`}
        >
          {workflow?.status || 'draft'}
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Save Button */}
        <button
          onClick={() => saveWorkflow()}
          disabled={isSaving}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
            isDirty
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30 hover:bg-indigo-500'
              : 'bg-[#131D33] text-slate-300 border-[#1E293B] hover:border-slate-600'
          }`}
        >
          {isSaving ? (
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : isDirty ? (
            <Save className="w-3.5 h-3.5" />
          ) : (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span>{isSaving ? 'Saving...' : isDirty ? 'Save Graph' : 'Saved'}</span>
        </button>

        {/* Execute Run Button */}
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/25 flex items-center gap-1.5 transition-all"
        >
          {isExecuting ? (
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{isExecuting ? 'Orchestrating...' : 'Run Pipeline'}</span>
        </button>
      </div>
    </div>
  );
}
