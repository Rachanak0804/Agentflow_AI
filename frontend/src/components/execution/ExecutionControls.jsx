import React from 'react';
import { Play, Pause, XCircle, RotateCcw, Activity } from 'lucide-react';
import { useExecutionStore } from '../../store/executionStore';

const statusConfig = {
  PENDING: { label: 'Queued', color: 'bg-slate-700 text-slate-300 border-slate-600' },
  RUNNING: { label: 'Running', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40 animate-pulse' },
  COMPLETED: { label: 'Completed', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  FAILED: { label: 'Failed', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  PAUSED: { label: 'Paused', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  CANCELLED: { label: 'Cancelled', color: 'bg-slate-700/40 text-slate-400 border-slate-700' },
  RETRYING: { label: 'Retrying', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30 animate-pulse' },
};

export default function ExecutionControls({ executionId, onRerun }) {
  const { status, pause, resume, cancel } = useExecutionStore();
  const currentStatus = status || 'PENDING';
  const config = statusConfig[currentStatus] || statusConfig.PENDING;

  return (
    <div className="flex items-center gap-3">
      {/* Status Pill */}
      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${config.color} flex items-center gap-1.5`}>
        {currentStatus === 'RUNNING' && <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />}
        <span>{config.label}</span>
      </span>

      {/* Pause Button */}
      {currentStatus === 'RUNNING' && (
        <button
          onClick={() => pause(executionId)}
          className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 transition-all text-xs font-semibold flex items-center gap-1.5"
        >
          <Pause className="w-3.5 h-3.5" />
          <span>Pause</span>
        </button>
      )}

      {/* Resume Button */}
      {currentStatus === 'PAUSED' && (
        <button
          onClick={() => resume(executionId)}
          className="px-3 py-1.5 rounded-xl bg-indigo-600 border border-indigo-500 text-white hover:bg-indigo-500 transition-all text-xs font-semibold flex items-center gap-1.5 shadow-md"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Resume</span>
        </button>
      )}

      {/* Cancel Button */}
      {(currentStatus === 'RUNNING' || currentStatus === 'PAUSED' || currentStatus === 'RETRYING') && (
        <button
          onClick={() => cancel(executionId)}
          className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 transition-all text-xs font-semibold flex items-center gap-1.5"
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
      )}

      {/* Re-run Button */}
      {onRerun && (currentStatus === 'COMPLETED' || currentStatus === 'FAILED' || currentStatus === 'CANCELLED') && (
        <button
          onClick={onRerun}
          className="px-3.5 py-1.5 rounded-xl bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all text-xs font-semibold flex items-center gap-1.5 shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Re-run</span>
        </button>
      )}
    </div>
  );
}
