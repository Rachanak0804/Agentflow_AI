import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  Code,
  Layers,
  Sparkles,
} from 'lucide-react';
import AgentBadge from './AgentBadge';

export default function ExecutionTimeline({ logs = [], activeNodeId = null }) {
  const [expandedLogIds, setExpandedLogIds] = useState(new Set());

  const toggleExpand = (id) => {
    setExpandedLogIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getLevelIcon = (level) => {
    switch (level) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-amber-400" />;
      default:
        return <Clock className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {logs.length === 0 ? (
        <div className="p-12 text-center text-slate-500 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
          <Clock className="w-10 h-10 mx-auto mb-3 text-slate-600 animate-pulse" />
          <p className="text-sm font-medium text-slate-400">Awaiting agent orchestration telemetry...</p>
          <p className="text-xs text-slate-500 mt-1">Timeline steps will stream live as agents process nodes.</p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-[#1E293B] space-y-4">
          {logs.map((log, index) => {
            const id = log._id || log.id || String(index);
            const isExpanded = expandedLogIds.has(id);
            const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0;
            const isCurrent = activeNodeId && log.nodeId === activeNodeId;

            return (
              <div key={id} className="relative group">
                {/* Node Milestone Bullet */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#090D16] border-2 border-indigo-500 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                </div>

                {/* Log Entry Box */}
                <div
                  className={`p-4 rounded-2xl bg-[#0F172A] border transition-all ${
                    isCurrent
                      ? 'border-indigo-500/80 shadow-lg shadow-indigo-500/15 ring-2 ring-indigo-500/20'
                      : log.level === 'error'
                      ? 'border-rose-500/40 bg-rose-950/10'
                      : 'border-[#1E293B] hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <AgentBadge agent={log.agent} />
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#131D33] text-slate-400 border border-[#1E293B]">
                        {log.eventType}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {getLevelIcon(log.level)}
                      <span>
                        {new Date(log.timestamp || log.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 font-mono leading-relaxed">{log.message}</p>

                  {/* Metadata / Output Inspection */}
                  {hasMetadata && (
                    <div className="mt-3 pt-2.5 border-t border-[#1E293B]/80">
                      <button
                        onClick={() => toggleExpand(id)}
                        className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                      >
                        {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        <span>{isExpanded ? 'Hide Payload Details' : 'Inspect Agent Payload & Output'}</span>
                      </button>

                      {isExpanded && (
                        <div className="mt-2 p-3 rounded-xl bg-[#090D16] border border-[#1E293B] overflow-x-auto max-h-60">
                          <pre className="text-[11px] font-mono text-indigo-300 leading-relaxed">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
