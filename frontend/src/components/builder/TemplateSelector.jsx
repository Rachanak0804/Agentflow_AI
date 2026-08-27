import React from 'react';
import { Mail, MessageSquare, Zap, FileSpreadsheet, ArrowRight, ShieldCheck } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const templates = [
  {
    title: 'Customer Support AI Triage',
    description: 'Polls unread Gmail support tickets, classifies sentiment with AI, alerts Slack, and updates Google Sheets.',
    tags: ['Support', 'Gmail', 'Slack'],
    icon: Mail,
    color: 'from-rose-500 to-orange-500',
    prompt: 'Monitor support emails in Gmail, classify urgency and sentiment with AI, alert the team on Slack, and log the ticket into Google Sheets.',
  },
  {
    title: 'DevOps Incident War Room',
    description: 'Listens to alert webhooks, summarizes root cause with AI, and notifies Discord and Slack channels.',
    tags: ['DevOps', 'Discord', 'Slack'],
    icon: Zap,
    color: 'from-indigo-500 to-purple-500',
    prompt: 'Capture DevOps webhook incidents, summarize root cause and mitigation steps with an AI agent, and dispatch urgent alerts to Discord war-room.',
  },
  {
    title: 'Invoice Processing & Ledger Sync',
    description: 'Ingests invoices, extracts totals and vendor details with AI, and updates Google Sheets master ledger.',
    tags: ['Finance', 'Google Sheets', 'AI'],
    icon: FileSpreadsheet,
    color: 'from-emerald-500 to-teal-500',
    prompt: 'Read incoming invoices, extract vendor name and line-item totals with AI, append records into Google Sheets ledger, and send a confirmation email.',
  },
];

export default function TemplateSelector({ onSelectTemplate }) {
  const { generateFromPrompt } = useWorkflowStore();

  const handleSelect = async (tpl) => {
    if (onSelectTemplate) {
      onSelectTemplate(tpl.prompt);
    } else {
      await generateFromPrompt(tpl.prompt);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Enterprise Blueprint Templates</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((tpl, idx) => {
          const Icon = tpl.icon;
          return (
            <div
              key={idx}
              onClick={() => handleSelect(tpl)}
              className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-indigo-500/40 hover:bg-[#131D33] transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${tpl.color} text-white shadow-md`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex gap-1.5">
                    {tpl.tags.map((t, i) => (
                      <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                  {tpl.title}
                </h4>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{tpl.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                <span>Instantiate Blueprint</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
