import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Unplug, ShieldCheck, CheckCircle2, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import IntegrationCard from '../components/integrations/IntegrationCard';
import ConnectModal from '../components/integrations/ConnectModal';
import IntegrationTestModal from '../components/integrations/IntegrationTestModal';
import api from '../services/api';

export default function IntegrationsPage() {
  const router = useRouter();
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModalProvider, setActiveModalProvider] = useState(null);
  const [testProvider, setTestProvider] = useState(null);
  const [bannerNotice, setBannerNotice] = useState(null);

  const fetchIntegrations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/integrations');
      setIntegrations(res.data.data.integrations || []);
    } catch (e) {
      console.warn('Failed to load integrations:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();

    // Check query params for OAuth callbacks
    if (router.query.connected) {
      setBannerNotice({
        type: 'success',
        message: `Successfully connected and authorized ${router.query.connected}! Tokens encrypted at rest.`,
      });
    } else if (router.query.error) {
      setBannerNotice({
        type: 'error',
        message: `OAuth connection error: ${router.query.error}`,
      });
    }
  }, [router.query]);

  const handleConnectOAuth = async (provider) => {
    try {
      const res = await api.get(`/integrations/oauth/${provider}/start`);
      if (res.data.data?.authUrl) {
        // In local development without client ID, trigger simulated connection
        if (res.data.data.authUrl.includes('mock_')) {
          await api.post('/integrations', {
            provider,
            status: 'connected',
            token: `mock_oauth_token_${Date.now()}`,
            metadata: { account: `operator@agentflow.io`, environment: 'Dev Simulation' },
          });
          setBannerNotice({
            type: 'success',
            message: `Connected ${provider} in Simulated Development Mode. Ready for execution!`,
          });
          fetchIntegrations();
        } else {
          window.location.href = res.data.data.authUrl;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenManual = (provider) => {
    setActiveModalProvider(provider);
  };

  const handleTest = (provider) => {
    setTestProvider(provider);
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Connected Integrations</h1>
            <p className="text-xs text-slate-400">
              Manage third-party tools, OAuth connections, and encrypted credentials
            </p>
          </div>

          <button
            onClick={fetchIntegrations}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>

        {/* Banner Notice */}
        {bannerNotice && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
              bannerNotice.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {bannerNotice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              )}
              <span>{bannerNotice.message}</span>
            </div>
            <button
              onClick={() => setBannerNotice(null)}
              className="text-slate-400 hover:text-white font-bold"
            >
              &times;
            </button>
          </div>
        )}

        {/* Security Banner */}
        <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white">Application-Level Credential Encryption</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              All OAuth access and refresh tokens are encrypted at rest using AES-256-GCM via{' '}
              <code className="text-indigo-400 font-mono">CREDENTIAL_ENCRYPTION_KEY</code>.
            </p>
          </div>
        </div>

        {/* Integrations Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-3" />
            <p className="text-xs text-slate-400">Loading integration providers...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {integrations.map((integ) => (
              <IntegrationCard
                key={integ.provider}
                integration={integ}
                onConnectOAuth={handleConnectOAuth}
                onOpenManual={handleOpenManual}
                onTest={handleTest}
              />
            ))}
          </div>
        )}

        {/* Connect Modal */}
        <ConnectModal
          provider={activeModalProvider}
          isOpen={Boolean(activeModalProvider)}
          onClose={() => setActiveModalProvider(null)}
          onSuccess={() => {
            fetchIntegrations();
            setBannerNotice({
              type: 'success',
              message: `Updated configuration for ${activeModalProvider}.`,
            });
          }}
        />

        {/* Test Modal */}
        <IntegrationTestModal
          provider={testProvider}
          isOpen={Boolean(testProvider)}
          onClose={() => setTestProvider(null)}
        />
      </div>
    </AppShell>
  );
}
