import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Sparkles, Play, Save, Check, ArrowRight, Layers, Bot } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import PromptInputPanel from '../../components/builder/PromptInputPanel';
import TemplateSelector from '../../components/builder/TemplateSelector';
import WorkflowCanvas from '../../components/canvas/WorkflowCanvas';
import NodeConfigPanel from '../../components/canvas/NodeConfigPanel';
import NodePalette from '../../components/canvas/NodePalette';
import { useWorkflowStore } from '../../store/workflowStore';
import api from '../../services/api';

export default function AIWorkflowBuilderPage() {
  const router = useRouter();
  const { workflow, nodes, edges, setNodes, setEdges, isGenerating } = useWorkflowStore();
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('prompt'); // 'prompt' | 'canvas'

  const handleGenerated = (generated) => {
    setActiveTab('canvas');
  };

  const handleSaveWorkflow = async () => {
    if (!workflow) return;
    setIsSaving(true);
    try {
      const payload = {
        name: workflow.name || 'AI Generated Automation',
        description: workflow.description || '',
        status: 'active',
        tags: workflow.tags || ['AI Generated'],
        nodes,
        edges,
      };

      const res = await api.post('/workflows', payload);
      const savedWf = res.data.data.workflow;
      const wfId = savedWf._id || savedWf.id;
      router.push(`/workflows/${wfId}`);
    } catch (e) {
      console.error('Failed to save generated workflow:', e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExecuteImmediately = async () => {
    if (!workflow) return;
    setIsSaving(true);
    try {
      const payload = {
        name: workflow.name || 'AI Generated Automation',
        description: workflow.description || '',
        status: 'active',
        tags: workflow.tags || ['AI Generated'],
        nodes,
        edges,
      };

      const saveRes = await api.post('/workflows', payload);
      const savedWf = saveRes.data.data.workflow;
      const wfId = savedWf._id || savedWf.id;

      const execRes = await api.post(`/workflows/${wfId}/execute`, {});
      const executionId = execRes.data.data.execution._id || execRes.data.data.execution.id;
      router.push(`/executions/${executionId}`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 p-1 rounded-xl bg-[#0F172A] border border-[#1E293B]">
            <button
              onClick={() => setActiveTab('prompt')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'prompt'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>1. Prompt & Blueprints</span>
            </button>

            <button
              onClick={() => setActiveTab('canvas')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'canvas'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2. Visual Graph Canvas ({(nodes || []).length} nodes)</span>
            </button>
          </div>

          {nodes.length > 0 && activeTab === 'canvas' && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleSaveWorkflow}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131D33] border border-[#1E293B] hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save to Workflows</span>
              </button>

              <button
                onClick={handleExecuteImmediately}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Save & Execute Pipeline</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab 1: AI Prompt Generator */}
        {activeTab === 'prompt' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <PromptInputPanel onGenerated={handleGenerated} />
            <TemplateSelector onSelectTemplate={() => setActiveTab('canvas')} />
          </div>
        )}

        {/* Tab 2: Visual Graph Canvas */}
        {activeTab === 'canvas' && (
          <div className="h-[750px] rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden flex shadow-2xl relative">
            <NodePalette />
            <WorkflowCanvas />
            <NodeConfigPanel />
          </div>
        )}
      </div>
    </AppShell>
  );
}
