import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Bot,
  Sparkles,
  ArrowRight,
  Zap,
  ShieldCheck,
  Activity,
  Layers,
  CheckCircle2,
  Compass,
  Play,
  ShieldAlert,
  Mail,
  Hash,
  MessageSquare,
  Table,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  const agents = [
    {
      title: '1. Planner Agent',
      desc: 'Performs DAG topological graph resolution, cycle detection, and computes execution confidence scoring.',
      icon: Compass,
      color: 'from-purple-500 to-indigo-600',
    },
    {
      title: '2. Execution Agent',
      desc: 'Interpolates variable expressions and dispatches nodes to Gmail, Slack, Discord, Sheets, or LLMs.',
      icon: Play,
      color: 'from-blue-500 to-cyan-600',
    },
    {
      title: '3. Validation Agent',
      desc: 'Verifies structured output contracts and rejects incomplete payloads before downstream progression.',
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: '4. Recovery Agent',
      desc: 'Classifies errors (MISSING_FIELDS, AUTH_EXPIRED, RATE_LIMIT) and triggers exponential backoff or escalation.',
      icon: ShieldAlert,
      color: 'from-amber-500 to-orange-600',
    },
    {
      title: '5. Monitoring Agent',
      desc: 'Persists audit history to MongoDB and streams real-time execution telemetry to WebSocket clients.',
      icon: Activity,
      color: 'from-cyan-500 to-blue-600',
    },
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-white selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <header className="h-20 border-b border-[#1E293B] px-8 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-white">Agentflow</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Operations Automation Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              <span>Go to Operator Console</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <span>Launch Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-6 max-w-6xl mx-auto text-center">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F172A] border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Multi-Agent Orchestration Substrate</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Describe an automation in plain English. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
            Watch cooperating AI agents execute it.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-3xl mx-auto leading-relaxed">
          Agentflow turns natural-language prompts into executable visual graphs, executes them through a chain of 5
          cooperating agents (Planner, Execution, Validation, Recovery, Monitoring), and connects with Gmail, Slack,
          Discord, and Google Sheets.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-indigo-600/40 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Building with AI</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/dashboard"
            className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-[#0F172A] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center gap-2"
          >
            <Activity className="w-4 h-4 text-indigo-400" />
            <span>Live Operator Console</span>
          </Link>
        </div>
      </section>

      {/* 5-Agent Architecture Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-[#1E293B]/80">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            The 5-Agent Execution Architecture
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Every workflow step is autonomously coordinated, verified, and monitored across specialized AI agents.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {agents.map((ag, idx) => {
            const Icon = ag.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-indigo-500/40 transition-all flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${ag.color} flex items-center justify-center text-white shadow-md mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-2">{ag.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{ag.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported Integrations Grid */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-[#1E293B]/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Enterprise Tool Integrations
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Execute actions against real third-party services with AES-256-GCM encrypted credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center gap-4">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Gmail</h4>
              <p className="text-xs text-slate-400">Send mail & inbox triage</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Hash className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Slack</h4>
              <p className="text-xs text-slate-400">Channel & incident alerts</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Discord</h4>
              <p className="text-xs text-slate-400">War room bot messaging</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center gap-4">
            <div className="p-3 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20">
              <Table className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Google Sheets</h4>
              <p className="text-xs text-slate-400">Spreadsheet ledger & audit logs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E293B] py-8 text-center text-xs text-slate-500">
        <p>&copy; 2026 Agentflow_AI. Multi-Agent AI Operations Automation Platform.</p>
      </footer>
    </div>
  );
}
