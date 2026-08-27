import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  User,
  Shield,
  Key,
  Database,
  Lock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Sliders,
  Bell,
  Cpu,
} from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [healthData, setHealthData] = useState(null);
  const [encryptionStatus, setEncryptionStatus] = useState('Active');

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealthData(res.data))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">System & Operator Settings</h1>
          <p className="text-xs text-slate-400">Profile preferences, security configuration, and orchestrator health</p>
        </div>

        {/* Profile Card */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#1E293B]">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <User className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-white">Operator Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Operator Name</span>
              <p className="text-sm font-bold text-white mt-1">{user?.name || 'Operator'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Email Address</span>
              <p className="text-sm font-bold text-white mt-1">{user?.email || 'operator@agentflow.io'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Assigned Role</span>
              <div className="mt-1 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-sm font-bold text-white capitalize">{user?.role || 'operator'}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Session Status</span>
              <div className="mt-1 flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="text-sm font-bold">JWT Verified & Persistent</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Encryption Health Card */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#1E293B]">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Lock className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-white">Encryption & Security Controls</h2>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#131D33] border border-[#1E293B] flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-white">Credential Encryption Key (AES-256-GCM)</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  OAuth tokens encrypted with application-level secret at rest.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Healthy & Initialized
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#131D33] border border-[#1E293B] flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-white">Password Hashing Algorithm</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Bcrypt salt cost factor: 12</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                Enforced
              </span>
            </div>
          </div>
        </div>

        {/* Backend & Substrate Health Card */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#1E293B]">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-white">Orchestrator Backend Substrate</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Persistence Layer</span>
              <p className="text-xs font-mono text-indigo-300 font-bold mt-1">
                {healthData?.system?.database || 'mongodb / in-memory-fallback'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Queue Scheduling</span>
              <p className="text-xs font-mono text-purple-300 font-bold mt-1">
                {healthData?.system?.redis || 'bullmq / in-memory-queue'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131D33] border border-[#1E293B]">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">LangGraph Substrate</span>
              <p className="text-xs font-mono text-cyan-300 font-bold mt-1">
                {healthData?.system?.langGraphSubstrate || 'not-installed'}
              </p>
            </div>
          </div>
        </div>

        {/* Sign Out Button */}
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white transition-all text-xs font-bold flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Terminate Operator Session</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
