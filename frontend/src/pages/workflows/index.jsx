import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Plus,
  Sparkles,
  Search,
  Layers,
  Play,
  Copy,
  Trash2,
  Filter,
  ArrowRight,
  Clock,
  CheckCircle,
} from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import api from '../../services/api';

export default function WorkflowsListPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchWorkflows = async () => {
    setLoading(true);
    try {
      const res = await api.get('/workflows', {
        params: {
          search: search || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        },
      });
      setWorkflows(res.data.data.workflows || []);
    } catch (e) {
      console.warn('Failed to load workflows:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchWorkflows();
  };

  const handleCreateManual = async () => {
    try {
      const res = await api.post('/workflows', {
        name: 'New Custom Automation',
        description: 'Visual workflow canvas created manually',
        nodes: [
          {
            id: 'node_start',
            type: 'trigger',
            position: { x: 100, y: 150 },
            data: { label: 'Manual Trigger', category: 'trigger', provider: 'system', action: 'manual', config: {} },
          },
        ],
        edges: [],
      });
      const newId = res.data.data.workflow._id || res.data.data.workflow.id;
      router.push(`/workflows/${newId}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/duplicate`);
      fetchWorkflows();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    try {
      await api.delete(`/workflows/${id}`);
      setWorkflows((prev) => prev.filter((w) => (w._id || w.id) !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleExecute = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/execute`, {});
      const executionId = res.data.data.execution._id || res.data.data.execution.id;
      router.push(`/executions/${executionId}`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Workflows & Automations</h1>
            <p className="text-xs text-slate-400">Design, execute, and monitor visual agent pipelines</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCreateManual}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Blank Canvas</span>
            </button>

            <Link
              href="/workflows/builder"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate with AI</span>
            </Link>
          </div>
        </div>

        {/* Search and Filters Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workflows..."
              className="w-full pl-9 pr-3.5 py-1.5 rounded-xl bg-[#131D33] border border-[#1E293B] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {['all', 'active', 'draft', 'paused'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all ${
                  statusFilter === status
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#131D33]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Workflows List Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-3" />
            <p className="text-xs text-slate-400">Loading workflows catalog...</p>
          </div>
        ) : workflows.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center p-8 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <Layers className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="text-sm font-semibold text-white">No workflows matching filter</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Create a new blank automation or prompt our AI architect to generate one.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((wf) => {
              const id = wf._id || wf.id;
              return (
                <div
                  key={id}
                  className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-slate-700 transition-all flex flex-col justify-between group shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          wf.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {wf.status}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">v{wf.version || 1}</span>
                    </div>

                    <Link
                      href={`/workflows/${id}`}
                      className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1"
                    >
                      {wf.name}
                    </Link>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {wf.description || 'Autonomous multi-agent workflow'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(wf.tags || ['Automated']).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#131D33] text-slate-400 border border-[#1E293B]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#1E293B] flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      <span>{(wf.nodes || []).length} nodes</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleExecute(id)}
                        className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                        title="Execute Workflow"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(id)}
                        className="p-2 rounded-xl bg-[#131D33] border border-[#1E293B] text-slate-400 hover:text-white transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(id)}
                        className="p-2 rounded-xl bg-[#131D33] border border-[#1E293B] text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/workflows/${id}`}
                        className="p-2 rounded-xl bg-[#131D33] border border-[#1E293B] text-slate-400 hover:text-white transition-colors"
                        title="Open Canvas"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
