import React from 'react';
import { Compass, Play, CheckCircle, ShieldAlert, Activity, Bot } from 'lucide-react';

const agentConfig = {
  planner: {
    label: 'Planner',
    icon: Compass,
    color: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  },
  execution: {
    label: 'Execution',
    icon: Play,
    color: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
  validation: {
    label: 'Validation',
    icon: CheckCircle,
    color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  recovery: {
    label: 'Recovery',
    icon: ShieldAlert,
    color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  monitoring: {
    label: 'Monitoring',
    icon: Activity,
    color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  },
  orchestrator: {
    label: 'Orchestrator',
    icon: Bot,
    color: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  },
};

export default function AgentBadge({ agent = 'orchestrator' }) {
  const config = agentConfig[agent] || agentConfig.orchestrator;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      <span>{config.label} Agent</span>
    </span>
  );
}
