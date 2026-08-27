import React, { useState } from 'react';
import { X, Key, Lock, Check } from 'lucide-react';
import api from '../../services/api';

export default function ConnectModal({ provider, isOpen, onClose, onSuccess }) {
  const [token, setToken] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [channelId, setChannelId] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !provider) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const payload = {
        provider,
        status: 'connected',
        token: token.trim() || undefined,
        metadata: {
          ...(webhookUrl ? { webhookUrl: webhookUrl.trim() } : {}),
          ...(channelId ? { channelId: channelId.trim() } : {}),
          ...(email ? { email: email.trim() } : {}),
        },
      };

      await api.post('/integrations', payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-2xl bg-[#0F172A] border border-[#1E293B] shadow-2xl p-6 z-10">
        <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Key className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white capitalize">Configure {provider}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="py-4 space-y-4">
          <div className="p-3 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-slate-300 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p>
              Sensitive credentials are encrypted at rest with AES-256-GCM using application-level keys before saving.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              API Token / Bot Token / Access Key
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="e.g. xoxb-..., Bot MTAx..., ya29..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {(provider === 'slack' || provider === 'discord') && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Incoming Webhook URL (Optional)
              </label>
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.slack.com/services/... or https://discord.com/api/webhooks/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Associated Account Email / Name
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              {error}
            </div>
          )}

          <div className="pt-3 border-t border-[#1E293B] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
            >
              {isSaving ? 'Encrypting & Saving...' : 'Save & Enable Integration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
