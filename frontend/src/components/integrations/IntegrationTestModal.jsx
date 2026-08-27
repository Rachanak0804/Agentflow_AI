import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, RefreshCw, Activity } from 'lucide-react';
import api from '../../services/api';

export default function IntegrationTestModal({ provider, isOpen, onClose }) {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && provider) {
      runTest();
    }
  }, [isOpen, provider]);

  const runTest = async () => {
    setTesting(true);
    setResult(null);
    setError(null);

    try {
      const res = await api.post(`/integrations/${provider}/test`);
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Connection test failed');
    } finally {
      setTesting(false);
    }
  };

  if (!isOpen || !provider) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md rounded-2xl bg-[#0F172A] border border-[#1E293B] shadow-2xl p-6 z-10">
        <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white capitalize">Test {provider} Health</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 flex flex-col items-center justify-center text-center">
          {testing ? (
            <div className="space-y-3">
              <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-300 font-medium">Validating provider credentials & scopes...</p>
            </div>
          ) : result ? (
            <div className="space-y-3 w-full">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">Connection Verified Active</h4>
              <p className="text-xs text-slate-400">{result.message}</p>
              
              <div className="p-3 rounded-xl bg-[#090D16] border border-[#1E293B] text-left text-[11px] font-mono text-indigo-300 mt-3 max-h-40 overflow-y-auto">
                <pre>{JSON.stringify(result, null, 2)}</pre>
              </div>
            </div>
          ) : error ? (
            <div className="space-y-3 w-full">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">Diagnostic Check Failed</h4>
              <p className="text-xs text-rose-400 font-mono">{error}</p>
            </div>
          ) : null}
        </div>

        <div className="pt-3 border-t border-[#1E293B] flex items-center justify-between">
          <button
            onClick={runTest}
            disabled={testing}
            className="px-3.5 py-2 rounded-xl bg-[#131D33] border border-[#1E293B] text-slate-300 hover:text-white transition-all text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>Re-test</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
