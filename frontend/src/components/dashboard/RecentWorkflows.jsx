import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Play, ArrowRight, Layers, Clock, Sparkles } from 'lucide-react';
import api from '../../services/api';

export default function RecentWorkflows({ workflows = [], onTriggerExecution }) {
  const router = useRouter();

  return (
    <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 flex flex-col justify-between shadow-xl">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Active Automations</h2>
              <p className="text-xs text-slate-400">Recently updated workflow graphs</p>
            </div>
          </div>

          <Link
            href="/workflows"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {workflows.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <Sparkles className="w-10 h-10 text-indigo-400/50 mb-3" />
            <h4 className="text-sm font-medium text-slate-300">No workflows created yet</h4>
            <p className="text-xs text-slate-400 max-w-sm mt-1 mb-4">
              Describe your automation in plain English to generate a complete visual workflow in seconds.
            </p>
            <Link
              href="/workflows/builder"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
            >
              Launch AI Builder
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {workflows.map((wf) => {
              const id = wf._id || wf.id;
              return (
                <div
                  key={id}
                  className="p-4 rounded-xl bg-[#131D33]/60 border border-[#1E293B] hover:border-indigo-500/30 transition-all flex items-center justify-between group"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/workflows/${id}`}
                        className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors truncate"
                      >
                        {wf.name}
                      </Link>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          wf.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-700/40 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {wf.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 truncate">{wf.description || 'No description provided'}</p>
                    
                    <div className="flex items-center gap-4 mt-2.5 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Layers className="w-3 h-3 text-slate-400" />
                        <span>{(wf.nodes || []).length} nodes</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>v{wf.version || 1}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onTriggerExecution?.(id)}
                      className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center gap-1 text-xs font-semibold"
                      title="Execute Workflow"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Run</span>
                    </button>
                    <Link
                      href={`/workflows/${id}`}
                      className="p-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
                      title="Open in Canvas"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
