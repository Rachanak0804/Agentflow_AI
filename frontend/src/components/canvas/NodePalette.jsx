import React, { useState } from 'react';
import {
  Zap,
  Bot,
  Send,
  Split,
  Mail,
  Hash,
  MessageSquare,
  Table,
  Sparkles,
  Clock,
  Filter,
  ChevronDown,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const paletteSections = [
  {
    id: 'triggers',
    title: 'Triggers',
    icon: Zap,
    color: 'text-amber-400',
    items: [
      {
        category: 'trigger',
        provider: 'system',
        action: 'manual',
        label: 'Manual / On-Demand',
        description: 'Triggered by operator or API call',
        defaultProps: { description: 'Manual run' },
      },
      {
        category: 'trigger',
        provider: 'system',
        action: 'webhook',
        label: 'Webhook Ingest',
        description: 'Listens for external POST webhook events',
        defaultProps: { event: 'event.triggered' },
      },
      {
        category: 'trigger',
        provider: 'gmail',
        action: 'read_emails',
        label: 'Gmail New Inbound Mail',
        description: 'Polls for unread emails matching filter',
        defaultProps: { query: 'is:unread', maxResults: 5 },
      },
    ],
  },
  {
    id: 'ai',
    title: 'AI Agents & LLMs',
    icon: Bot,
    color: 'text-purple-400',
    items: [
      {
        category: 'ai',
        provider: 'llm',
        action: 'prompt',
        label: 'AI Reasoning Prompt',
        description: 'Autonomous reasoning step via LLM',
        defaultProps: { promptTemplate: 'Process input and produce structured output.' },
      },
      {
        category: 'ai',
        provider: 'llm',
        action: 'sentiment_analysis',
        label: 'Sentiment Classifier',
        description: 'Extracts customer sentiment & urgency',
        defaultProps: { promptTemplate: 'Classify sentiment of: {{node_1.output.text}}' },
      },
      {
        category: 'ai',
        provider: 'llm',
        action: 'summarize',
        label: 'Document Summarizer',
        description: 'Condenses logs, alerts, or emails',
        defaultProps: { promptTemplate: 'Summarize key points and action items.' },
      },
    ],
  },
  {
    id: 'actions',
    title: 'Third-Party Actions',
    icon: Send,
    color: 'text-blue-400',
    items: [
      {
        category: 'action',
        provider: 'slack',
        action: 'post_message',
        label: 'Slack Post Message',
        description: 'Broadcasts message or alert to Slack',
        defaultProps: { channel: '#operations', text: 'Workflow alert' },
      },
      {
        category: 'action',
        provider: 'discord',
        action: 'send_message',
        label: 'Discord Send Alert',
        description: 'Sends rich message to Discord channel',
        defaultProps: { channelId: 'alerts', content: 'Agentflow Notification' },
      },
      {
        category: 'action',
        provider: 'gmail',
        action: 'send_email',
        label: 'Gmail Send Email',
        description: 'Sends email to customer or team',
        defaultProps: { to: 'operator@example.com', subject: 'Automated Update', body: 'Pipeline completed.' },
      },
      {
        category: 'action',
        provider: 'google-sheets',
        action: 'append_row',
        label: 'Google Sheets Append Row',
        description: 'Appends structured row to spreadsheet',
        defaultProps: { spreadsheetId: '', range: 'Sheet1!A:E', values: ['{{timestamp}}', 'OK'] },
      },
    ],
  },
  {
    id: 'logic',
    title: 'Logic & Routing',
    icon: Split,
    color: 'text-teal-400',
    items: [
      {
        category: 'logic',
        provider: 'system',
        action: 'delay',
        label: 'Delay Timer',
        description: 'Pauses pipeline execution for N ms',
        defaultProps: { delayMs: 1000 },
      },
      {
        category: 'logic',
        provider: 'system',
        action: 'condition',
        label: 'Conditional Branch',
        description: 'Branches based on condition output',
        defaultProps: { expression: 'output.status == "success"' },
      },
    ],
  },
];

export default function NodePalette() {
  const [openSections, setOpenSections] = useState({
    triggers: true,
    ai: true,
    actions: true,
    logic: true,
  });

  const { addNode } = useWorkflowStore();

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const onDragStart = (event, nodeData) => {
    event.dataTransfer.setData('application/agentflow-node', JSON.stringify(nodeData));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-72 bg-[#090D16] border-r border-[#1E293B] flex flex-col h-full overflow-y-auto p-4 select-none">
      <div className="mb-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Node Palette</h3>
        <p className="text-[11px] text-slate-400 mt-0.5">Drag onto canvas or click to add</p>
      </div>

      <div className="space-y-4">
        {paletteSections.map((section) => {
          const isOpen = openSections[section.id];
          const Icon = section.icon;

          return (
            <div key={section.id} className="rounded-xl bg-[#0F172A] border border-[#1E293B] overflow-hidden">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full p-3 flex items-center justify-between text-xs font-semibold text-white hover:bg-[#131D33] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-3.5 h-3.5 ${section.color}`} />
                  <span>{section.title}</span>
                </div>
                {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
              </button>

              {isOpen && (
                <div className="p-2 space-y-1.5 border-t border-[#1E293B] bg-[#090D16]/50">
                  {section.items.map((item, idx) => (
                    <div
                      key={idx}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      onClick={() => addNode({ ...item, position: { x: 320 + Math.random() * 80, y: 150 + Math.random() * 80 } })}
                      className="p-2.5 rounded-lg bg-[#0F172A] border border-[#1E293B] hover:border-indigo-500/40 hover:bg-[#131D33] transition-all cursor-grab active:cursor-grabbing group flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-medium text-slate-200 group-hover:text-indigo-300 truncate">
                          {item.label}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">{item.description}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addNode({ ...item, position: { x: 320, y: 150 } });
                        }}
                        className="p-1 rounded bg-[#131D33] text-slate-400 group-hover:text-white group-hover:bg-indigo-600 transition-colors"
                        title="Add to canvas"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
