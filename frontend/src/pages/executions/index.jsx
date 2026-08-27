import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlayCircle, Clock, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Filter, Layers } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import api from '../../services/api';
import { getSocket } from '../../services/socket';

export default function ExecutionsListPage() {
  const [executions, setExecutions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchExecutions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/executions', {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
        },
      });
      setExecutions(res.data.data.executions || []);
    } catch (e) {
      console.warn('Failed to load executions:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, [statusFilter]);

  // Real-time status sync via Socket.IO
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleStatus = (data) => {
      setExecutions((prev) =>
        prev.map((e) =>
          (e._id || e.id) === data.executionId ? { ...e, status: data.status, duration: data.duration } : e
        )
      );
    };

    socket.on('execution:status', handleStatus);
    return () => {
      socket.off('execution:status', handleStatus);
    };
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'RUNNING':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
            <span>Running</span>
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            <span>Failed</span>
          </span>
        );
      case 'PAUSED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
            Paused
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-800 text-slate-400 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Execution History & Audit Trail</h1>
            <p className="text-xs text-slate-400">Chronological telemetry across all multi-agent workflow runs</p>
          </div>

          <button
            onClick={fetchExecutions}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-x-auto">
          {['all', 'RUNNING', 'COMPLETED', 'FAILED', 'PAUSED'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition-all ${
                statusFilter === status
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#131D33]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Executions Table */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-3" />
              <p className="text-xs text-slate-400">Loading execution sessions...</p>
            </div>
          ) : executions.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <PlayCircle className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-sm font-medium text-slate-400">No execution sessions recorded</p>
              <p className="text-xs text-slate-500 mt-1">Execute any workflow to inspect live telemetry.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#131D33] text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-[#1E293B]">
                  <tr>
                    <th className="px-6 py-3.5">Execution Session</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Workflow Snapshot</th>
                    <th className="px-6 py-3.5">Duration</th>
                    <th className="px-6 py-3.5">Started At</th>
                    <th className="px-6 py-3.5 text-right">Telemetry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {executions.map((exec) => {
                    const id = exec._id || exec.id;
                    const durationText = exec.duration
                      ? `${(exec.duration / 1000).toFixed(2)}s`
                      : exec.status === 'RUNNING'
                      ? 'In progress'
                      : '0s';

                    return (
                      <tr key={id} className="hover:bg-[#131D33]/50 transition-colors">
                        <td className="px-6 py-4">
                          <Link href={`/executions/${id}`} className="font-mono text-indigo-400 hover:underline font-semibold">
                            {id.slice(0, 8)}...{id.slice(-4)}
                          </Link>
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(exec.status)}</td>
                        <td className="px-6 py-4 font-medium text-slate-200">
                          {exec.workflowSnapshot?.name || 'Automated Pipeline'}
                        </td>
                        <td className="px-6 py-4 text-slate-400 font-mono flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{durationText}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {exec.startedAt
                            ? new Date(exec.startedAt).toLocaleString()
                            : new Date(exec.createdAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/executions/${id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                          >
                            <span>Inspect Timeline</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
