import React, { useState } from 'react';
import { Sparkles, ArrowRight, Wand2, Lightbulb, Check } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const samplePrompts = [
  'Monitor support emails in Gmail, classify urgency and sentiment with AI, alert the team on Slack, and log the ticket into Google Sheets.',
  'Capture DevOps webhook incidents, summarize root cause and mitigation steps with an AI agent, and dispatch urgent alerts to Discord war-room.',
  'Read incoming invoices, extract vendor name and line-item totals with AI, append records into Google Sheets ledger, and send a confirmation email.',
  'When a new lead fills out a form, evaluate lead scoring using AI, notify the sales Slack channel, and draft a personalized outreach email.',
];

export default function PromptInputPanel({ onGenerated }) {
  const [prompt, setPrompt] = useState('');
  const { generateFromPrompt, isGenerating, error } = useWorkflowStore();

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    try {
      const generated = await generateFromPrompt(prompt);
      onGenerated?.(generated);
    } catch (err) {
      console.error(err);
    }
  };

  const selectSample = (sample) => {
    setPrompt(sample);
  };

  return (
    <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-6 shadow-xl relative overflow-hidden">
      {/* Background Neon Accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">AI Workflow Generator</h2>
          <p className="text-xs text-slate-400">
            Describe what you want to automate in natural language. Our multi-agent architect will compile a complete visual graph.
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="relative">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. When a customer emails support, analyze the sentiment with AI. If urgent, send a notification to our Slack channel #support-leads and append a row to our Google Sheets audit ledger."
            className="w-full p-4 rounded-xl bg-[#131D33] border border-[#1E293B] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none shadow-inner"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Multi-tiered AI engine: OpenRouter &rarr; Gemini &rarr; Rule-based graph compiler</span>
            </div>

            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synthesizing Graph...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Workflow Graph</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {error}
          </div>
        )}
      </form>

      {/* Suggested Prompts */}
      <div className="mt-6 pt-5 border-t border-[#1E293B]">
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-400">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Or choose a pre-configured automation recipe:</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {samplePrompts.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectSample(sample)}
              className="p-3 rounded-xl bg-[#131D33]/60 border border-[#1E293B] hover:border-indigo-500/40 hover:bg-[#131D33] text-left transition-all text-xs text-slate-300 hover:text-white flex items-start justify-between group"
            >
              <span className="line-clamp-2 pr-2">{sample}</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 flex-shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
