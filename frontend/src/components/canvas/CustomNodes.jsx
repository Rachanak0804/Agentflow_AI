import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Zap,
  Mail,
  MessageSquare,
  Sparkles,
  Bot,
  Split,
  Table,
  Clock,
  CheckCircle2,
  AlertCircle,
  Hash,
  Send,
} from 'lucide-react';

const getProviderIcon = (provider, category) => {
  switch (provider) {
    case 'gmail':
      return <Mail className="w-4 h-4 text-rose-400" />;
    case 'slack':
      return <Hash className="w-4 h-4 text-emerald-400" />;
    case 'discord':
      return <MessageSquare className="w-4 h-4 text-indigo-400" />;
    case 'google-sheets':
      return <Table className="w-4 h-4 text-green-400" />;
    case 'llm':
      return <Sparkles className="w-4 h-4 text-purple-400" />;
    default:
      if (category === 'trigger') return <Zap className="w-4 h-4 text-amber-400" />;
      if (category === 'ai') return <Bot className="w-4 h-4 text-purple-400" />;
      if (category === 'logic') return <Split className="w-4 h-4 text-teal-400" />;
      return <Send className="w-4 h-4 text-blue-400" />;
  }
};

const BaseCustomNode = ({ data, selected, categoryColor, categoryLabel }) => {
  const { label, provider, action, isExecuting, hasError } = data || {};

  return (
    <div
      className={`min-w-[220px] max-w-[280px] rounded-2xl bg-[#0F172A] border-2 shadow-2xl transition-all ${
        isExecuting
          ? 'border-indigo-400 ring-4 ring-indigo-500/30 animate-pulse'
          : hasError
          ? 'border-rose-500 ring-2 ring-rose-500/20'
          : selected
          ? 'border-indigo-500 shadow-indigo-500/20'
          : 'border-[#1E293B] hover:border-slate-600'
      }`}
    >
      {/* Node Header */}
      <div className="p-3 border-b border-[#1E293B] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#131D33] border border-[#1E293B]">
            {getProviderIcon(provider, data.category)}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
              {provider || categoryLabel}
            </span>
          </div>
        </div>

        {action && (
          <span className="text-[10px] font-mono text-slate-400 truncate max-w-[90px]">
            {action}
          </span>
        )}
      </div>

      {/* Node Body */}
      <div className="p-3.5">
        <h4 className="text-xs font-semibold text-white truncate">{label || 'Step Node'}</h4>
        {data.config && Object.keys(data.config).length > 0 && (
          <p className="text-[10px] font-mono text-slate-400 mt-1 truncate">
            {Object.entries(data.config)[0]?.[0]}: {String(Object.entries(data.config)[0]?.[1]).slice(0, 24)}...
          </p>
        )}
      </div>
    </div>
  );
};

export const TriggerNode = memo(({ data, selected }) => (
  <div className="relative">
    <BaseCustomNode
      data={{ ...data, category: 'trigger' }}
      selected={selected}
      categoryColor="amber"
      categoryLabel="Trigger"
    />
    <Handle
      type="source"
      position={Position.Right}
      className="!w-3 !h-3 !bg-amber-400 !border-2 !border-[#090D16]"
    />
  </div>
));

export const ActionNode = memo(({ data, selected }) => (
  <div className="relative">
    <Handle
      type="target"
      position={Position.Left}
      className="!w-3 !h-3 !bg-blue-400 !border-2 !border-[#090D16]"
    />
    <BaseCustomNode
      data={{ ...data, category: 'action' }}
      selected={selected}
      categoryColor="blue"
      categoryLabel="Action"
    />
    <Handle
      type="source"
      position={Position.Right}
      className="!w-3 !h-3 !bg-blue-400 !border-2 !border-[#090D16]"
    />
  </div>
));

export const AINode = memo(({ data, selected }) => (
  <div className="relative">
    <Handle
      type="target"
      position={Position.Left}
      className="!w-3 !h-3 !bg-purple-400 !border-2 !border-[#090D16]"
    />
    <BaseCustomNode
      data={{ ...data, category: 'ai' }}
      selected={selected}
      categoryColor="purple"
      categoryLabel="AI Agent"
    />
    <Handle
      type="source"
      position={Position.Right}
      className="!w-3 !h-3 !bg-purple-400 !border-2 !border-[#090D16]"
    />
  </div>
));

export const LogicNode = memo(({ data, selected }) => (
  <div className="relative">
    <Handle
      type="target"
      position={Position.Left}
      className="!w-3 !h-3 !bg-teal-400 !border-2 !border-[#090D16]"
    />
    <BaseCustomNode
      data={{ ...data, category: 'logic' }}
      selected={selected}
      categoryColor="teal"
      categoryLabel="Logic"
    />
    <Handle
      type="source"
      position={Position.Right}
      className="!w-3 !h-3 !bg-teal-400 !border-2 !border-[#090D16]"
    />
  </div>
));

export const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  ai: AINode,
  logic: LogicNode,
};
