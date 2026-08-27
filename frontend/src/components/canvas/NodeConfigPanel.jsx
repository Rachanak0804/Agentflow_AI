import React from 'react';
import { X, Trash2, HelpCircle, Code, Save } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

export default function NodeConfigPanel() {
  const { selectedNode, updateNodeData, updateNodeConfig, removeNode, setSelectedNode } = useWorkflowStore();

  if (!selectedNode) return null;

  const nodeData = selectedNode.data || {};
  const config = nodeData.config || {};
  const category = nodeData.category || selectedNode.type;
  const provider = nodeData.provider;
  const action = nodeData.action;

  const handleLabelChange = (e) => {
    updateNodeData(selectedNode.id, { label: e.target.value });
  };

  const handleConfigChange = (key, value) => {
    updateNodeConfig(selectedNode.id, { [key]: value });
  };

  return (
    <div className="w-80 bg-[#090D16] border-l border-[#1E293B] flex flex-col h-full overflow-y-auto p-5 select-none z-10 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            {category} Node
          </span>
          <h3 className="text-sm font-semibold text-white mt-1.5 truncate max-w-[190px]">
            {nodeData.label || 'Node Configuration'}
          </h3>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#131D33] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Form Fields */}
      <div className="py-4 space-y-4 flex-1">
        {/* Node Name */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Step Name</label>
          <input
            type="text"
            value={nodeData.label || ''}
            onChange={handleLabelChange}
            className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
            placeholder="e.g. Dispatch Alert to Slack"
          />
        </div>

        {/* Dynamic Provider Config Forms */}
        {provider === 'gmail' && action === 'send_email' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Recipient Email (To)</label>
              <input
                type="text"
                value={config.to || ''}
                onChange={(e) => handleConfigChange('to', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500"
                placeholder="customer@domain.com or {{input.email}}"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Subject</label>
              <input
                type="text"
                value={config.subject || ''}
                onChange={(e) => handleConfigChange('subject', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500"
                placeholder="Automated notification"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Body</label>
              <textarea
                rows={4}
                value={config.body || ''}
                onChange={(e) => handleConfigChange('body', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono resize-none"
                placeholder="Hello {{input.name}}, your request has been processed."
              />
            </div>
          </>
        )}

        {provider === 'gmail' && action === 'read_emails' && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Search Query Filter</label>
            <input
              type="text"
              value={config.query || ''}
              onChange={(e) => handleConfigChange('query', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              placeholder="is:unread label:support"
            />
          </div>
        )}

        {provider === 'slack' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Channel</label>
              <input
                type="text"
                value={config.channel || ''}
                onChange={(e) => handleConfigChange('channel', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500"
                placeholder="#operations or #alerts"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Message Text</label>
              <textarea
                rows={4}
                value={config.text || ''}
                onChange={(e) => handleConfigChange('text', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono resize-none"
                placeholder="🚨 Alert: {{node_ai.output.summary}}"
              />
            </div>
          </>
        )}

        {provider === 'discord' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Channel ID / Webhook URL</label>
              <input
                type="text"
                value={config.channelId || config.webhookUrl || ''}
                onChange={(e) => handleConfigChange('channelId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="Channel ID or https://discord.com/api/webhooks/..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Message Content</label>
              <textarea
                rows={4}
                value={config.content || ''}
                onChange={(e) => handleConfigChange('content', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono resize-none"
                placeholder="⚠️ DevOps Incident Report: {{node_ai.output.summary}}"
              />
            </div>
          </>
        )}

        {provider === 'google-sheets' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Spreadsheet ID</label>
              <input
                type="text"
                value={config.spreadsheetId || ''}
                onChange={(e) => handleConfigChange('spreadsheetId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Sheet Range</label>
              <input
                type="text"
                value={config.range || ''}
                onChange={(e) => handleConfigChange('range', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="Sheet1!A:E"
              />
            </div>
          </>
        )}

        {(category === 'ai' || provider === 'llm') && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Agent Prompt Template</label>
            <textarea
              rows={5}
              value={config.promptTemplate || config.prompt || ''}
              onChange={(e) => handleConfigChange('promptTemplate', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono resize-none"
              placeholder="Analyze the email snippet and extract sentiment, urgency, and core topic."
            />
          </div>
        )}

        {category === 'logic' && action === 'delay' && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Delay Duration (Milliseconds)</label>
            <input
              type="number"
              value={config.delayMs || 1000}
              onChange={(e) => handleConfigChange('delayMs', parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
        )}

        {/* Dynamic Variable Helper Box */}
        <div className="p-3 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold mb-1.5">
            <Code className="w-3.5 h-3.5 text-indigo-400" />
            <span>Dynamic Variables</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Use <code className="text-indigo-400 font-mono">{'{{nodeId.output.field}}'}</code> or{' '}
            <code className="text-indigo-400 font-mono">{'{{timestamp}}'}</code> in any text input.
          </p>
        </div>
      </div>

      {/* Delete Action Footer */}
      <div className="pt-4 border-t border-[#1E293B]">
        <button
          onClick={() => removeNode(selectedNode.id)}
          className="w-full py-2.5 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all text-xs font-semibold flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete Node from Canvas</span>
        </button>
      </div>
    </div>
  );
}
