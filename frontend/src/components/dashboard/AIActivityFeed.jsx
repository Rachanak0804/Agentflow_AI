import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Sparkles, Activity, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';
import AgentBadge from '../execution/AgentBadge';
import { getSocket } from '../../services/socket';

export default function AIActivityFeed({ initialLogs = [] }) {
  const [logs, setLogs] = useState(initialLogs);

  useEffect(() => {
    setLogs(initialLogs);
  }, [initialLogs]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleActivityLog = (logEntry) => {
      setLogs((prev) => [logEntry, ...prev.slice(0, 24)]);
    };

    socket.on('activity:log', handleActivityLog);
    return () => {
      socket.off('activity:log', handleActivityLog);
    };
  }, []);

  return (
    <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 flex flex-col justify-between shadow-xl">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Multi-Agent Telemetry</h2>
              <p className="text-xs text-slate-400">Live stream of agent reasoning and decisions</p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Streaming</span>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-slate-500">
            <Activity className="w-10 h-10 text-slate-600 mb-2 animate-pulse" />
            <p className="text-sm font-medium text-slate-400">Agent stream idle</p>
            <p className="text-xs text-slate-500 mt-1">
              Events will stream automatically when an automation pipeline executes.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {logs.map((log, idx) => (
              <div
                key={log._id || log.id || idx}
                className="p-3 rounded-xl bg-[#131D33]/70 border border-[#1E293B] hover:border-slate-700 transition-all text-xs"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <AgentBadge agent={log.agent} />
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      {log.eventType}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp || log.createdAt).toLocaleTimeString()}
                  </span>
                </div>

                <p className="text-slate-200 font-mono text-[11px] leading-relaxed break-words">
                  {log.message}
                </p>

                {log.executionId && (
                  <div className="mt-2 flex items-center justify-end">
                    <Link
                      href={`/executions/${log.executionId}`}
                      className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Audit Session &rarr;
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
