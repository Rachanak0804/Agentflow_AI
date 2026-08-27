import React from 'react';
import { Workflow, Zap, CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

export default function MetricGrid({ metrics = {} }) {
  const {
    totalWorkflows = 0,
    activeWorkflows = 0,
    totalExecutions = 0,
    successRate = 100,
    avgDurationMs = 0,
  } = metrics;

  const cards = [
    {
      title: 'Total Automations',
      value: totalWorkflows,
      subtext: `${activeWorkflows} currently active in production`,
      icon: Workflow,
      color: 'from-indigo-500 to-blue-600',
      textColor: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      title: 'Active Workflows',
      value: activeWorkflows,
      subtext: 'Auto-scheduled & webhook triggers',
      icon: Zap,
      color: 'from-purple-500 to-indigo-600',
      textColor: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/20',
    },
    {
      title: 'Pipeline Executions',
      value: totalExecutions,
      subtext: 'Across all agent orchestration chains',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-600',
      textColor: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      title: 'Agent Success Rate',
      value: `${successRate}%`,
      subtext: 'Validation & recovery verified',
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-600',
      textColor: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Avg Execution Latency',
      value: avgDurationMs > 1000 ? `${(avgDurationMs / 1000).toFixed(2)}s` : `${avgDurationMs}ms`,
      subtext: 'End-to-end multi-agent resolution',
      icon: Clock,
      color: 'from-amber-500 to-orange-600',
      textColor: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] transition-all relative overflow-hidden group shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl border ${card.bgColor} ${card.textColor}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <h3 className="text-2xl font-bold text-white tracking-tight">{card.value}</h3>
              <p className="text-xs text-slate-400 mt-1">{card.subtext}</p>
            </div>

            {/* Glowing Accent */}
            <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/15 transition-all" />
          </div>
        );
      })}
    </div>
  );
}
