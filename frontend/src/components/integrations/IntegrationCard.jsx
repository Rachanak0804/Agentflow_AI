import React, { useState } from 'react';
import {
  Mail,
  Hash,
  MessageSquare,
  Table,
  CheckCircle,
  AlertCircle,
  Unplug,
  ExternalLink,
  Settings,
  Zap,
} from 'lucide-react';
import api from '../../services/api';

const providerMeta = {
  gmail: {
    name: 'Gmail & Google Workspace',
    description: 'Send automated transaction emails, parse customer support inboxes, and process email attachments.',
    icon: Mail,
    color: 'from-rose-500 to-orange-500',
    capabilities: ['Send Emails (HTML/Text)', 'Poll Unread Inboxes', 'OAuth 2.0 Auth'],
  },
  slack: {
    name: 'Slack Workspaces',
    description: 'Post rich channel alerts, dispatch critical escalation messages, and trigger workflows via webhooks.',
    icon: Hash,
    color: 'from-emerald-500 to-teal-500',
    capabilities: ['Channel Messages', 'Incoming Webhooks', 'Incident Escalations'],
  },
  discord: {
    name: 'Discord Communities & Bots',
    description: 'Broadcast rich embed alerts to Discord channels, ping war rooms, and manage bot notifications.',
    icon: MessageSquare,
    color: 'from-indigo-500 to-purple-500',
    capabilities: ['Bot Messages', 'Rich Embeds', 'Webhook Alerts'],
  },
  'google-sheets': {
    name: 'Google Sheets',
    description: 'Append automated audit logs, sync invoice line-items, and read spreadsheet ranges.',
    icon: Table,
    color: 'from-green-500 to-emerald-600',
    capabilities: ['Append Rows', 'Read Ranges', 'Audit Trail Sync'],
  },
};

export default function IntegrationCard({ integration, onConnectOAuth, onOpenManual, onTest }) {
  const meta = providerMeta[integration.provider] || {
    name: integration.provider,
    description: 'Third-party integration',
    icon: Zap,
    color: 'from-indigo-500 to-purple-500',
    capabilities: [],
  };

  const Icon = meta.icon;
  const isConnected = integration.status === 'connected';
  const hasError = Boolean(integration.error);

  return (
    <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-slate-700 p-6 flex flex-col justify-between shadow-xl transition-all group">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl bg-gradient-to-tr ${meta.color} text-white shadow-lg`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">{meta.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-emerald-400 animate-pulse' : hasError ? 'bg-rose-400' : 'bg-slate-600'
                  }`}
                />
                <span
                  className={`text-xs font-semibold uppercase ${
                    isConnected ? 'text-emerald-400' : hasError ? 'text-rose-400' : 'text-slate-400'
                  }`}
                >
                  {hasError ? 'Error / Expired' : isConnected ? 'Connected & Active' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-400 leading-relaxed mb-4">{meta.description}</p>

        {/* Capabilities list */}
        <div className="space-y-1.5 mb-6">
          {meta.capabilities.map((cap, idx) => (
            <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
              <span>{cap}</span>
            </div>
          ))}
        </div>

        {integration.metadata?.email && (
          <div className="mb-4 p-2.5 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-slate-300 truncate">
            <span className="text-slate-400">Account: </span>
            <span className="font-mono text-indigo-300">{integration.metadata.email}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-4 border-t border-[#1E293B] flex items-center justify-between gap-2">
        {isConnected ? (
          <>
            <button
              onClick={() => onTest?.(integration.provider)}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Test Connection</span>
            </button>
            <button
              onClick={() => onOpenManual?.(integration.provider)}
              className="p-2 rounded-xl bg-[#131D33] border border-[#1E293B] text-slate-400 hover:text-white transition-colors"
              title="Edit Credentials"
            >
              <Settings className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onConnectOAuth?.(integration.provider)}
              className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Connect OAuth</span>
            </button>
            <button
              onClick={() => onOpenManual?.(integration.provider)}
              className="py-2 px-3 rounded-xl bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-300 hover:text-white transition-all text-xs font-semibold"
            >
              Manual Key
            </button>
          </>
        )}
      </div>
    </div>
  );
}
